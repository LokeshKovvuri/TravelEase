"""Auth must not misrepresent outage as invalid credentials or expose internals."""
import os
import unittest
from unittest.mock import patch
from types import SimpleNamespace

from fastapi import HTTPException
from sqlalchemy.exc import OperationalError

# Tests import the router and mock its service; initialize only a local DB engine
# when no database configuration is present (including clean CI runners).
os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
from app.api.v1.auth import login
from app.services.user_service import InvalidCredentialsError


class AuthenticationResilienceTests(unittest.TestCase):
    def test_success(self):
        with patch("app.api.v1.auth.UserService.login", return_value={"access_token":"test-token","token_type":"bearer"}):
            self.assertEqual(login(SimpleNamespace(username="fixture@example.test",password="fixture-password"),None)["access_token"],"test-token")

    def test_invalid_credentials(self):
        self.assert_error(InvalidCredentialsError("internal sentinel"),401,"Invalid email or password")

    def test_database_error(self):
        self.assert_error(OperationalError("internal sentinel", {}, Exception("sensitive diagnostic")),503,"Account service temporarily unavailable")

    def test_unknown_error(self):
        self.assert_error(RuntimeError("internal sentinel"),500,"Unable to sign in right now")

    def assert_error(self,fault,status,detail):
        with patch("app.api.v1.auth.UserService.login", side_effect=fault):
            with self.assertRaises(HTTPException) as raised:
                login(SimpleNamespace(username="fixture@example.test",password="fixture-password"),None)
            self.assertEqual(raised.exception.status_code,status)
            self.assertEqual(raised.exception.detail,detail)

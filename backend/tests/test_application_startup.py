"""Exercise the real API import and authorization dependency in clean CI."""
import os
import subprocess
import sys
import unittest


class ApplicationStartupTests(unittest.TestCase):
    def run_clean_app(self, script):
        env = {
            **os.environ,
            "DATABASE_URL": "sqlite+pysqlite:///:memory:",
            "SECRET_KEY": "local-test-only-signing-key",
            "PAYMENT_PROVIDER": "mock",
            "ALLOW_MOCK_PAYMENTS": "false",
            "OPENAI_API_KEY": "",
            "GROQ_API_KEY": "",
        }
        result = subprocess.run(
            [
                sys.executable,
                "-c",
                script,
            ],
            env=env,
            capture_output=True,
            text=True,
            timeout=30,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_application_import_and_health(self):
        self.run_clean_app(
            "import asyncio; from app.main import app, health; "
            "assert asyncio.run(health()) == {'status': 'healthy'}; "
            "assert '/health' in app.openapi()['paths']; "
            "assert '/api/v1/hotels/' in app.openapi()['paths']"
        )

    def test_admin_dependency_rejects_non_admin(self):
        self.run_clean_app(
            "from fastapi import HTTPException\n"
            "from app.api.dependencies import require_admin\n"
            "from app.models.user import User\n"
            "try:\n"
            "    require_admin(User(role='USER'))\n"
            "except HTTPException as exc:\n"
            "    assert exc.status_code == 403\n"
            "else:\n"
            "    raise AssertionError('Non-admin permitted')\n"
            "admin = User(role='ADMIN')\n"
            "assert require_admin(admin) is admin\n"
        )

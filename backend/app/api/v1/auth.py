import logging

from fastapi.security import OAuth2PasswordRequestForm
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database.session import get_db
from app.schemas.user import UserCreate, UserResponse
from app.services.user_service import (
    UserService, InvalidCredentialsError, DuplicateEmailError,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    try:
        return UserService.register(db, user)
    except DuplicateEmailError:
        raise HTTPException(status_code=409, detail="Email already exists")
    except SQLAlchemyError as error:
        logger.warning("Account service database failure: %s", type(error).__name__)
        raise HTTPException(status_code=503, detail="Account service temporarily unavailable")
    except Exception as error:
        logger.error("Account service unexpected failure: %s", type(error).__name__)
        raise HTTPException(status_code=500, detail="Unable to create account right now")


@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    try:
        return UserService.login(db, form_data.username, form_data.password)
    except InvalidCredentialsError:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    except SQLAlchemyError as error:
        logger.warning("Account service database failure: %s", type(error).__name__)
        raise HTTPException(status_code=503, detail="Account service temporarily unavailable")
    except Exception as error:
        logger.error("Account service unexpected failure: %s", type(error).__name__)
        raise HTTPException(status_code=500, detail="Unable to sign in right now")

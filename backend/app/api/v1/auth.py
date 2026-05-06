from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.auth import (
    UserRegister,
    UserLogin,
    TokenResponse,
    RefreshRequest,
    UserResponse,
)
from app.services.auth_service import (
    register_user,
    authenticate_user,
    user_to_response,
    create_tokens_for_user,
    get_user_by_id,
    decode_refresh_token,
)
from app.api.deps import get_current_user
from app.models.user import User
from app.core.exceptions import AppException

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
async def register(
    data: UserRegister,
    db: AsyncSession = Depends(get_db),
):
    user = await register_user(db, data)
    access, refresh = create_tokens_for_user(user)
    return TokenResponse(access_token=access, refresh_token=refresh)


@router.post("/login", response_model=TokenResponse)
async def login(
    data: UserLogin,
    db: AsyncSession = Depends(get_db),
):
    user = await authenticate_user(db, data)
    if not user:
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            code="INVALID_CREDENTIALS",
        )
    if not user.is_active:
        raise AppException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account disabled",
            code="USER_DISABLED",
        )
    access, refresh = create_tokens_for_user(user)
    return TokenResponse(access_token=access, refresh_token=refresh)


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    body: RefreshRequest,
    db: AsyncSession = Depends(get_db),
):
    user_id = decode_refresh_token(body.refresh_token)
    if not user_id:
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
            code="INVALID_REFRESH_TOKEN",
        )
    user = await get_user_by_id(db, user_id)
    if not user or not user.is_active:
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or disabled",
            code="INVALID_REFRESH_TOKEN",
        )
    access, refresh = create_tokens_for_user(user)
    return TokenResponse(access_token=access, refresh_token=refresh)


@router.get("/me", response_model=UserResponse)
async def me(current_user: User = Depends(get_current_user)):
    return user_to_response(current_user)

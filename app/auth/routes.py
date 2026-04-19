from app.auth.services import get_user_info, create_user, delete_user, authenticate_user, update_account_info
from app.auth.schemas import UserInfoResponse, UpdateAccountInfo, UserRegistration, Login, TokenResponse
from app.auth.utils import get_current_user
from fastapi import APIRouter, Depends, Body
from app.db.database import get_db
from sqlalchemy.ext.asyncio import AsyncSession


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse)
async def register_user(user_data: UserRegistration, db: AsyncSession = Depends(get_db)):
    await create_user(db, user_data)
    login_data = Login(email=user_data.email, password=user_data.password)
    tokens = await authenticate_user(db, login_data)
    return tokens

@router.post("/login", response_model=TokenResponse)
async def login(login_data: Login, db: AsyncSession = Depends(get_db)):
    tokens = await authenticate_user(db, login_data)
    return tokens

@router.delete("/delete", response_model=bool)
async def delete(user_id: int = Body(..., embed=True), db: AsyncSession = Depends(get_db), caller_email: str = Depends(get_current_user)):
    return await delete_user(db, user_id, caller_email)

@router.patch("/update", response_model=UserInfoResponse)
async def update(data: UpdateAccountInfo, db: AsyncSession = Depends(get_db), caller_email: str = Depends(get_current_user)):
    return await update_account_info(db, caller_email, data)

@router.get("/info", response_model=UserInfoResponse)
async def get_info(db: AsyncSession = Depends(get_db), caller_email: str = Depends(get_current_user)):
    return await get_user_info(db, caller_email)
    
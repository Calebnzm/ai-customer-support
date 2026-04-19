from app.auth.schemas import UserInfoResponse
from app.auth.schemas import UpdateAccountInfo
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth.models import User, UserProfile
from app.auth.schemas import UserRegistration, Login, TokenResponse
from fastapi import HTTPException
from app.auth.utils import create_password_hash, verify_password, create_access_token, create_refresh_token
from sqlalchemy import select, delete, update

async def get_user_by_email(db: AsyncSession, email: str):
    result = await db.execute(select(User).where(User.email == email))
    return result.scalars().first()

async def get_user_info(db: AsyncSession, caller_email: str):
    result = await db.execute(select(User).where(User.email == caller_email))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    res = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    user_profile = res.scalars().first()

    return UserInfoResponse(
        email=user.email,
        role=user.role,
        f_name=user_profile.f_name if user_profile else None,
        l_name=user_profile.l_name if user_profile else None,
        address=user_profile.address if user_profile else None,
        phone_number=user_profile.phone_number if user_profile else None,
        employee_id=user_profile.employee_id if user_profile else None,
        accounts=user.accounts if user.accounts else []
    )



async def create_user(db: AsyncSession, data: UserRegistration) -> UserProfile:
    user = await get_user_by_email(db, data.email)
    if user:
        raise HTTPException(status_code=400, detail="Email already exists")

    hashed_password = create_password_hash(data.password)
    new_user = User(
        email=data.email,
        role=data.role,
        password_hash=hashed_password
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    new_user_profile = UserProfile(
        user_id=new_user.id,
        f_name=data.f_name,
        l_name=data.l_name,
        address=data.address,
        phone_number=data.phone_number,
        employee_id=data.employee_id
    )

    db.add(new_user_profile)
    await db.commit()
    await db.refresh(new_user_profile)

    return True

async def delete_user(db: AsyncSession, user_id: int, caller_email: str) -> bool:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.email != caller_email:
        raise HTTPException(status_code=403, detail="Not authorized to delete this account")

    await db.execute(delete(User).where(User.id == user_id))
    await db.commit()
    return True


async def update_account_info(db: AsyncSession, caller_email: str, data: UpdateAccountInfo):
    result = await db.execute(select(User).where(User.id == data.user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.email != caller_email:
        raise HTTPException(status_code=403, detail="Not authorized to update this account")
    
    to_update = data.updates.model_dump(exclude_unset=True)

    user_updates = {key: value for key, value in to_update.items() if key in ["role"]}
    profile_updates = {key: value for key, value in to_update.items() if key in ["f_name", "l_name", "address", "phone_number"]}
    await db.execute(update(User).where(User.id == data.user_id).values(user_updates))
    await db.commit()

    await db.execute(update(UserProfile).where(UserProfile.user_id == data.user_id).values(profile_updates))
    await db.commit()
    return await get_user_info(db, caller_email)


async def authenticate_user(db: AsyncSession, data: Login) -> TokenResponse:
    user = await get_user_by_email(db, data.email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    valid_password = verify_password(data.password, user.password_hash)
    if not valid_password:
        raise HTTPException(status_code=401, detail="Incorrect Password")

    access_token = create_access_token({"email": user.email})
    refresh_token = create_refresh_token({"email": user.email})

    return TokenResponse(
        user_id=user.id,
        access_token=access_token,
        refresh_token=refresh_token
    )




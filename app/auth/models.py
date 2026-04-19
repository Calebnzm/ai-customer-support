from sqlalchemy import String
from sqlalchemy.sql.schema import ForeignKey
from datetime import datetime
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from enum import Enum
from sqlalchemy.sql import func
from typing import Optional

class Base(DeclarativeBase):
    pass

class ServicePlans(Enum):
    BASE = "base"
    PRO = "pro"
    ULTRA = "ultra"

class AccountStatus(Enum): 
    ACTIVE = "active"
    INACTIVE = "inactive"

class Roles(Enum):
    CUSTOMER = "customer"
    AGENT = "agent"
    ADMIN = "admin"
    SERVICE = "service"

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(unique=True, index=True)
    role: Mapped[Roles]
    password_hash: Mapped[str]
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now())
    profile: Mapped["UserProfile"] = relationship(back_populates="user")
    accounts: Mapped[list["CustomerAccount"]] = relationship(back_populates="user", lazy="selectin")


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    f_name: Mapped[str] = mapped_column(String(30))
    l_name: Mapped[str] = mapped_column(String(30))
    address: Mapped[Optional[str]] = mapped_column(String(70))
    phone_number: Mapped[str]
    employee_id: Mapped[int | None]
    user: Mapped["User"] = relationship(back_populates="profile")

class CustomerAccount(Base):
    __tablename__ = "customer_accounts"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    service_plan: Mapped[ServicePlans]
    account_number: Mapped[int]
    service_address: Mapped[str]
    account_status: Mapped[AccountStatus]
    is_active: Mapped[bool] = mapped_column(default=True)
    user: Mapped["User"] = relationship(back_populates="accounts")

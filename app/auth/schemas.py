from pydantic import BaseModel, ConfigDict
from app.auth.models import Roles, ServicePlans, AccountStatus

class Base(BaseModel):
    pass

class UserRegistration(Base):

    email: str
    role: Roles
    password:str
    f_name: str
    l_name: str
    address: str
    phone_number: str
    employee_id: int | None = None


class Login(Base):

    email: str
    password: str

class TokenResponse(Base):

    user_id: int
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

    model_config = ConfigDict(from_attributes=True)

class AccountsResponse(Base):

    account_number: int
    service_plan: ServicePlans
    account_status: AccountStatus
    is_active: bool
    service_address: str

    model_config = ConfigDict(from_attributes=True)

class UserInfoResponse(Base):
    
    email: str
    role: Roles
    f_name: str
    l_name: str
    address: str
    phone_number: str
    employee_id: int | None  = None
    accounts: list[AccountsResponse] = []

    model_config = ConfigDict(from_attributes=True)

class AccountUpdateFields(Base):
    f_name: str | None = None
    l_name: str | None = None
    phone_number: str | None = None
    address: str | None = None
    role: Roles | None = None

class UpdateAccountInfo(Base):
    user_id: int
    updates: AccountUpdateFields
     
class DeleteAccountResponse(Base):

    message: str = "Account Deleted Succesfully"








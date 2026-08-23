from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime

class InviteCodeCreateRequest(BaseModel):
    usage_limit: int = Field(default=1, ge=1)
    expiration_days: int | None = Field(default=7, ge=1)

class InviteCodeResponse(BaseModel):
    id: int
    code: str
    role: str
    company_id: int
    created_by_user_id: int
    usage_limit: int
    times_used: int
    is_active: bool
    expiration: datetime | None
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime

class DashboardStatsResponse(BaseModel):
    total_companies: int
    total_users: int
    company_employees: int
    total_documents: int
    active_knowledge_bases: int

class CompanyResponse(BaseModel):
    id: int
    name: str
    domain: str | None
    location: str | None
    description: str | None
    status: str
    employee_count: int
    document_count: int
    created_at: datetime
    updated_at: datetime | None
    
    model_config = ConfigDict(from_attributes=True)

class CompanyCreateRequest(BaseModel):
    name: str = Field(..., min_length=1)
    location: str = Field(..., min_length=1)
    description: str | None = None
    domain: str | None = None
    status: str = Field(default="ACTIVE")

class UserAdminResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    company_id: int | None
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.rbac import require_super_admin
from app.models.user import User

from app.schemas.response import APIResponse
from app.schemas.admin import (
    DashboardStatsResponse,
    CompanyResponse,
    CompanyCreateRequest,
    UserAdminResponse
)
from app.schemas.invite import InviteCodeCreateRequest, InviteCodeResponse
from app.services.admin_service import AdminService
from app.services.invite_service import InviteService

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)

@router.get(
    "/dashboard",
    response_model=APIResponse[DashboardStatsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get super admin dashboard statistics",
    description="Retrieve platform-level statistics."
)
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    return AdminService.dashboard(db)

@router.get(
    "/companies",
    response_model=APIResponse[list[CompanyResponse]],
    status_code=status.HTTP_200_OK,
    summary="Get all companies",
    description="Retrieve a list of all platform companies."
)
def companies(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    return AdminService.companies(db)

@router.post(
    "/companies",
    response_model=APIResponse[CompanyResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new company",
    description="Allows SUPER_ADMIN to create a new company."
)
def create_company(
    request: CompanyCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    return AdminService.create_company(db, request)

@router.post(
    "/companies/{company_id}/invites",
    response_model=APIResponse[InviteCodeResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Generate a company admin invite",
    description="Allows SUPER_ADMIN to generate an invite for a company admin."
)
def create_company_admin_invite(
    company_id: int,
    request: InviteCodeCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    return InviteService.create_company_admin_invite(db, company_id, current_user.id, request)

@router.get(
    "/users",
    response_model=APIResponse[list[UserAdminResponse]],
    status_code=status.HTTP_200_OK,
    summary="Get all users",
    description="Retrieve a list of all platform users."
)
def users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin)
):
    return AdminService.users(db)

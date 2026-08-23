from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.rbac import require_company_admin
from app.models.user import User
from app.schemas.response import APIResponse
from app.schemas.invite import InviteCodeCreateRequest, InviteCodeResponse
from app.services.company_admin_service import CompanyAdminService
from app.services.invite_service import InviteService

router = APIRouter(
    prefix="/company-admin",
    tags=["Company Admin"]
)

@router.get(
    "/dashboard",
    status_code=status.HTTP_200_OK,
    summary="Get company admin dashboard",
    description="Retrieve analytics for the company admin."
)
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_company_admin)
):
    # Only company admin will get this. Their company_id is guaranteed by require_company_admin and their role.
    # We should handle if company_id is somehow None, but require_company_admin (or just the fact they are COMPANY_ADMIN)
    # usually ensures they belong to a company.
    return CompanyAdminService.dashboard(db, current_user.company_id)

@router.post(
    "/invites",
    response_model=APIResponse[InviteCodeResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Generate an employee invite",
    description="Allows COMPANY_ADMIN to generate an invite for a new employee."
)
def create_employee_invite(
    request: InviteCodeCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_company_admin)
):
    return InviteService.create_employee_invite(db, current_user.company_id, current_user.id, request)

@router.get(
    "/employees",
    status_code=status.HTTP_200_OK,
    summary="List employees",
    description="List all employees belonging to the company."
)
def get_employees(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_company_admin)
):
    return CompanyAdminService.get_employees(db, current_user.company_id)

@router.delete(
    "/invites/{invite_id}",
    status_code=status.HTTP_200_OK,
    summary="Revoke invite",
    description="Revoke an active employee invite."
)
def revoke_invite(
    invite_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_company_admin)
):
    return CompanyAdminService.revoke_invite(db, current_user.company_id, invite_id)


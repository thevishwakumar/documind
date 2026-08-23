import secrets
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.company import Company
from app.models.invite_code import InviteCode
from app.schemas.invite import InviteCodeCreateRequest
from app.enums.role import Role

class InviteService:

    @staticmethod
    def create_company_admin_invite(
        db: Session,
        company_id: int,
        creator_id: int,
        request: InviteCodeCreateRequest
    ):
        # Verify company exists
        company = db.query(Company).filter(Company.id == company_id).first()
        if not company:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found."
            )
        
        if company.status != "ACTIVE":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot generate invite for an inactive company."
            )

        # Generate unique code
        code = secrets.token_urlsafe(16)
        
        # Calculate expiration
        expiration = None
        if request.expiration_days:
            expiration = datetime.now(timezone.utc) + timedelta(days=request.expiration_days)

        new_invite = InviteCode(
            company_id=company_id,
            created_by_user_id=creator_id,
            code=code,
            role=Role.COMPANY_ADMIN.value,
            usage_limit=request.usage_limit,
            expiration=expiration
        )
        
        db.add(new_invite)
        db.commit()
        db.refresh(new_invite)

        return {
            "success": True,
            "message": "Company Admin invite code generated successfully.",
            "data": new_invite
        }

    @staticmethod
    def create_employee_invite(
        db: Session,
        company_id: int,
        creator_id: int,
        request: InviteCodeCreateRequest
    ):
        # Verify company exists and active
        company = db.query(Company).filter(Company.id == company_id).first()
        if not company:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found."
            )
        
        if company.status != "ACTIVE":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot generate invite for an inactive company."
            )

        # Generate unique code EMP-XXXX-XXXX-XXXX
        random_part = secrets.token_hex(6).upper()
        code = f"EMP-{random_part[:4]}-{random_part[4:8]}-{random_part[8:]}"
        
        # Calculate expiration
        expiration = None
        if request.expiration_days:
            expiration = datetime.now(timezone.utc) + timedelta(days=request.expiration_days)

        new_invite = InviteCode(
            company_id=company_id,
            created_by_user_id=creator_id,
            code=code,
            role=Role.EMPLOYEE.value,
            usage_limit=request.usage_limit,
            expiration=expiration
        )
        
        db.add(new_invite)
        db.commit()
        db.refresh(new_invite)

        return {
            "success": True,
            "message": "Employee invite code generated successfully.",
            "data": new_invite
        }

    @staticmethod
    def get_company_invites(db: Session, company_id: int):
        invites = db.query(InviteCode).filter(
            InviteCode.company_id == company_id,
            InviteCode.role == Role.EMPLOYEE.value
        ).order_by(InviteCode.created_at.desc()).all()
        return invites

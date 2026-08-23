from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.core.database import get_db
from app.models.invite_code import InviteCode
from app.models.company import Company
from app.schemas.response import APIResponse

router = APIRouter(
    prefix="/invites",
    tags=["Invites"]
)

@router.get(
    "/{code}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Get invite details",
    description="Retrieve safe details about an invite code to display during registration."
)
def get_invite_details(
    code: str,
    db: Session = Depends(get_db)
):
    invite = db.query(InviteCode).filter(InviteCode.code == code).first()
    
    if not invite:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid invite code."
        )
    
    if not invite.is_active or invite.times_used >= invite.usage_limit:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invite code is no longer active or has reached its usage limit."
        )
        
    if invite.expiration and invite.expiration.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invite code has expired."
        )

    company = db.query(Company).filter(Company.id == invite.company_id).first()
    
    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Associated company not found."
        )
        
    if company.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Associated company is inactive."
        )
        
    return APIResponse(
        success=True,
        message="Invite details retrieved successfully.",
        data={
            "role": invite.role,
            "company_name": company.name,
            "company_location": company.location
        }
    )

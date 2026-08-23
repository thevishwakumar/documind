from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.company import Company
from app.models.user import User
from app.models.document import Document
from app.models.conversation import Conversation
from app.models.invite_code import InviteCode
from app.enums.role import Role

class CompanyAdminService:
    @staticmethod
    def dashboard(db: Session, company_id: int):
        total_documents = db.query(Document).filter(Document.company_id == company_id).count()
        total_users = db.query(User).filter(User.company_id == company_id, User.role != Role.NORMAL_USER.value).count()
        total_conversations = db.query(Conversation).filter(Conversation.company_id == company_id).count()
        
        # Recent conversations
        recent_convs = db.query(Conversation).filter(
            Conversation.company_id == company_id
        ).order_by(Conversation.created_at.desc()).limit(5).all()
        
        recent_conversations = []
        for conv in recent_convs:
            recent_conversations.append({
                "id": conv.id,
                "question": conv.question,
                "answer": conv.answer,
                "created_at": conv.created_at
            })

        # Company details
        company = db.query(Company).filter(Company.id == company_id).first()
        company_details = {
            "name": company.name if company else "Unknown",
            "location": company.location if company else "Unknown"
        }

        # Employee invites
        invites = db.query(InviteCode).filter(
            InviteCode.company_id == company_id,
            InviteCode.role == Role.EMPLOYEE.value
        ).order_by(InviteCode.created_at.desc()).all()
        
        invite_list = []
        for inv in invites:
            status = "Active"
            if not inv.is_active or inv.times_used >= inv.usage_limit:
                status = "Used" if inv.times_used >= inv.usage_limit else "Revoked"
            
            invite_list.append({
                "id": inv.id,
                "code": inv.code,
                "status": status,
                "expiration": inv.expiration,
                "created_at": inv.created_at
            })

        return {
            "success": True,
            "message": "Company Admin dashboard statistics fetched successfully.",
            "data": {
                "company": company_details,
                "total_documents": total_documents,
                "total_users": total_users,
                "total_conversations": total_conversations,
                "recent_conversations": recent_conversations,
                "invites": invite_list
            }
        }

    @staticmethod
    def get_employees(db: Session, company_id: int):
        users = db.query(User).filter(
            User.company_id == company_id,
            User.role != Role.NORMAL_USER.value
        ).order_by(User.created_at.desc()).all()

        employees = []
        for user in users:
            employees.append({
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "created_at": user.created_at
            })

        return {
            "success": True,
            "message": "Employees fetched successfully.",
            "data": employees
        }

    @staticmethod
    def revoke_invite(db: Session, company_id: int, invite_id: int):
        from app.exceptions.validation_exception import ValidationException
        invite = db.query(InviteCode).filter(
            InviteCode.id == invite_id,
            InviteCode.company_id == company_id
        ).first()

        if not invite:
            raise ValidationException("Invite not found or you do not have permission.")

        if not invite.is_active:
            raise ValidationException("Invite is already inactive or revoked.")

        invite.is_active = False
        db.commit()

        return {
            "success": True,
            "message": "Invite revoked successfully.",
            "data": None
        }

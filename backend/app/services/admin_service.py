from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.company import Company
from app.models.user import User
from app.models.document import Document
from app.enums.role import Role
from app.schemas.admin import CompanyCreateRequest

class AdminService:

    @staticmethod
    def dashboard(db: Session):
        total_companies = db.query(Company).count()
        total_users = db.query(User).count()
        company_employees = db.query(User).filter(User.role == Role.EMPLOYEE.value).count()
        total_documents = db.query(Document).count()
        
        # active knowledge bases - count of distinct companies that have documents
        active_knowledge_bases = db.query(Document.company_id).filter(Document.company_id.isnot(None)).distinct().count()

        return {
            "success": True,
            "message": "Admin dashboard statistics fetched successfully.",
            "data": {
                "total_companies": total_companies,
                "total_users": total_users,
                "company_employees": company_employees,
                "total_documents": total_documents,
                "active_knowledge_bases": active_knowledge_bases
            }
        }

    @staticmethod
    def companies(db: Session):
        companies = db.query(Company).order_by(Company.created_at.desc()).all()
        
        result = []
        for company in companies:
            employee_count = db.query(User).filter(User.company_id == company.id, User.role != Role.NORMAL_USER.value).count()
            document_count = db.query(Document).filter(Document.company_id == company.id).count()
            
            company_dict = {
                "id": company.id,
                "name": company.name,
                "domain": company.domain,
                "location": company.location,
                "description": company.description,
                "status": company.status,
                "created_at": company.created_at,
                "updated_at": company.updated_at,
                "employee_count": employee_count,
                "document_count": document_count
            }
            result.append(company_dict)

        return {
            "success": True,
            "message": "Companies fetched successfully.",
            "data": result
        }

    @staticmethod
    def create_company(db: Session, request: CompanyCreateRequest):
        new_company = Company(
            name=request.name,
            location=request.location,
            description=request.description,
            domain=request.domain,
            status=request.status
        )
        db.add(new_company)
        db.commit()
        db.refresh(new_company)
        
        # Format for response
        company_dict = {
            "id": new_company.id,
            "name": new_company.name,
            "domain": new_company.domain,
            "location": new_company.location,
            "description": new_company.description,
            "status": new_company.status,
            "created_at": new_company.created_at,
            "updated_at": new_company.updated_at,
            "employee_count": 0,
            "document_count": 0
        }
        
        return {
            "success": True,
            "message": "Company created successfully.",
            "data": company_dict
        }

    @staticmethod
    def users(db: Session):
        users = db.query(User).order_by(User.created_at.desc()).all()
        return {
            "success": True,
            "message": "Users fetched successfully.",
            "data": users
        }

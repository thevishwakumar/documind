from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.rbac import require_normal_user
from app.models.user import User
from app.models.document import Document
from app.models.conversation import Conversation
from app.schemas.response import APIResponse


router = APIRouter(
    prefix="/normal-user",
    tags=["Normal User"]
)


@router.get(
    "/dashboard",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Get normal user dashboard",
    description="Retrieve personal analytics for the normal user."
)
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_normal_user)
):
    total_documents = db.query(Document).filter(
        Document.user_id == current_user.id
    ).count()

    total_questions = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).count()

    recent_conversations_db = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).order_by(Conversation.created_at.desc()).limit(5).all()

    recent_conversations = [
        {
            "id": conv.id,
            "question": conv.question,
            "answer": conv.answer,
            "created_at": conv.created_at
        }
        for conv in recent_conversations_db
    ]

    return APIResponse(
        success=True,
        message="Dashboard fetched successfully.",
        data={
            "total_documents": total_documents,
            "total_questions": total_questions,
            "recent_conversations": recent_conversations
        }
    )

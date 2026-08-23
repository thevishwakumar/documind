from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base
from app.enums.role import Role


class InviteCode(Base):
    __tablename__ = "invite_codes"

    id = Column(Integer, primary_key=True, index=True)

    company_id = Column(
        Integer,
        ForeignKey("companies.id", ondelete="CASCADE"),
        nullable=False
    )

    created_by_user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    code = Column(String(64), unique=True, index=True, nullable=False)

    role = Column(String(50), nullable=False, default=Role.EMPLOYEE.value)

    expiration = Column(DateTime(timezone=True), nullable=True)

    usage_limit = Column(Integer, default=1, nullable=False)

    times_used = Column(Integer, default=0, nullable=False)

    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    company = relationship(
        "Company",
        back_populates="invite_codes"
    )

    creator = relationship(
        "User"
    )

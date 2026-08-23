from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(255), nullable=False)

    domain = Column(String(255), nullable=True, index=True)

    location = Column(String(255), nullable=True)

    description = Column(Text, nullable=True)

    status = Column(String(50), default="ACTIVE", index=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    users = relationship(
        "User",
        back_populates="company"
    )

    documents = relationship(
        "Document",
        back_populates="company",
        cascade="all, delete"
    )

    conversations = relationship(
        "Conversation",
        back_populates="company",
        cascade="all, delete"
    )

    invite_codes = relationship(
        "InviteCode",
        back_populates="company",
        cascade="all, delete"
    )

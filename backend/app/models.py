import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    """Optional user account for creators who choose to save their gifts later."""

    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), unique=True, index=True, nullable=False)
    display_name = Column(String(80), nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    gifts = relationship("Gift", back_populates="owner")


class Gift(Base):
    """
    A crafted virtual 3D gift.
    Privacy by design: stores ZERO recipient tracking data, no read receipts,
    no location, and no device fingerprints.
    """

    __tablename__ = "gifts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    public_slug = Column(String(32), unique=True, index=True, nullable=False)
    owner_code_hash = Column(String(255), nullable=False)

    product_type = Column(String(40), nullable=False, index=True)
    sender_name = Column(String(80), nullable=False)
    recipient_name = Column(String(80), nullable=True)
    note = Column(Text, nullable=True)

    product_config = Column(JSON, nullable=False)
    packaging_config = Column(JSON, nullable=False)

    owner_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    owner = relationship("User", back_populates="gifts")

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

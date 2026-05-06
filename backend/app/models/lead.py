from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column
import uuid

from app.database import Base
from app.models.base import TimestampMixin, uuid_pk


class Lead(Base, TimestampMixin):
    """Lead issu du formulaire contact de la landing."""

    __tablename__ = "leads"

    id: Mapped[uuid.UUID] = uuid_pk()
    full_name: Mapped[str] = mapped_column(String(200), nullable=False)
    company: Mapped[str | None] = mapped_column(String(200), nullable=True)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    message: Mapped[str | None] = mapped_column(Text, nullable=True)

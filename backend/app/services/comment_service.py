from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.comment import Comment
from app.models.ticket import Ticket
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentResponse


async def list_comments_for_ticket(
    db: AsyncSession,
    ticket: Ticket,
) -> list[Comment]:
    result = await db.execute(
        select(Comment)
        .where(Comment.ticket_id == ticket.id)
        .order_by(Comment.created_at.asc())
    )
    return list(result.scalars().all())


async def create_comment_for_ticket(
    db: AsyncSession,
    ticket: Ticket,
    author: User,
    data: CommentCreate,
) -> Comment:
    comment = Comment(
        ticket_id=ticket.id,
        author_id=author.id,
        body=data.body,
        created_by_name=f"{author.first_name} {author.last_name}".strip()
        if getattr(author, "first_name", None)
        else None,
    )
    db.add(comment)
    await db.flush()
    await db.refresh(comment)
    return comment


def comment_to_response(comment: Comment) -> CommentResponse:
    return CommentResponse.model_validate(comment)


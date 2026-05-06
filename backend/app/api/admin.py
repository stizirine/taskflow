import argparse

import anyio
from sqlalchemy import select

from app.database import async_session_maker
from app.models.user import User


async def promote_admin(email: str) -> None:
    async with async_session_maker() as session:
        result = await session.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        if not user:
            print(f"User with email {email} not found")
            return
        user.is_app_admin = True
        await session.commit()
        print(f"User {email} promoted to app admin.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Promote a user to app admin")
    parser.add_argument("--email", required=True, help="Email of the user to promote")
    args = parser.parse_args()
    anyio.run(promote_admin, args.email)


if __name__ == "__main__":
    main()


from fastapi import HTTPException


class AppException(HTTPException):
    """Base app exception."""

    def __init__(self, status_code: int, detail: str, code: str | None = None):
        super().__init__(status_code=status_code, detail=detail)
        self.code = code

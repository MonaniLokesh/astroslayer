from fastapi import Request
from fastapi.responses import JSONResponse


async def unhandled_error_handler(_request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content={"error": {"code": "internal_error", "message": str(exc) or "Internal server error"}},
    )

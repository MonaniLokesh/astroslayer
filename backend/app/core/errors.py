from fastapi import Request
from fastapi.responses import JSONResponse


async def unhandled_error_handler(_request: Request, exc: Exception) -> JSONResponse:
    name = type(exc).__name__
    msg = str(exc) or "Internal server error"

    # Surface misconfigured Supabase DATABASE_URL instead of a opaque 500.
    if name == "InvalidPasswordError" or "password authentication failed" in msg.lower():
        return JSONResponse(
            status_code=503,
            content={
                "detail": (
                    "Database password rejected — update DATABASE_URL in backend/.env "
                    "(Supabase → Project Settings → Database → Database password / connection string)."
                ),
                "error": {"code": "database_auth_failed", "message": msg.split("\n", 1)[0][:160]},
            },
        )

    return JSONResponse(
        status_code=500,
        content={"error": {"code": "internal_error", "message": msg}},
    )

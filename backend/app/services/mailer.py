from __future__ import annotations

import asyncio
import logging
import smtplib
import ssl
from email.message import EmailMessage

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

RESEND_API_URL = "https://api.resend.com/emails"


async def _send_via_resend(*, to: str, subject: str, text_body: str, html_body: str) -> None:
    payload = {
        "from": settings.mail_from,
        "to": [to],
        "subject": subject,
        "text": text_body,
        "html": html_body,
    }
    headers = {
        "Authorization": f"Bearer {settings.resend_api_key}",
        "Content-Type": "application/json",
    }
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(RESEND_API_URL, json=payload, headers=headers)
        if resp.status_code >= 400:
            detail = resp.text
            try:
                detail = resp.json()
            except Exception:
                pass
            raise RuntimeError(f"Resend API error {resp.status_code}: {detail}")


def _send_via_smtp(*, to: str, subject: str, text_body: str, html_body: str) -> None:
    msg = EmailMessage()
    msg["From"] = settings.mail_from
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype="html")

    if settings.smtp_port == 465:
        context = ssl.create_default_context()
        with smtplib.SMTP_SSL(
            settings.smtp_host, settings.smtp_port, timeout=30, context=context
        ) as smtp:
            if settings.smtp_user:
                smtp.login(settings.smtp_user, settings.smtp_password)
            smtp.send_message(msg)
        return

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=30) as smtp:
        if settings.smtp_use_tls:
            smtp.ehlo()
            smtp.starttls(context=ssl.create_default_context())
            smtp.ehlo()
        if settings.smtp_user:
            smtp.login(settings.smtp_user, settings.smtp_password)
        smtp.send_message(msg)


async def send_email(*, to: str, subject: str, text_body: str, html_body: str) -> None:
    if settings.resend_configured:
        await _send_via_resend(to=to, subject=subject, text_body=text_body, html_body=html_body)
        return

    if not settings.smtp_configured:
        logger.warning("Mail not configured; skipping email to %s subject=%s", to, subject)
        if settings.app_env == "development":
            logger.info("DEV email to %s\n%s\n%s", to, subject, text_body)
        return

    await asyncio.to_thread(
        _send_via_smtp,
        to=to,
        subject=subject,
        text_body=text_body,
        html_body=html_body,
    )


async def send_verify_email(*, to: str, token: str) -> None:
    link = f"{settings.frontend_origin.rstrip('/')}/verify-email?token={token}"
    subject = "Verify your AstroSlayer email"
    text = (
        f"Verify your email by opening this link:\n\n{link}\n\n"
        f"This link expires in {settings.jwt_email_ttl_hours} hour(s)."
    )
    html = (
        f'<p>Verify your email by clicking <a href="{link}">this link</a>.</p>'
        f"<p>This link expires in {settings.jwt_email_ttl_hours} hour(s).</p>"
    )
    try:
        await send_email(to=to, subject=subject, text_body=text, html_body=html)
    except Exception:
        if settings.app_env == "development":
            logger.exception("Mail failed; logging verify link for local testing")
            logger.info("DEV verify link for %s: %s", to, link)
            return
        raise


async def send_password_reset_email(*, to: str, token: str) -> None:
    link = f"{settings.frontend_origin.rstrip('/')}/reset-password?token={token}"
    subject = "Reset your AstroSlayer password"
    text = (
        f"Reset your password by opening this link:\n\n{link}\n\n"
        f"This link expires in {settings.jwt_reset_ttl_hours} hour(s). "
        "If you did not request this, ignore this email."
    )
    html = (
        f'<p>Reset your password by clicking <a href="{link}">this link</a>.</p>'
        f"<p>This link expires in {settings.jwt_reset_ttl_hours} hour(s). "
        "If you did not request this, ignore this email.</p>"
    )
    try:
        await send_email(to=to, subject=subject, text_body=text, html_body=html)
    except Exception:
        if settings.app_env == "development":
            logger.exception("Mail failed; logging reset link for local testing")
            logger.info("DEV reset link for %s: %s", to, link)
            return
        raise

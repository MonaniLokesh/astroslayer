from __future__ import annotations

import json
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.services import payment_service

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.post("/razorpay")
async def razorpay_webhook(
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    x_razorpay_signature: Annotated[str | None, Header()] = None,
    x_razorpay_event_id: Annotated[str | None, Header()] = None,
) -> dict:
    body = await request.body()
    if not x_razorpay_signature or not payment_service.verify_webhook_signature(
        body, x_razorpay_signature
    ):
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    payload = json.loads(body.decode("utf-8"))
    event_type = payload.get("event", "")
    event_id = x_razorpay_event_id or payload.get("id") or ""

    if event_id:
        is_new = await payment_service.record_webhook_event(db, event_id, event_type)
        if not is_new:
            return {"status": "duplicate"}

    if event_type in ("payment.captured", "order.paid"):
        entity = payload.get("payload", {}).get("payment", {}).get("entity", {})
        order_id = entity.get("order_id")
        payment_id = entity.get("id")
        if order_id and payment_id:
            try:
                await payment_service.confirm_payment(db, order_id, payment_id)
            except ValueError:
                pass

    return {"status": "ok"}

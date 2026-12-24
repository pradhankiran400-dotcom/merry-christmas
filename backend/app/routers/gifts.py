from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models import Gift
from app.schemas import (
    GiftCreateRequest,
    GiftCreateResponse,
    OwnerDeleteRequest,
    OwnerGiftUpdateRequest,
    OwnerVerifyRequest,
    PublicGiftResponse,
)
from app.security import (
    api_rate_limiter,
    generate_owner_access_code,
    generate_public_slug,
    hash_secret,
    verify_secret,
    verify_session_token,
    write_rate_limiter,
)

router = APIRouter(prefix="/api/gifts", tags=["gifts"])


def _get_optional_user_id(authorization: Optional[str]) -> Optional[str]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    payload = verify_session_token(token)
    return payload.get("sub") if payload else None


@router.post("", response_model=GiftCreateResponse, status_code=status.HTTP_201_CREATED)
def create_gift(
    payload: GiftCreateRequest,
    request: Request,
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    write_rate_limiter.check(request, "create_gift")

    # Ensure unique slug
    public_slug = generate_public_slug()
    for _ in range(5):
        exists = db.query(Gift.id).filter(Gift.public_slug == public_slug).first()
        if not exists:
            break
        public_slug = generate_public_slug()

    owner_code_plain = generate_owner_access_code()
    owner_code_hash = hash_secret(owner_code_plain)
    owner_id = _get_optional_user_id(authorization)

    gift = Gift(
        public_slug=public_slug,
        owner_code_hash=owner_code_hash,
        product_type=payload.product_type,
        sender_name=payload.sender_name,
        recipient_name=payload.recipient_name,
        note=payload.note,
        product_config=payload.product_config,
        packaging_config=payload.packaging_config.model_dump(),
        owner_id=owner_id,
    )
    db.add(gift)
    db.commit()
    db.refresh(gift)

    return GiftCreateResponse(
        id=gift.id,
        public_slug=gift.public_slug,
        owner_access_code=owner_code_plain,
        product_type=gift.product_type,
        sender_name=gift.sender_name,
        recipient_name=gift.recipient_name,
        created_at=gift.created_at,
    )


@router.get("/{public_slug}", response_model=PublicGiftResponse)
def get_public_gift(
    public_slug: str,
    request: Request,
    db: Session = Depends(get_db),
):
    api_rate_limiter.check(request, "get_gift")

    gift = db.query(Gift).filter(Gift.public_slug == public_slug).first()
    if not gift:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="We couldn't find a gift with that link. It may have been removed by its creator.",
        )

    return PublicGiftResponse(
        public_slug=gift.public_slug,
        product_type=gift.product_type,
        sender_name=gift.sender_name,
        recipient_name=gift.recipient_name,
        note=gift.note,
        product_config=gift.product_config,
        packaging_config=gift.packaging_config,
        created_at=gift.created_at,
    )


@router.post("/owner/verify", response_model=PublicGiftResponse)
def verify_gift_owner(
    payload: OwnerVerifyRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    write_rate_limiter.check(request, "owner_verify")

    slug = payload.public_slug.strip()
    if "/gift/" in slug:
        slug = slug.split("/gift/")[-1].strip().strip("/")

    gift = db.query(Gift).filter(Gift.public_slug == slug).first()
    if not gift or not verify_secret(payload.owner_access_code.strip().upper(), gift.owner_code_hash):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid gift link or owner access code.",
        )

    return PublicGiftResponse(
        public_slug=gift.public_slug,
        product_type=gift.product_type,
        sender_name=gift.sender_name,
        recipient_name=gift.recipient_name,
        note=gift.note,
        product_config=gift.product_config,
        packaging_config=gift.packaging_config,
        created_at=gift.created_at,
    )


@router.patch("/{public_slug}", response_model=PublicGiftResponse)
def update_gift(
    public_slug: str,
    payload: OwnerGiftUpdateRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    write_rate_limiter.check(request, "update_gift")

    gift = db.query(Gift).filter(Gift.public_slug == public_slug).first()
    if not gift or not verify_secret(payload.owner_access_code.strip().upper(), gift.owner_code_hash):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid owner access code.",
        )

    if payload.sender_name is not None:
        gift.sender_name = payload.sender_name.strip()
    if payload.recipient_name is not None:
        gift.recipient_name = payload.recipient_name.strip() or None
    if payload.note is not None:
        gift.note = payload.note.strip() or None
    if payload.packaging_config is not None:
        gift.packaging_config = payload.packaging_config.model_dump()

    db.commit()
    db.refresh(gift)

    return PublicGiftResponse(
        public_slug=gift.public_slug,
        product_type=gift.product_type,
        sender_name=gift.sender_name,
        recipient_name=gift.recipient_name,
        note=gift.note,
        product_config=gift.product_config,
        packaging_config=gift.packaging_config,
        created_at=gift.created_at,
    )


@router.delete("/{public_slug}", status_code=status.HTTP_200_OK)
def delete_gift(
    public_slug: str,
    payload: OwnerDeleteRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    write_rate_limiter.check(request, "delete_gift")

    gift = db.query(Gift).filter(Gift.public_slug == public_slug).first()
    if not gift or not verify_secret(payload.owner_access_code.strip().upper(), gift.owner_code_hash):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid owner access code.",
        )

    db.delete(gift)
    db.commit()
    return {"deleted": True, "public_slug": public_slug}

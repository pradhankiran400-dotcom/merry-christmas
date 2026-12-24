from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models import Gift, User
from app.schemas import AuthLoginRequest, AuthRegisterRequest, AuthResponse, PublicGiftResponse
from app.security import (
    create_session_token,
    hash_secret,
    verify_secret,
    verify_session_token,
    write_rate_limiter,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: AuthRegisterRequest, request: Request, db: Session = Depends(get_db)):
    write_rate_limiter.check(request, "auth_register")
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    user = User(
        email=email,
        display_name=payload.display_name.strip(),
        password_hash=hash_secret(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_session_token(user.id, user.email)
    return AuthResponse(
        token=token,
        user_id=user.id,
        email=user.email,
        display_name=user.display_name,
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: AuthLoginRequest, request: Request, db: Session = Depends(get_db)):
    write_rate_limiter.check(request, "auth_login")
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_secret(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_session_token(user.id, user.email)
    return AuthResponse(
        token=token,
        user_id=user.id,
        email=user.email,
        display_name=user.display_name,
    )


@router.get("/my-gifts", response_model=List[PublicGiftResponse])
def my_gifts(authorization: Optional[str] = Header(default=None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required.")
    payload = verify_session_token(authorization.split(" ", 1)[1].strip())
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired session.")

    gifts = (
        db.query(Gift)
        .filter(Gift.owner_id == payload["sub"])
        .order_by(Gift.created_at.desc())
        .all()
    )
    return [
        PublicGiftResponse(
            public_slug=g.public_slug,
            product_type=g.product_type,
            sender_name=g.sender_name,
            recipient_name=g.recipient_name,
            note=g.note,
            product_config=g.product_config,
            packaging_config=g.packaging_config,
            created_at=g.created_at,
        )
        for g in gifts
    ]

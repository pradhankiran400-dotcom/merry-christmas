from datetime import datetime
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, field_validator

ProductType = Literal[
    "cookies",
    "cupcakes",
    "chocolate-bars",
    "flower-bouquets",
    "teddy-bears",
    "coffee",
    "birthday-cakes",
]

BoxShape = Literal["square", "round", "heart", "bakery-long"]
WrappingPattern = Literal["solid", "polka-dots", "stripes", "botanical"]


class PackagingConfig(BaseModel):
    boxShape: BoxShape = "square"
    boxColor: str = Field(default="#F5F2E9", pattern=r"^#[0-9A-Fa-f]{6}$")
    wrappingPattern: WrappingPattern = "solid"
    ribbonColor: str = Field(default="#204537", pattern=r"^#[0-9A-Fa-f]{6}$")
    stickers: List[str] = Field(default_factory=list, max_length=8)
    itemCount: int = Field(default=4, ge=1, le=9)
    arrangement: Literal["grid", "circle", "heart", "stacked"] = "grid"


class GiftCreateRequest(BaseModel):
    product_type: ProductType
    sender_name: str = Field(..., min_length=1, max_length=80)
    recipient_name: Optional[str] = Field(default=None, max_length=80)
    note: Optional[str] = Field(default=None, max_length=280)
    product_config: Dict[str, Any] = Field(..., description="Structured 3D product configuration")
    packaging_config: PackagingConfig = Field(default_factory=PackagingConfig)

    @field_validator("sender_name")
    @classmethod
    def clean_sender(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Sender name cannot be empty.")
        return cleaned

    @field_validator("recipient_name", "note")
    @classmethod
    def clean_optional(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned or None

    @field_validator("product_config")
    @classmethod
    def validate_config_size(cls, v: Dict[str, Any]) -> Dict[str, Any]:
        if len(str(v)) > 20_000:
            raise ValueError("Product configuration payload is too large.")
        return v


class GiftCreateResponse(BaseModel):
    id: str
    public_slug: str
    owner_access_code: str
    product_type: ProductType
    sender_name: str
    recipient_name: Optional[str]
    created_at: datetime


class PublicGiftResponse(BaseModel):
    public_slug: str
    product_type: ProductType
    sender_name: str
    recipient_name: Optional[str]
    note: Optional[str]
    product_config: Dict[str, Any]
    packaging_config: Dict[str, Any]
    created_at: datetime


class OwnerVerifyRequest(BaseModel):
    public_slug: str = Field(..., min_length=4, max_length=32)
    owner_access_code: str = Field(..., min_length=6, max_length=40)


class OwnerGiftUpdateRequest(BaseModel):
    owner_access_code: str = Field(..., min_length=6, max_length=40)
    sender_name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    recipient_name: Optional[str] = Field(default=None, max_length=80)
    note: Optional[str] = Field(default=None, max_length=280)
    packaging_config: Optional[PackagingConfig] = None


class OwnerDeleteRequest(BaseModel):
    owner_access_code: str = Field(..., min_length=6, max_length=40)


class AuthRegisterRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    display_name: str = Field(..., min_length=1, max_length=80)
    password: str = Field(..., min_length=8, max_length=128)


class AuthLoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=8, max_length=128)


class AuthResponse(BaseModel):
    token: str
    user_id: str
    email: str
    display_name: str

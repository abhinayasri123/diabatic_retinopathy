from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime
from ..database import Base


class StoredAsset(Base):
    """Stores retinal images and Grad-CAM overlays as base64 in DB for stateless deployments (Vercel)."""
    __tablename__ = "stored_assets"

    filename = Column(String(255), primary_key=True, index=True)
    content_type = Column(String(100), nullable=False, default="image/jpeg")
    data_base64 = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

import base64
import mimetypes
import os
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from ..models.stored_asset import StoredAsset


async def save_asset_to_db(db: AsyncSession, file_path: Optional[str]) -> bool:
    """Persist an image file into stored_assets so serverless instances share uploads."""
    if not file_path or not os.path.isfile(file_path):
        return False
    try:
        filename = os.path.basename(file_path)
        content_type = mimetypes.guess_type(filename)[0] or "image/jpeg"
        with open(file_path, "rb") as f:
            b64 = base64.b64encode(f.read()).decode("ascii")

        existing = await db.execute(select(StoredAsset).where(StoredAsset.filename == filename))
        asset = existing.scalar_one_or_none()
        if asset:
            asset.data_base64 = b64
            asset.content_type = content_type
        else:
            db.add(StoredAsset(filename=filename, content_type=content_type, data_base64=b64))
        await db.commit()
        return True
    except Exception as exc:
        try:
            await db.rollback()
        except Exception:
            pass
        print(f"[AssetStore] Failed saving asset {file_path} to DB: {exc}")
        return False


async def list_stored_asset_filenames(db: AsyncSession) -> set[str]:
    """Return the set of filenames persisted in stored_assets (single lightweight query)."""
    try:
        res = await db.execute(select(StoredAsset.filename))
        return {row[0] for row in res.all() if row[0]}
    except Exception as exc:
        print(f"[AssetStore] Failed listing stored assets: {exc}")
        return set()


async def hydrate_asset_from_db(db: AsyncSession, filename_or_path: Optional[str], target_dir: str) -> Optional[str]:
    """Ensure a file exists in target_dir; if missing on disk, restore it from stored_assets."""
    if not filename_or_path:
        return None
    filename = os.path.basename(filename_or_path)
    if not filename:
        return None
    local_path = os.path.join(target_dir, filename)
    if os.path.isfile(local_path):
        return local_path
    if os.path.isfile(filename_or_path):
        return filename_or_path
    try:
        res = await db.execute(select(StoredAsset).where(StoredAsset.filename == filename))
        asset = res.scalar_one_or_none()
        if not asset:
            return None
        os.makedirs(target_dir, exist_ok=True)
        with open(local_path, "wb") as f:
            f.write(base64.b64decode(asset.data_base64))
        return local_path
    except Exception as exc:
        print(f"[AssetStore] Failed hydrating asset {filename}: {exc}")
        return None

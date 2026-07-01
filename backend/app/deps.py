from fastapi import Header, HTTPException


def get_device_id(x_device_id: str | None = Header(default=None)) -> str:
    """Extract and validate the device identity header.

    There is no account system: identity is a client-generated UUID passed on
    every request. A device is never pre-registered — the first time an id
    appears we simply start writing rows under it. But the header must be
    present, otherwise we would silently fall back to a shared/global user.
    """
    if not x_device_id or not x_device_id.strip():
        raise HTTPException(status_code=400, detail="Missing X-Device-Id header")
    return x_device_id.strip()

import os
import time
from typing import Any

import requests
from fastapi import Header, HTTPException
from jose import jwk, jwt
from jose.utils import base64url_decode

AWS_REGION = os.getenv("AWS_REGION", os.getenv("REGION", "eu-north-1"))
USER_POOL_ID = os.getenv("USER_POOL_ID", "eu-north-1_EqaJ4dK38")
USER_POOL_CLIENT_ID = os.getenv("USER_POOL_CLIENT_ID", "4g28rbg9v44rq8edq8bhac1417")
UNIVERSITY_EMAIL_DOMAIN = "@must.ac.ug"
_jwks_cache: dict[str, Any] = {"keys": None, "expires_at": 0.0}


def verify_email(email: str):
    if not email.lower().endswith(UNIVERSITY_EMAIL_DOMAIN):
        raise HTTPException(status_code=403, detail="Invalid university email")


def get_jwks() -> list[dict[str, Any]]:
    if _jwks_cache["keys"] and time.time() < _jwks_cache["expires_at"]:
        return _jwks_cache["keys"]

    url = f"https://cognito-idp.{AWS_REGION}.amazonaws.com/{USER_POOL_ID}/.well-known/jwks.json"
    response = requests.get(url, timeout=5)
    response.raise_for_status()
    keys = response.json().get("keys", [])
    _jwks_cache["keys"] = keys
    _jwks_cache["expires_at"] = time.time() + 3600
    return keys


def validate_cognito_token(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing Authorization bearer token")

    token = authorization.removeprefix("Bearer ").strip()
    headers = jwt.get_unverified_headers(token)
    kid = headers.get("kid")
    key = next((item for item in get_jwks() if item.get("kid") == kid), None)

    if not key:
        raise HTTPException(status_code=401, detail="Invalid token signing key")

    public_key = jwk.construct(key)
    message, encoded_signature = token.rsplit(".", 1)
    decoded_signature = base64url_decode(encoded_signature.encode("utf-8"))

    if not public_key.verify(message.encode("utf-8"), decoded_signature):
        raise HTTPException(status_code=401, detail="Invalid token signature")

    claims = jwt.get_unverified_claims(token)
    issuer = f"https://cognito-idp.{AWS_REGION}.amazonaws.com/{USER_POOL_ID}"

    if claims.get("iss") != issuer:
        raise HTTPException(status_code=401, detail="Invalid token issuer")

    if USER_POOL_CLIENT_ID and claims.get("aud") != USER_POOL_CLIENT_ID and claims.get("client_id") != USER_POOL_CLIENT_ID:
        raise HTTPException(status_code=401, detail="Invalid token audience")

    if int(claims.get("exp", 0)) < int(time.time()):
        raise HTTPException(status_code=401, detail="Token expired")

    email = str(claims.get("email", "")).lower()
    verify_email(email)
    return claims

"""
app/services/cache.py
Simple in-process cache for analysis results (keyed by repo_id).
For production, swap this out for Redis.
"""

from __future__ import annotations
from typing import Any, Dict, Optional


_store: Dict[str, Any] = {}


def get(repo_id: str) -> Optional[Dict[str, Any]]:
    return _store.get(repo_id)


def set(repo_id: str, data: Dict[str, Any]) -> None:
    _store[repo_id] = data


def delete(repo_id: str) -> None:
    _store.pop(repo_id, None)


def all_keys() -> list:
    return list(_store.keys())

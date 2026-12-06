import asyncio
import pytest
from fastapi import HTTPException

from backend.api.src import auth


def test_login_rejeita_credenciais_invalidas(monkeypatch):
    monkeypatch.setattr(auth, "ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setattr(auth, "ADMIN_PASSWORD", "senha-segura")

    with pytest.raises(HTTPException) as exc:
        asyncio.run(auth.login({"email": "admin@example.com", "password": "errada"}))

    assert exc.value.status_code == 401


def test_login_gera_token(monkeypatch):
    monkeypatch.setattr(auth, "ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setattr(auth, "ADMIN_PASSWORD", "senha-segura")

    result = asyncio.run(auth.login({
        "email": "admin@example.com",
        "password": "senha-segura",
    }))

    assert result["token_type"] == "bearer"
    assert result["access_token"]


def test_producao_rejeita_credencial_local_padrao():
    with pytest.raises(RuntimeError, match="Credenciais administrativas fortes"):
        auth.validate_admin_configuration(
            "production",
            "admin@dsmconecta.local",
            "admin",
        )


def test_producao_aceita_credencial_configurada():
    auth.validate_admin_configuration(
        "production",
        "administrador@example.com",
        "senha-forte-configurada",
    )

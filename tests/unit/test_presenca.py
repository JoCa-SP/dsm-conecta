from datetime import datetime, timedelta, timezone
from unittest.mock import MagicMock, patch

import pytest
from fastapi import HTTPException

from backend.api.src.models.schemas import PresencaCreate
from backend.api.src.routes.presenca import (
    _distancia_metros,
    registrar_presenca,
)


def build_presence(method="qr", **kwargs):
    values = {
        "evento_token": "a" * 32,
        "metodo": method,
        "session_id": "sessao-anonima-123",
    }
    values.update(kwargs)
    return PresencaCreate(**values)


def build_database(cursor_results):
    cursor = MagicMock()
    cursor.fetchone.side_effect = cursor_results
    connection = MagicMock()
    connection.cursor.return_value = cursor
    return connection, cursor


def active_event(**kwargs):
    event = {
        "id": 7,
        "titulo": "Mostra DSM",
        "inicio": datetime.now(timezone.utc) - timedelta(minutes=5),
        "fim": datetime.now(timezone.utc) + timedelta(minutes=30),
        "latitude": None,
        "longitude": None,
    }
    event.update(kwargs)
    return event


def test_registra_presenca_com_consentimento_e_evento_ativo():
    connection, cursor = build_database([
        {"consentimento": True},
        active_event(),
        {"id": 10},
    ])

    with patch(
        "backend.api.src.routes.presenca.get_db_connection",
        return_value=connection,
    ):
        response = registrar_presenca(build_presence())

    assert response["evento_id"] == 7
    assert cursor.execute.call_count == 4
    connection.commit.assert_called_once()


def test_bloqueia_presenca_sem_consentimento():
    connection, _ = build_database([None])

    with patch(
        "backend.api.src.routes.presenca.get_db_connection",
        return_value=connection,
    ):
        with pytest.raises(HTTPException) as error:
            registrar_presenca(build_presence())

    assert error.value.status_code == 403
    connection.commit.assert_not_called()


def test_bloqueia_evento_fora_do_periodo():
    connection, _ = build_database([
        {"consentimento": True},
        active_event(fim=datetime.now(timezone.utc) - timedelta(minutes=1)),
    ])

    with patch(
        "backend.api.src.routes.presenca.get_db_connection",
        return_value=connection,
    ):
        with pytest.raises(HTTPException) as error:
            registrar_presenca(build_presence())

    assert error.value.status_code == 409


def test_impede_presenca_duplicada():
    connection, _ = build_database([
        {"consentimento": True},
        active_event(),
        None,
    ])

    with patch(
        "backend.api.src.routes.presenca.get_db_connection",
        return_value=connection,
    ):
        with pytest.raises(HTTPException) as error:
            registrar_presenca(build_presence())

    assert error.value.status_code == 409
    connection.rollback.assert_called_once()
    connection.commit.assert_not_called()


def test_localizacao_deve_estar_dentro_de_150_metros():
    assert _distancia_metros(0, 0, 0, 0.001) < 150
    assert _distancia_metros(0, 0, 0, 0.002) > 150

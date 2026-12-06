from unittest.mock import MagicMock, patch

from backend.api.src.routes.privacidade import (
    ConsentimentoCreate,
    consultar_dados,
    excluir_dados,
    registrar_consentimento,
)


def mock_connection():
    cursor = MagicMock()
    cursor.fetchone.return_value = None
    connection = MagicMock()
    connection.cursor.return_value = cursor
    return connection, cursor


def test_registrar_consentimento():
    connection, cursor = mock_connection()
    item = ConsentimentoCreate(
        session_id="sessao-anonima-123",
        consentimento=True,
    )

    with patch(
        "backend.api.src.routes.privacidade.get_db_connection",
        return_value=connection,
    ):
        result = registrar_consentimento(item)

    assert result["consentimento"] is True
    cursor.execute.assert_called_once()
    connection.commit.assert_called_once()


def test_consultar_dados_da_sessao():
    connection, cursor = mock_connection()
    cursor.fetchone.side_effect = [{"total": 2}, None]

    with patch(
        "backend.api.src.routes.privacidade.get_db_connection",
        return_value=connection,
    ):
        result = consultar_dados("sessao-anonima-123")

    assert result["total_eventos"] == 2


def test_excluir_dados_da_sessao():
    connection, cursor = mock_connection()
    cursor.rowcount = 3

    with patch(
        "backend.api.src.routes.privacidade.get_db_connection",
        return_value=connection,
    ):
        result = excluir_dados("sessao-anonima-123")

    assert result["eventos_removidos"] == 3
    connection.commit.assert_called_once()

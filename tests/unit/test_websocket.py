import asyncio
from unittest.mock import MagicMock, patch
from unittest.mock import AsyncMock

from websockets.exceptions import ConnectionClosedOK

from backend.api.src.websocket import ConnectionManager, obter_visitantes_ativos


def test_obter_visitantes_ativos_le_resultado_de_real_dict_cursor():
    cursor = MagicMock()
    cursor.fetchone.return_value = {"visitantes_ativos": 4}
    conn = MagicMock()
    conn.cursor.return_value = cursor

    with patch(
        "backend.api.src.websocket.get_db_connection",
        return_value=conn,
    ):
        ativos = obter_visitantes_ativos()

    assert ativos == 4
    cursor.execute.assert_called_once()
    cursor.close.assert_called_once()
    conn.close.assert_called_once()


def test_broadcast_remove_conexao_websocket_encerrada():
    connection = MagicMock()
    connection.send_text = AsyncMock(
        side_effect=ConnectionClosedOK(None, None),
    )
    manager = ConnectionManager()
    manager.active_connections.append(connection)

    asyncio.run(manager.broadcast('{"visitantes_ativos": 0}'))

    assert manager.active_connections == []

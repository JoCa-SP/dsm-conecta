from unittest.mock import MagicMock, patch

from backend.api.src import database


def test_get_db_connection_uses_configured_sslmode(monkeypatch):
    monkeypatch.setattr(database, "DB_SSLMODE", "require")

    with patch.object(database.psycopg2, "connect", return_value=MagicMock()) as connect:
        database.get_db_connection()

    assert connect.call_args.kwargs["sslmode"] == "require"

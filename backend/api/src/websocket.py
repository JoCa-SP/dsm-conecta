from fastapi import WebSocket, WebSocketDisconnect
import json
import asyncio
from websockets.exceptions import ConnectionClosed
from .analytics import janela_visitantes
from .database import get_db_connection


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in tuple(self.active_connections):
            try:
                await connection.send_text(message)
            except (WebSocketDisconnect, ConnectionClosed):
                self.disconnect(connection)


manager = ConnectionManager()


def obter_visitantes_ativos():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT COUNT(DISTINCT dados_json->>'session_id') AS visitantes_ativos
        FROM telemetria
        WHERE categoria='navegacao' AND timestamp > NOW() - INTERVAL '5 minutes'
    """)
    ativos = cur.fetchone()["visitantes_ativos"] or 0
    cur.close()
    conn.close()
    return ativos


async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while websocket in manager.active_connections:
            await asyncio.sleep(2)
            if websocket not in manager.active_connections:
                break
            ativos = obter_visitantes_ativos()
            janela_visitantes.adicionar(ativos)
            media = janela_visitantes.media_movel()
            z = janela_visitantes.z_score(ativos)
            alerta = z > 3.0
            payload = {
                "visitantes_ativos": ativos,
                "media_movel": media,
                "z_score": z,
                "alerta": alerta
            }
            await manager.broadcast(json.dumps(payload))
    except (WebSocketDisconnect, ConnectionClosed):
        manager.disconnect(websocket)

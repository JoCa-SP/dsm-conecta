import json
import math
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import get_current_user
from ..database import get_db_connection
from ..models.schemas import EventoCreate, PresencaCreate

router = APIRouter()
RAIO_MAXIMO_METROS = 150


def _distancia_metros(lat1, lon1, lat2, lon2):
    raio_terra = 6_371_000
    lat1, lat2 = math.radians(lat1), math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1) * math.cos(lat2) * math.sin(delta_lon / 2) ** 2
    )
    return raio_terra * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


@router.get("/eventos")
def listar_eventos_disponiveis():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT id, titulo, inicio, fim, latitude, longitude
        FROM eventos
        WHERE fim >= NOW()
        ORDER BY inicio
        """
    )
    eventos = cur.fetchall()
    cur.close()
    conn.close()
    return eventos


@router.post("/eventos", status_code=status.HTTP_201_CREATED)
def criar_evento(
    evento: EventoCreate,
    current_user=Depends(get_current_user),
):
    if (
        evento.inicio.tzinfo is None
        or evento.fim.tzinfo is None
        or evento.inicio.utcoffset() is None
        or evento.fim.utcoffset() is None
    ):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Datas do evento devem incluir fuso horario",
        )
    if evento.fim <= evento.inicio:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="O encerramento do evento deve ser posterior ao inicio",
        )
    if (evento.latitude is None) != (evento.longitude is None):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Informe latitude e longitude juntas",
        )
    if evento.latitude is not None and not (
        -90 <= evento.latitude <= 90 and -180 <= evento.longitude <= 180
    ):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Coordenadas invalidas",
        )

    qr_token = secrets.token_urlsafe(32)
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO eventos (qr_token, titulo, inicio, fim, latitude, longitude)
        VALUES (%s, %s, %s, %s, %s, %s)
        RETURNING id, qr_token, titulo, inicio, fim, latitude, longitude
        """,
        (
            qr_token,
            evento.titulo,
            evento.inicio,
            evento.fim,
            evento.latitude,
            evento.longitude,
        ),
    )
    resultado = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return resultado


@router.post("/registrar", status_code=status.HTTP_201_CREATED)
def registrar_presenca(presenca: PresencaCreate):
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute(
        "SELECT consentimento FROM consentimentos WHERE session_id = %s",
        (presenca.session_id,),
    )
    consentimento = cur.fetchone()
    if not consentimento or not consentimento["consentimento"]:
        cur.close()
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Consentimento necessario para registrar presenca",
        )

    cur.execute(
        """
        SELECT id, titulo, inicio, fim, latitude, longitude
        FROM eventos WHERE qr_token = %s
        """,
        (presenca.evento_token,),
    )
    evento = cur.fetchone()
    if not evento:
        cur.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Evento nao encontrado")

    agora = datetime.now(timezone.utc)
    if agora < evento["inicio"] or agora > evento["fim"]:
        cur.close()
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Evento fora do periodo de registro de presenca",
        )

    if presenca.metodo == "geolocalizacao":
        if presenca.latitude is None or presenca.longitude is None:
            cur.close()
            conn.close()
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Localizacao e obrigatoria para este metodo",
            )
        if evento["latitude"] is None or evento["longitude"] is None:
            cur.close()
            conn.close()
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Evento sem localizacao configurada",
            )
        distancia = _distancia_metros(
            presenca.latitude,
            presenca.longitude,
            evento["latitude"],
            evento["longitude"],
        )
        if distancia > RAIO_MAXIMO_METROS:
            cur.close()
            conn.close()
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Dispositivo fora do raio permitido para o evento",
            )

    cur.execute(
        """
        INSERT INTO presencas (session_id, evento_id, metodo)
        VALUES (%s, %s, %s)
        ON CONFLICT (session_id, evento_id) DO NOTHING
        RETURNING id
        """,
        (presenca.session_id, evento["id"], presenca.metodo),
    )
    registro = cur.fetchone()
    if not registro:
        conn.rollback()
        cur.close()
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Esta sessao ja registrou presenca neste evento",
        )

    payload = {
        "session_id": presenca.session_id,
        "evento_id": evento["id"],
        "metodo": presenca.metodo,
    }
    cur.execute(
        """
        INSERT INTO telemetria (categoria, dados_json, timestamp)
        VALUES (%s, %s, %s)
        """,
        ("presenca", json.dumps(payload), agora),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Presenca registrada com sucesso", "evento_id": evento["id"]}

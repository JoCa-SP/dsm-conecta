from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from ..database import get_db_connection

router = APIRouter()


class ConsentimentoCreate(BaseModel):
    session_id: str = Field(min_length=10, max_length=64)
    consentimento: bool


@router.post("/consentimento")
def registrar_consentimento(item: ConsentimentoCreate):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO consentimentos (session_id, consentimento, atualizado_em)
        VALUES (%s, %s, NOW())
        ON CONFLICT (session_id) DO UPDATE
        SET consentimento = EXCLUDED.consentimento,
            atualizado_em = EXCLUDED.atualizado_em
        """,
        (item.session_id, item.consentimento),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"session_id": item.session_id, "consentimento": item.consentimento}


@router.get("/dados/{session_id}")
def consultar_dados(session_id: str):
    if len(session_id) < 10:
        raise HTTPException(status_code=400, detail="Identificador de sessao invalido")

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT COUNT(*) AS total FROM telemetria "
        "WHERE dados_json->>'session_id' = %s",
        (session_id,),
    )
    total = cur.fetchone()["total"]
    cur.execute(
        "SELECT consentimento, atualizado_em FROM consentimentos "
        "WHERE session_id = %s",
        (session_id,),
    )
    consentimento = cur.fetchone()
    cur.close()
    conn.close()
    return {
        "session_id": session_id,
        "total_eventos": total,
        "consentimento": consentimento,
    }


@router.delete("/dados/{session_id}")
def excluir_dados(session_id: str):
    if len(session_id) < 10:
        raise HTTPException(status_code=400, detail="Identificador de sessao invalido")

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "DELETE FROM telemetria WHERE dados_json->>'session_id' = %s",
        (session_id,),
    )
    removidos = cur.rowcount
    cur.execute("DELETE FROM presencas WHERE session_id = %s", (session_id,))
    cur.execute("DELETE FROM consentimentos WHERE session_id = %s", (session_id,))
    conn.commit()
    cur.close()
    conn.close()
    return {"session_id": session_id, "eventos_removidos": removidos}

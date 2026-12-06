from pydantic import BaseModel, Field
from datetime import datetime
from typing import Literal, Optional


class ConteudoBase(BaseModel):
    titulo: str
    corpo: str
    tipo: str


class ConteudoCreate(ConteudoBase):
    pass


class ConteudoResponse(ConteudoBase):
    id: int
    data_criacao: datetime

    model_config = {"from_attributes": True}


class MetricaGeral(BaseModel):
    visitantes_ativos: int
    total_presencas: int
    ultima_atualizacao: datetime


class TelemetriaResponse(BaseModel):
    id: int
    categoria: str
    dados_json: dict
    timestamp: datetime


class PresencaCreate(BaseModel):
    evento_token: str = Field(min_length=20, max_length=64)
    metodo: Literal["qr", "geolocalizacao"]
    session_id: str = Field(min_length=10, max_length=64)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)


class EventoCreate(BaseModel):
    titulo: str = Field(min_length=1, max_length=200)
    inicio: datetime
    fim: datetime
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from .routes import conteudo, metrics, presenca, admin, privacidade
from .auth import (
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    router as auth_router,
    validate_admin_configuration,
)
from .websocket import websocket_endpoint
import uvicorn
import os

JWT_SECRET = os.getenv("JWT_SECRET")
ENVIRONMENT = os.getenv("ENVIRONMENT", "development").lower()
if ENVIRONMENT == "production" and (
    not JWT_SECRET or JWT_SECRET == "change_this_secret"
):
    raise RuntimeError("JWT_SECRET deve ser definido em ambiente de producao")
validate_admin_configuration(ENVIRONMENT, ADMIN_EMAIL, ADMIN_PASSWORD)

app = FastAPI(title="DSM Conecta API", version="1.0.0")

# CORS
cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rotas
app.include_router(conteudo.router, prefix="/api/v1/conteudo", tags=["Conteúdo"])
app.include_router(metrics.router, prefix="/api/v1/metrics", tags=["Métricas"])
app.include_router(presenca.router, prefix="/api/v1/presenca", tags=["Presença"])
app.include_router(admin.router, prefix="/api/v1/admin", tags=["Admin"])
app.include_router(auth_router, prefix="/api/v1", tags=["Autenticação"])
app.include_router(
    privacidade.router,
    prefix="/api/v1/privacidade",
    tags=["Privacidade"],
)

# WebSocket


@app.websocket("/ws")
async def websocket_route(websocket: WebSocket):
    await websocket_endpoint(websocket)


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

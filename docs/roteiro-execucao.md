# Roteiro - DSM Conecta Web

## Pré-requisitos
- Docker, Git, Node.js 18+, Python 3.10+

## Subir a aplicação local
1. Clone: `git clone ... && cd dsm-conecta-web`
2. Copie `.env.example` para `.env`
3. Suba os serviços: `docker compose -f infra/docker-compose.yml up -d --build`
4. Verifique: `docker compose -f infra/docker-compose.yml ps`

O Compose inicia o broker MQTT, o TimescaleDB, o ingestor e a API. A API fica
disponível em `http://localhost:8000` e o Swagger em `http://localhost:8000/docs`.

No ambiente local, o login administrativo de demonstração é
`admin@dsmconecta.local` com senha `admin`. Essas credenciais são exclusivas de
desenvolvimento; em produção, configure credenciais próprias e fortes e defina
`ENVIRONMENT=production`.

Em uma base já existente, aplique a migração de eventos, presenças,
consentimentos e conteúdo. Ela pode ser executada novamente com segurança para
criar tabelas que ainda estejam ausentes. O comando interrompe em caso de erro
e executa a migração em uma transação.

No PowerShell (Windows), a partir da raiz do projeto:
```powershell
Get-Content .\infra\migrations\001_presencas_eventos.sql |
  docker compose -f .\infra\docker-compose.yml exec -T timescaledb `
    psql -v ON_ERROR_STOP=1 -1 -U postgres -d dsm_conecta
```

No Bash:
```bash
docker compose -f infra/docker-compose.yml exec -T timescaledb \
  psql -v ON_ERROR_STOP=1 -1 -U postgres -d dsm_conecta \
  < infra/migrations/001_presencas_eventos.sql
```

Para criar eventos pela interface, entre em `/login`, acesse o painel Admin e
selecione **Gerenciar eventos e QR Codes**. Após cadastrar o evento, baixe o QR
Code em SVG para compartilhar com os participantes.

Como alternativa, eventos podem ser criados pela rota autenticada
`POST /api/v1/presenca/eventos`. O `qr_token` retornado deve ser codificado no QR
no formato `dsmconecta:event:<qr_token>`.

## Rodar o Frontend Web (desenvolvimento)
O DSM Conecta é uma aplicação web responsiva: a mesma interface pode ser
acessada em computadores, tablets e smartphones por navegadores modernos. Não
são gerados aplicativos nativos separados para cada plataforma.

```bash

Para hospedar frontend, API, banco e simulador online, consulte o
[guia de deploy na nuvem](deploy-cloud.md).bash
cd frontend/web
npm install
npm run dev
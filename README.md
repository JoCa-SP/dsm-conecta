# 🚀 DSM Conecta

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)

> **Aplicação web responsiva de divulgação do curso de Desenvolvimento de Software Multiplataforma da Fatec Zona Sul, acessível em diferentes dispositivos e navegadores, com coleta e análise de dados em tempo real.**

---

## 📖 Sobre o Projeto

O **DSM Conecta** é uma aplicação web desenvolvida para divulgar o curso superior de tecnologia em **Desenvolvimento de Software Multiplataforma** da Fatec Zona Sul. O sistema combina:

- **Divulgação institucional**: informações sobre o curso, matriz curricular, projetos dos alunos, depoimentos e agenda de eventos.
- **Interação com o usuário**: questionário de afinidade vocacional e registro de presença em eventos (QR Code).
- **Coleta e análise em tempo real**: monitoramento de visitantes ativos, registros de presença e leituras de sensores (totem simulado).
- **Painel administrativo**: gestão de conteúdo e visualização de indicadores em tempo real.

O escopo desta entrega é uma única aplicação web responsiva, sem aplicativos nativos
separados para Android, iOS ou desktop. “Multiplataforma” descreve o acesso por
navegadores modernos em computadores, tablets e smartphones; não significa que
existam builds nativos para cada sistema operacional.

O projeto foi desenvolvido como parte da disciplina **Laboratório de Desenvolvimento de Software Multiplataforma**, sob orientação do Prof. Dr. Winston Aparecido Andrade, no 2º semestre de 2026.

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **FastAPI** – API REST com documentação automática (OpenAPI).
- **Paho-MQTT** – Cliente MQTT para comunicação com o broker.
- **psycopg2-binary** – Conexão com PostgreSQL/TimescaleDB.
- **TimescaleDB** – Banco de dados de séries temporais com particionamento e agregações contínuas.
- **Python 3.10+**

### Frontend
- **React 19 com JavaScript/JSX** – Biblioteca e linguagem usadas na interface.
- **Vite** – Build tool moderna e rápida.
- **React Router** – Navegação entre páginas.
- **Axios** – Cliente HTTP para consumo da API.
- **CSS3** – Estilização responsiva para diferentes tamanhos de tela.

### Infraestrutura e Qualidade
- **Docker** – Orquestração dos serviços (Mosquitto, TimescaleDB).
- **Mosquitto** – Broker MQTT para mensageria.
- **GitHub Actions** – Pipeline de CI com flake8 e pytest; a barreira atual de cobertura de 70% aplica-se ao pacote do ingestor, não à API.
- **Pytest** – Testes unitários e de integração.
- **k6** – Teste de carga para validação de escalabilidade.

---

## 🏗️ Arquitetura da Solução

```
┌────────────────────┐   REST / WebSocket   ┌───────────────────┐
│ Web responsiva     │ ◀──────────────────▶ │ API FastAPI       │
│ React / Vite       │                       │                   │
└────────────────────┘                       └─────────┬─────────┘
                                                       │ SQL
┌──────────────────┐   MQTT   ┌────────────────┐       │
│ Simulador /       │ ───────▶ │ Mosquitto      │       │
│ dispositivos      │          └───────┬────────┘       │
└──────────────────┘                   │ MQTT          │
                               ┌────────▼────────┐      │
                               │ Ingestor Python │      │
                               └────────┬────────┘      │
                                        └──────┬────────┘
                                               ▼
                                      ┌─────────────────┐
                                      │ TimescaleDB     │
                                      └─────────────────┘
```

### Componentes principais:
- **Frontend**: interface web responsiva com páginas públicas e painel administrativo; comunica-se com a API por HTTP e WebSocket.
- **API**: atende as operações da aplicação e persiste diretamente os dados relacionais e de presença.
- **Ingestor**: consome mensagens MQTT de sensores/simuladores e persiste telemetria.
- **Simulador de totem**: gera dados simulados de contagem de visitantes.
- **Gerador de carga**: usa k6 para exercitar métricas e o fluxo de presença da API.

---

## 🚀 Como Executar o Projeto

### Pré-requisitos

- **Docker Desktop** (para Windows/Mac) ou **Docker Engine** (Linux)
- **Python 3.10+** (com `pip` e `venv`)
- **Node.js 18+** (com `npm`)
- **Git** (para clonar o repositório)
- **k6** (opcional, para testes de carga)

### 1. Clone o repositório

```bash
git clone https://github.com/JoCa-SP/dsm-conecta.git
cd dsm-conecta
```

### 2. Configure o ambiente

Crie um arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Edite as variáveis se necessário (ex: credenciais do banco).

### 3. Suba os serviços locais

```bash
docker compose -f infra/docker-compose.yml up -d --build
```

O Compose inicia o broker MQTT, o banco TimescaleDB, o ingestor e a API. Confira
se todos estão ativos:

```bash
docker compose -f infra/docker-compose.yml ps
```

A API estará disponível em `http://localhost:8000`; a documentação Swagger fica
em `http://localhost:8000/docs`.
Se estiver usando um volume de banco criado antes dessas tabelas, aplique a
migração indicada no [roteiro de execução](docs/roteiro-execucao.md).
Para o roteiro de publicação online, consulte o
[guia de deploy na nuvem](docs/deploy-cloud.md).

### 4. Execute o Frontend

Em um terceiro terminal:

```bash
cd frontend/web
npm install
npm run dev
```

O frontend estará disponível em `http://localhost:5173`.

### 5. (Opcional) Execute o Simulador de Totem

Para gerar dados simulados de contagem de visitantes:

```bash
python iot-simulator/simulador.py
```

---

## 🧪 Executando os Testes

Para os testes Python, crie e ative um ambiente virtual e instale as dependências
de desenvolvimento:

```bash
python -m venv .venv
source .venv/bin/activate        # Linux/Mac
.venv\Scripts\activate            # Windows
pip install -r requirements-dev.txt
```

### Testes unitários e de integração (backend)

```bash
pytest tests/ -v --cov=backend/ingestao --cov-report=term
```

### Análise estática (flake8)

```bash
flake8 backend/ tests/
```

---

## 📊 Teste de Carga (k6)
O projeto inclui um script de teste de carga para validar a escalabilidade da API.

### 1. Instale o k6

- **Windows (com winget):**
  ```bash
  winget install GrafanaLabs.k6
  ```
- **Linux/Mac:**
  ```bash
  brew install k6
  ```

### 2. Execute o teste

Crie um evento ativo pelo painel administrativo e use o token do QR. O teste
registra consentimento e presença para cada sessão virtual, portanto execute-o
em ambiente de teste ou banco descartável. No PowerShell:

```bash
$env:EVENTO_TOKEN = "<token-de-um-evento-ativo>"
k6 run load-test.js
```

No Bash:

```bash
EVENTO_TOKEN="<token-de-um-evento-ativo>" k6 run load-test.js
```

O resultado será exibido no terminal com métricas de desempenho (latência,
taxa de erro e throughput). O relatório existente é histórico e não representa
o fluxo atual até que o teste seja executado novamente.

---

## 📂 Dados Abertos

O sistema exporta dados agregados e anonimizados para análise pública.

### Exportar dataset

```bash
python tools/export_dataset.py
```

O arquivo `dados_abertos.csv` será gerado na raiz do projeto com a estrutura:

| data       | categoria   | total |
| :--------- | :---------- | :---- |
| 2026-09-01 | presenca    | 1200  |
| 2026-09-01 | totem       | 86    |
| 2026-09-01 | navegacao   | 450   |

O dicionário de dados está disponível em `docs/dicionario-dados.md`.

---

## 📚 Documentação

- [API (OpenAPI)](http://localhost:8000/docs) – Disponível quando a API estiver rodando.
- [Relatório do Ensaio de Carga](docs/load-test-report.md)
- [Guia de Implantação](docs/guia-implantacao.md)
- [Manual do Usuário](docs/manual-usuario.md)
- [Dicionário de Dados](docs/dicionario-dados.md)
- [Contratos MQTT](docs/contratos/mqtt-schemas/)

---

## 📁 Estrutura do Repositório

```
dsm-conecta/
├── backend/
│   ├── api/                 # API FastAPI
│   └── ingestao/            # Serviço de ingestão MQTT
├── frontend/
│   └── web/                 # Frontend React (Vite)
├── infra/
│   ├── docker-compose.yml   # Orquestração dos serviços
│   └── mosquitto/           # Configuração do broker MQTT
├── iot-simulator/           # Simulador de totem (contagem)
├── tools/
│   ├── export_dataset.py    # Exportação de dados abertos
│   └── load_generator.py    # Gerador de carga sintética
├── docs/
│   ├── atas/                # Registros de reuniões
│   ├── contratos/           # Esquemas MQTT, OpenAPI, modelo de dados
│   └── load-test-report.md  # Relatório do ensaio de carga
├── tests/
│   └── unit/                # Testes unitários (pytest)
├── .github/workflows/       # Pipeline CI (GitHub Actions)
├── .env.example             # Exemplo de variáveis de ambiente
├── requirements-dev.txt     # Dependências Python
├── load-test.js             # Script de teste de carga (k6)
├── dados_abertos.csv        # Dataset anonimizado (gerado)
└── README.md                # Este arquivo
```

---

## 📜 Licença

Este projeto é de uso **acadêmico e educacional**.  
Consulte a Fatec Zona Sul para autorização de uso comercial.

---

## 👥 Autores

- **Fábio Jun Ariga** – Desenvolvimento e documentação
- **João Carlos** – Desenvolvimento e documentação
- **José Cícero Pereira Da Cruz** – Desenvolvimento e documentação
- **Vinicius de Almeida Romagnolo** – Desenvolvimento e documentação
- **Prof. Dr. Winston Aparecido Andrade** – Orientação

Curso Superior de Tecnologia em **Desenvolvimento de Software Multiplataforma**  
Fatec Zona Sul – 2026/2

---

## 🙏 Agradecimentos

- Ao corpo docente da Fatec Zona Sul pelo suporte e orientação.
- Aos alunos e egressos que contribuíram com depoimentos e feedback.
- Aos parceiros da ação de divulgação (escolas e empresas participantes).

---

**DSM Conecta – Divulgando o futuro do desenvolvimento de software!** 🚀

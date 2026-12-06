-- Habilita a extensão TimescaleDB
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Cria a tabela de telemetria
CREATE TABLE IF NOT EXISTS telemetria (
    id SERIAL,
    categoria VARCHAR(50) NOT NULL,
    dados_json JSONB NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL
);

-- Converte para hypertable (particionamento por tempo)
SELECT create_hypertable('telemetria', 'timestamp');

-- Conteúdo público exibido nas páginas de projetos e agenda
CREATE TABLE IF NOT EXISTS conteudo (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    corpo TEXT NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conteudo_tipo_data_criacao
    ON conteudo (tipo, data_criacao DESC);

-- Índice para consultas por categoria e tempo
CREATE INDEX idx_telemetria_categoria_timestamp ON telemetria (categoria, timestamp DESC);

-- Índice para busca por sensor_id (via JSONB)
CREATE INDEX idx_telemetria_sensor_id ON telemetria ((dados_json->>'sensor_id'));

-- Registro mínimo e revogável do consentimento por sessão
CREATE TABLE IF NOT EXISTS consentimentos (
    session_id VARCHAR(64) PRIMARY KEY,
    consentimento BOOLEAN NOT NULL,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS eventos (
    id SERIAL PRIMARY KEY,
    qr_token VARCHAR(64) NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    inicio TIMESTAMPTZ NOT NULL,
    fim TIMESTAMPTZ NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    CONSTRAINT eventos_periodo_valido CHECK (fim > inicio),
    CONSTRAINT eventos_localizacao_completa CHECK (
        (latitude IS NULL AND longitude IS NULL)
        OR (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180)
    )
);

ALTER TABLE eventos ADD COLUMN IF NOT EXISTS qr_token VARCHAR(64);
UPDATE eventos
SET qr_token = md5(random()::text || clock_timestamp()::text)
WHERE qr_token IS NULL;
ALTER TABLE eventos ALTER COLUMN qr_token SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_eventos_qr_token ON eventos (qr_token);

CREATE TABLE IF NOT EXISTS presencas (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL,
    evento_id INTEGER NOT NULL REFERENCES eventos(id),
    metodo VARCHAR(20) NOT NULL CHECK (metodo IN ('qr', 'geolocalizacao')),
    registrada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (session_id, evento_id)
);

-- Política de retenção: dados brutos por 30 dias
SELECT add_retention_policy('telemetria', INTERVAL '30 days');

-- Agregação contínua: média de contagem por hora (para totem)
CREATE MATERIALIZED VIEW IF NOT EXISTS avg_contagem_hora
WITH (timescaledb.continuous) AS
SELECT 
    time_bucket('1 hour', timestamp) AS bucket,
    categoria,
    AVG((dados_json->>'contagem')::INT) AS avg_contagem
FROM telemetria
WHERE categoria = 'totem'
GROUP BY bucket, categoria
WITH NO DATA;

-- Atualiza a agregação a cada hora
SELECT add_continuous_aggregate_policy('avg_contagem_hora',
    start_offset => INTERVAL '1 day',
    end_offset => INTERVAL '1 hour',
    schedule_interval => INTERVAL '1 hour'
);
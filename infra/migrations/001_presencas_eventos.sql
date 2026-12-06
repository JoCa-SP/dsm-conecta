CREATE TABLE IF NOT EXISTS conteudo (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    corpo TEXT NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conteudo_tipo_data_criacao
    ON conteudo (tipo, data_criacao DESC);

CREATE TABLE IF NOT EXISTS eventos (
    id SERIAL PRIMARY KEY,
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
SET qr_token = gen_random_uuid()::text
WHERE qr_token IS NULL;
ALTER TABLE eventos ALTER COLUMN qr_token SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_eventos_qr_token ON eventos (qr_token);

CREATE TABLE IF NOT EXISTS consentimentos (
    session_id VARCHAR(64) PRIMARY KEY,
    consentimento BOOLEAN NOT NULL,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS presencas (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL,
    evento_id INTEGER NOT NULL REFERENCES eventos(id),
    metodo VARCHAR(20) NOT NULL CHECK (metodo IN ('qr', 'geolocalizacao')),
    registrada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (session_id, evento_id)
);

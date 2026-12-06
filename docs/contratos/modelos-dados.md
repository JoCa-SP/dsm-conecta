# Modelo de Dados (Web)

## Relacionais
- **conteudo**: id, titulo, corpo, tipo (noticia/evento), data_criacao
- **projeto**: id, nome, descricao, imagem_url, tecnologias
- **depoimento**: id, estudante_nome, texto
- **usuario_admin**: id, email, senha_hash

## Telemetria (TimescaleDB)
- **telemetria**:
  - hypertable particionada pelo campo `timestamp`
  - campos: id, categoria, dados_json (payload JSONB), timestamp
  - `session_id` pode ser incluído dentro de `dados_json` quando aplicável
  - índice: (categoria, timestamp)
- **Retenção configurada**: dados brutos por 30 dias (`infra/init.sql`).
- **Agregação**: existe uma agregação contínua horária para dados do totem.
- **Retenção de agregados**: não há política de retenção configurada para cinco anos.
- **Política desta versão**: mantém os dados brutos por 30 dias; o prazo dos
  agregados não está definido. A proposta anterior de 90 dias brutos e cinco
  anos agregados não faz parte da configuração atual.
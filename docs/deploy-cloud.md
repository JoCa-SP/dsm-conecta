# Publicação online (planos gratuitos)

## Arquitetura

- **Frontend:** Vercel, projeto existente com Root Directory `frontend/web`.
- **API:** o serviço FastAPI existente no Render, se o endpoint `/health`
  responder corretamente. Um projeto Vercel separado é uma alternativa, não
  precisa ser criado em duplicidade.
- **Banco:** serviço TimescaleDB do Tiger Cloud.
- **Simulador, Mosquitto e ingestor:** VM Oracle Cloud Always Free, na mesma rede Docker. O broker não publica portas para a Internet; apenas o simulador e o ingestor se conectam a ele.

Esta configuração é para demonstração e depende das cotas e disponibilidade
dos planos gratuitos. Os serviços gratuitos do Tiger Cloud estão em beta e têm
recursos limitados; ao atingir o limite de armazenamento, o banco pode ficar
somente para leitura. A Oracle pode não ter capacidade disponível na região
escolhida e reserva-se o direito de recuperar instâncias gratuitas ociosas.
Consulte as limitações atuais antes de criar os recursos:
[Tiger Cloud](https://www.tigerdata.com/docs/get-started/quickstart/create-service),
[OCI Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)
e [Vercel Hobby](https://vercel.com/docs/plans/hobby).

## Antes de configurar

Vercel e Render só recebem alterações de código depois que elas são commitadas
e enviadas (`push`) para a branch conectada ao serviço. Alterações locais não
aparecem automaticamente nos deploys. Um `push` também não executa
[`../infra/init.sql`](../infra/init.sql) nem cria tabelas no banco; a inicialização
do banco é uma etapa separada.

## 1. Criar e preparar o banco

1. Crie um serviço **Shared / Free** no Tiger Cloud com TimescaleDB.
2. Salve os dados de conexão em um local seguro. O serviço fornece os valores
   de host, porta, banco, usuário e senha.
3. No SQL Editor do serviço recém-criado, execute uma vez o conteúdo de
   [`../infra/init.sql`](../infra/init.sql). Isso cria as tabelas de telemetria,
   conteúdo, eventos, presenças e consentimentos, além das políticas TimescaleDB.
4. Se qualquer instrução falhar, pare e investigue o erro antes de continuar.
   Não execute a inicialização repetidamente nem remova instruções sem verificar
   o impacto.

## 2. Configurar a API

Se a API já estiver no Render e `https://<dominio-do-render>/health` responder
`{"status":"ok"}`, use esse serviço; não é necessário criar uma segunda API na
Vercel. Configure as variáveis do banco, autenticação e CORS no ambiente do
serviço Render.

Se preferir hospedar a API na Vercel, crie um projeto separado e importe o
repositório `JoCa-SP/dsm-conecta`. Ele pode ficar na mesma conta do frontend ou
em outra conta que tenha acesso ao repositório. Em **Settings → Build and
Deployment**, defina **Root Directory** como `backend/api` e deixe a Vercel
detectar Python/FastAPI.

Configure no provedor que hospeda a API as variáveis abaixo para **Production**.
Use os valores do banco e credenciais fortes; não reutilize credenciais de
desenvolvimento.

| Variável | Valor |
| --- | --- |
| `DB_HOST` | Host fornecido pelo Tiger Cloud |
| `DB_PORT` | Porta fornecida pelo Tiger Cloud |
| `DB_NAME` | Nome do banco fornecido pelo Tiger Cloud |
| `DB_USER` | Usuário fornecido pelo Tiger Cloud |
| `DB_PASS` | Senha fornecida pelo Tiger Cloud |
| `DB_SSLMODE` | `require` |
| `ENVIRONMENT` | `production` |
| `JWT_SECRET` | Segredo aleatório e longo, guardado em local seguro |
| `ADMIN_EMAIL` | E-mail escolhido para o administrador |
| `ADMIN_PASSWORD` | Senha forte e exclusiva para produção |
| `CORS_ORIGINS` | Domínios exatos de produção do frontend, separados por vírgula |

Em `CORS_ORIGINS`, inclua `https://dsm-conecta.vercel.app` e outros domínios de
produção que realmente serão usados. Não inclua caminhos nem uma `/` no final.
Evite conectar deploys Preview ao banco de produção.

`JWT_SECRET` é a chave privada que a API usa para assinar e validar os tokens de
login. Gere um valor aleatório localmente, por exemplo no PowerShell:

```powershell
py -3 -c "import secrets; print(secrets.token_urlsafe(48))"
```

Copie o resultado diretamente para a variável `JWT_SECRET` no provedor da API.
Não use uma frase previsível, senha de administrador, valor de exemplo, nem
publique essa chave no GitHub ou no frontend. Se trocar a chave depois, os
tokens de login existentes deixam de valer e será necessário entrar novamente.

Se estiver usando a Vercel, faça o deploy e teste
`https://<dominio-da-api>/health`. Deve responder `{"status":"ok"}`. Depois,
confira `https://<dominio-da-api>/docs`.

## 3. Conectar o frontend à API

No projeto Vercel já existente do frontend, adicione em
**Settings → Environment Variables**:

| Variável | Valor |
| --- | --- |
| `VITE_API_URL` | `https://<dominio-do-render-ou-da-api>/api/v1` |

Marque **Production** e faça um novo deploy do frontend. Valores `VITE_` são
incluídos no JavaScript público do site; não coloque senhas ou segredos neles.

## 4. Criar a VM gratuita para o simulador e o ingestor

1. Crie uma VM **Always Free Ampere A1** na OCI, se houver capacidade na sua
   região. A alocação gratuita tem cotas mensais e instâncias ociosas podem ser
   recuperadas.
2. Na regra de entrada da rede, permita SSH apenas do seu endereço IP. **Não**
   abra as portas MQTT `1883` ou `9001`, nem a porta do banco `5432`. Este
   Compose não precisa de conexões MQTT públicas.
3. Instale Git, Docker Engine e Docker Compose na VM. Clone o repositório:

   ```bash
   git clone https://github.com/JoCa-SP/dsm-conecta.git
   cd dsm-conecta
   ```

4. Crie o arquivo local `.env.iot` a partir do exemplo:

   ```bash
   cp .env.iot.example .env.iot
   ```

   Edite-o com os dados do Tiger Cloud, uma senha MQTT longa e aleatória e os
   valores exatos do banco. O arquivo `.env.iot` é ignorado pelo Git; não o
   envie ao repositório.

5. Gere o arquivo de senha do Mosquitto. Use o mesmo valor de `MQTT_PASS` do
   `.env.iot` quando o comando pedir a senha:

   ```bash
   docker run --rm -it \
     -v "$PWD/infra/mosquitto/config:/mosquitto/config" \
     eclipse-mosquitto:2.0 \
     mosquitto_passwd -c /mosquitto/config/passwd dsm-conecta
   ```

   O arquivo `passwd` também é ignorado pelo Git.

6. Inicie os três serviços:

   ```bash
   docker compose -f infra/docker-compose.iot.yml up -d --build
   ```

   O arquivo [`../infra/docker-compose.iot.yml`](../infra/docker-compose.iot.yml)
   não publica portas do broker. O simulador publica contagens a cada 30
   segundos por padrão; o ingestor valida as mensagens e as grava no Tiger
   Cloud usando TLS.

7. Confira os logs:

   ```bash
   docker compose -f infra/docker-compose.iot.yml ps
   docker compose -f infra/docker-compose.iot.yml logs --tail=100 mosquitto simulador ingestao
   ```

   Abra o painel administrativo depois que o serviço estiver rodando. As
   leituras dos sensores são atualizadas automaticamente no painel.

## Limitações e segurança

- A VM contém apenas o simulador, o broker e o ingestor. O Mosquitto não deve
  ser acessível pela Internet; a autenticação e a ACL do arquivo
  [`../infra/mosquitto/config/mosquitto.prod.conf`](../infra/mosquitto/config/mosquitto.prod.conf)
  restringem as mensagens entre os containers.
- O simulador é fictício e não mede pessoas ou hardware real.
- Se a VM parar ou for recuperada pela OCI, a geração e ingestão de leituras
  param. A API e o frontend também estão sujeitos às cotas gratuitas da Vercel,
  e o banco às cotas do Tiger Cloud.
- O WebSocket da Vercel está em beta e pode ser encerrado por limites do runtime;
  o frontend tenta reconectar automaticamente.
- Para conectar um dispositivo físico fora da VM, será necessário projetar e
  configurar um endpoint MQTT externo com TLS, autenticação e ACL próprios.

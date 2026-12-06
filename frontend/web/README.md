# DSM Conecta Web

Interface responsiva do DSM Conecta, implementada em React com JavaScript/JSX e
Vite. A mesma aplicação funciona em navegadores modernos de computadores,
tablets e smartphones; este projeto não gera aplicativos nativos.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Verificações

```bash
npm run lint
npm run test -- --run
npm run build
```

Configure `VITE_API_URL` no `.env` da raiz do repositório para apontar à API
FastAPI. O Vite carrega esse arquivo para desenvolvimento local; no Vercel,
defina a mesma variável nas configurações de ambiente do projeto.

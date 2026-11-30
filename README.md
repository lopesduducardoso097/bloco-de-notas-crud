# Bloco — espaço de notas

Projeto acadêmico de tema livre que demonstra um CRUD completo de notas. O frontend usa React e Vite, o backend usa Node.js e Express, e os dados são armazenados em uma tabela do Supabase.

## Funcionalidades

- Criar notas com título obrigatório e conteúdo opcional.
- Listar e pesquisar notas por título ou conteúdo.
- Editar notas salvas.
- Excluir notas com confirmação.
- Mostrar mensagens de sucesso e erro.
- Layout responsivo para celular e computador.

## Pastas

- `frontend/`: site em React/Vite.
- `backend/`: API Express, preparada para rodar localmente e na Vercel.
- `backend/supabase/schema.sql`: cria a tabela `notes` e permite o CRUD pela chave pública do Supabase.
- `LINKS-PARA-COLAR.txt`: campos de entrega do trabalho para preencher depois dos deploys.

## Banco Supabase

No projeto Supabase, abra o **SQL Editor**, cole e execute `backend/supabase/schema.sql`. O script cria somente a tabela `notes`; não mexe em outras tabelas, como `characters`.

Este exemplo não tem login: as políticas permitem operações públicas de CRUD na tabela de notas. Use-o somente para a demonstração acadêmica e não salve informações pessoais ou confidenciais.

## Rodar localmente no Windows

Crie `backend/.env` a partir de `backend/.env.example` e preencha o Project URL e a chave publishable/anon do Supabase. Crie `frontend/.env` a partir de `frontend/.env.example`.

Abra dois terminais do PowerShell:

```powershell
cd backend
npm.cmd install
npm.cmd run dev
```

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

O Vite mostra o endereço local do frontend (normalmente `http://localhost:5173`). A API local fica em `http://localhost:3000`; o endpoint `http://localhost:3000/api/health` indica se o backend está conectado ao Supabase.

## GitHub e Vercel

1. Envie a pasta inteira deste projeto para um repositório GitHub.
2. Na Vercel, crie um projeto conectado ao repositório e defina **Root Directory** como `backend`. Adicione `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` (ou `SUPABASE_ANON_KEY`) em Environment Variables e faça o deploy.
3. Crie outro projeto Vercel conectado ao mesmo repositório, agora com **Root Directory** `frontend` e preset **Vite**. Defina `VITE_API_URL` com o domínio de produção do backend, sem acrescentar `/api/health`, e faça o deploy.
4. Abra `<URL-DO-BACKEND>/api/health` para conferir o status e teste cadastro, edição e exclusão no endereço público do frontend.

O endereço raiz do backend pode mostrar `Cannot GET /`; a API é conferida pelo caminho `/api/health`.

## Variáveis de ambiente

- Backend: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (ou `SUPABASE_ANON_KEY`), `PORT` (local).
- Frontend: `VITE_API_URL`.

Nunca suba arquivos `.env`, a chave `service_role` ou a senha PostgreSQL ao GitHub.

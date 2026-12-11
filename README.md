# Site oficial da Apito de Mestre

## Publicar na Vercel

1. Importe este repositório em **New Project**. Use a raiz do repositório, preset **Other**, Node.js 24 e os comandos padrão.
2. Em um PostgreSQL autorizado para os pedidos do site, execute `banco.sql`. Configure `DATABASE_URL` nas variáveis protegidas da Vercel com a conexão TLS indicada pelo provedor. O usuário do banco precisa de SELECT, INSERT e UPDATE na tabela.
3. Faça o deploy e teste a navegação e um orçamento. Os formulários só confirmam após a gravação no PostgreSQL. Sem o banco configurado, o conteúdo abre e os formulários informam indisponibilidade.
4. Quando conectar o domínio definitivo, configure `SITE_URL` com sua URL HTTPS em Production e faça um novo deploy. Até lá a prévia usa o domínio da Vercel e solicita aos buscadores que não a indexem.

## Executar localmente

Use Node.js 24, execute `npm ci` e `npm start`. Abra http://localhost:4173. Em ambiente local, os pedidos são gravados em SQLite na pasta privada .local. Execute `npm test` para verificar o site.

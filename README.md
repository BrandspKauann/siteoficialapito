# Site oficial da Apito de Mestre

## Publicar na Vercel

1. Importe este repositório em **New Project**. Use a raiz do repositório, preset **Other**, Node.js 24 e os comandos padrão.
2. Configure APITO_SITE_LEADS_TOKEN como variável sensível de produção nos projetos do site e do CRM, com o mesmo segredo aleatório de pelo menos 32 caracteres. Publique o CRM antes do site.
3. Os três formulários usam a rota interna /api/orcamentos. O servidor só confirma após a gravação pelo CRM. A referência evita duplicar reenvios da mesma solicitação. Contatos ambíguos ficam em Novos leads para conferência. A página de confirmação valida a assinatura do protocolo sem consultar dados pessoais. A rotação do segredo invalida protocolos antigos.
4. Quando conectar o domínio definitivo, configure `SITE_URL` com sua URL HTTPS em Production e faça um novo deploy. Até lá a prévia usa o domínio da Vercel e solicita aos buscadores que não a indexem.

## Executar localmente

Use Node.js 24, execute `npm ci` e `npm start`. Abra http://localhost:4173. Em ambiente local, os pedidos são gravados em SQLite na pasta privada .local. Execute `npm test` para verificar o site.

## Proteção dos pedidos

O navegador envia dados somente ao próprio site. O servidor assina o corpo JSON com HMAC-SHA256, prefixo de finalidade e horário. O CRM aceita até cinco minutos de diferença e usa a referência do pedido para evitar duplicação. O segredo não vai no HTML, nos scripts públicos ou na URL. A integração anterior do CRM usa uma credencial independente.

Cada instância do site aceita uma rajada inicial de 15 tentativas por IP e recupera uma tentativa a cada quatro segundos. O identificador fica em memória, sem gravar o IP em banco. O CRM permite cinco pedidos novos por telefone em dez minutos para este site. A repetição da mesma referência não consome uma vaga adicional no CRM. Ao receber HTTP 429, aguarde o intervalo indicado em Retry-After.

A política de conteúdo está em form-security.mjs. Antes de integrar novos scripts de marketing ou players, revise as origens permitidas. Estes controles cobrem o site e o fluxo de formulários. Não substituem monitoramento da infraestrutura e proteção de borda.

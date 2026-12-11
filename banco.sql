CREATE TABLE IF NOT EXISTS apito_site_solicitacoes (protocolo uuid PRIMARY KEY, pedido uuid UNIQUE NOT NULL, criado_em timestamptz NOT NULL DEFAULT now(), dados jsonb NOT NULL);

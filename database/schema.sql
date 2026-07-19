-- ============================================================
-- DESAFIO TÉCNICO — Schema do Banco de Dados
-- Banco: MySQL 8.x
-- Executar: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS desafio_tecnico
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE desafio_tecnico;

-- ------------------------------------------------------------
-- TABELA: usuario (autenticação JWT)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuario (
  USUARIOID       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  CODIGOPARASISTEMA VARCHAR(50) NOT NULL,
  NOME            VARCHAR(150) NOT NULL,
  EMAIL           VARCHAR(150) NOT NULL UNIQUE,
  SENHA_HASH      VARCHAR(255) NOT NULL,
  CRIADOEM        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- TABELA: cliente
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cliente (
  CLIENTEID        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  CODIGOPARASISTEMA VARCHAR(50) NOT NULL,
  NOME             VARCHAR(150) NOT NULL,
  BLOQUEADO        TINYINT(1) NOT NULL DEFAULT 0  -- 0=ativo, 1=bloqueado
) ENGINE=InnoDB;

CREATE INDEX idx_cliente_empresa ON cliente (CODIGOPARASISTEMA);

-- ------------------------------------------------------------
-- TABELA: produto
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS produto (
  PRODUTOID        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  CODIGOPARASISTEMA VARCHAR(50) NOT NULL,
  DESCRICAO        VARCHAR(255) NOT NULL,
  PRECO            DECIMAL(10,2) NOT NULL,
  ESTOQUE          INT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE INDEX idx_produto_empresa ON produto (CODIGOPARASISTEMA);

-- ------------------------------------------------------------
-- TABELA: pedido
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedido (
  PEDIDOID         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  CODIGOPARASISTEMA VARCHAR(50) NOT NULL,
  CODCLIENTE       INT UNSIGNED NOT NULL,
  DATA             DATE NOT NULL,
  STATUS           ENUM('ABERTO','FINALIZADO') NOT NULL DEFAULT 'ABERTO',
  OBSERVACAO       TEXT,
  CRIADOEM         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pedido_cliente FOREIGN KEY (CODCLIENTE) REFERENCES cliente(CLIENTEID)
) ENGINE=InnoDB;

CREATE INDEX idx_pedido_empresa ON pedido (CODIGOPARASISTEMA);

-- ------------------------------------------------------------
-- TABELA: pedido_item
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedido_item (
  ITEMID           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  PEDIDOID         INT UNSIGNED NOT NULL,
  CODPRODUTO       INT UNSIGNED NOT NULL,
  QUANTIDADE       INT UNSIGNED NOT NULL,
  VALORUNITARIO    DECIMAL(10,2) NOT NULL,
  TOTAL            DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_item_pedido   FOREIGN KEY (PEDIDOID)   REFERENCES pedido(PEDIDOID),
  CONSTRAINT fk_item_produto  FOREIGN KEY (CODPRODUTO) REFERENCES produto(PRODUTOID)
) ENGINE=InnoDB;

CREATE INDEX idx_item_pedido ON pedido_item (PEDIDOID);

-- ------------------------------------------------------------
-- TABELA: titulo_receber
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS titulo_receber (
  TITULOID         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  CODIGOPARASISTEMA VARCHAR(50) NOT NULL,
  PEDIDOID         INT UNSIGNED NOT NULL UNIQUE,  -- UNIQUE garante 1 título por pedido
  VALOR            DECIMAL(10,2) NOT NULL,
  STATUS           ENUM('ABERTO','PAGO') NOT NULL DEFAULT 'ABERTO',
  DATAGERACAO      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  DATAPAGAMENTO    DATETIME,
  CONSTRAINT fk_titulo_pedido FOREIGN KEY (PEDIDOID) REFERENCES pedido(PEDIDOID)
) ENGINE=InnoDB;

CREATE INDEX idx_titulo_empresa ON titulo_receber (CODIGOPARASISTEMA);

-- ============================================================
-- SEED — Dados de teste
-- ============================================================

-- Empresa A: código 'EMP-001'
-- Usuário: admin@empresaa.com / senha: password
-- ATENÇÃO: o hash abaixo corresponde à senha "password", NÃO "123456"
INSERT INTO usuario (CODIGOPARASISTEMA, NOME, EMAIL, SENHA_HASH) VALUES
('EMP-001', 'Admin Empresa A', 'admin@empresaa.com',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Empresa B: código 'EMP-002'
-- Usuário: admin@empresab.com / senha: password
INSERT INTO usuario (CODIGOPARASISTEMA, NOME, EMAIL, SENHA_HASH) VALUES
('EMP-002', 'Admin Empresa B', 'admin@empresab.com',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Clientes da Empresa A
INSERT INTO cliente (CODIGOPARASISTEMA, NOME, BLOQUEADO) VALUES
('EMP-001', 'João Silva',     0),
('EMP-001', 'Maria Oliveira', 0),
('EMP-001', 'Carlos Souza',   1),  -- BLOQUEADO para teste
('EMP-001', 'Ana Costa',      0);

-- Clientes da Empresa B
INSERT INTO cliente (CODIGOPARASISTEMA, NOME, BLOQUEADO) VALUES
('EMP-002', 'Pedro Lima',     0),
('EMP-002', 'Fernanda Dias',  0);

-- Produtos da Empresa A
INSERT INTO produto (CODIGOPARASISTEMA, DESCRICAO, PRECO, ESTOQUE) VALUES
('EMP-001', 'Notebook Dell Inspiron',    3500.00, 10),
('EMP-001', 'Mouse Logitech MX Master',   250.00, 50),
('EMP-001', 'Teclado Mecânico HyperX',    450.00,  5),
('EMP-001', 'Monitor LG 24" Full HD',     950.00, 20),
('EMP-001', 'Headset Gamer JBL',          350.00,  2);  -- estoque baixo para teste

-- Produtos da Empresa B
INSERT INTO produto (CODIGOPARASISTEMA, DESCRICAO, PRECO, ESTOQUE) VALUES
('EMP-002', 'Cadeira Gamer DXRacer',     1800.00, 8),
('EMP-002', 'Mesa de Escritório 140cm',   750.00, 15);

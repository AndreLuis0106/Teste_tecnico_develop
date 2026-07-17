# Desafio Técnico Full-Stack — André L. S. Oliveira

## Visão Geral

Sistema de gestão de pedidos e financeiro multi-empresa, desenvolvido com **React + Node.js + MySQL**. O projeto é organizado como monorepo com dois subprojetos: `backend/` e `frontend/`. Toda operação é filtrada pelo `CODIGOPARASISTEMA` (código da empresa), enviado via header HTTP `X-Empresa-Id`.

---

## Stack Tecnológica

### Backend
| Camada | Tecnologia |
|---|---|
| Runtime | Node.js (v18+) |
| Framework | Express.js |
| Banco de dados | MySQL 8.x |
| Driver MySQL | `mysql2` |
| Autenticação | JWT (`jsonwebtoken`) |
| Validação | `express-validator` ou `joi` |
| Senhas | `bcrypt` |
| Variáveis de ambiente | `dotenv` |
| Linting | ESLint + Prettier |

### Frontend
| Camada | Tecnologia |
|---|---|
| Framework | React 18 + Vite |
| Roteamento | React Router v6 |
| Estado global | Context API + hooks customizados |
| HTTP | Axios |
| Estilo | CSS puro com variáveis CSS (design system vibrante) |
| Linting | ESLint |

---

## Arquitetura do Projeto

```
projeto-raiz/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuração do banco, JWT, etc.
│   │   ├── middlewares/     # Auth, validação, tratamento de erros
│   │   ├── modules/
│   │   │   ├── auth/        # Login e geração de token
│   │   │   ├── clientes/    # CRUD e consulta de clientes
│   │   │   ├── produtos/    # CRUD e consulta de produtos
│   │   │   ├── pedidos/     # Lógica de montagem de pedido (Tarefa 1)
│   │   │   └── financeiro/  # Geração de títulos e baixa (Tarefa 2)
│   │   ├── utils/           # Helpers, responses padrão
│   │   └── app.js           # Instância do Express
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── assets/          # Imagens, ícones
│   │   ├── components/      # Componentes reutilizáveis (Button, Input, Modal…)
│   │   ├── contexts/        # AuthContext, EmpresaContext
│   │   ├── hooks/           # useAuth, usePedido, useFinanceiro
│   │   ├── pages/           # LoginPage, PedidoPage, FinanceiroPage
│   │   ├── services/        # Módulos axios para cada endpoint
│   │   ├── styles/          # Variáveis CSS, reset, global
│   │   └── main.jsx
│   └── package.json
│
├── database/
│   └── schema.sql           # Script de criação das tabelas e dados de seed
│
└── README.md
```

---

## Banco de Dados — Tabelas

```sql
-- Tabela de usuários (para autenticação JWT)
usuario (USUARIOID PK, CODIGOPARASISTEMA, EMAIL, SENHA_HASH, NOME)

-- Tabelas do desafio
cliente     (CLIENTEID PK, CODIGOPARASISTEMA, NOME, BLOQUEADO)
produto     (PRODUTOID PK, CODIGOPARASISTEMA, DESCRICAO, PRECO, ESTOQUE)
pedido      (PEDIDOID PK, CODIGOPARASISTEMA, CODCLIENTE, DATA, STATUS, OBSERVACAO, CRIADOEM)
pedido_item (ITEMID PK, PEDIDOID, CODPRODUTO, QUANTIDADE, VALORUNITARIO, TOTAL)
titulo_receber (TITULOID PK, CODIGOPARASISTEMA, PEDIDOID, VALOR, STATUS, DATAGERACAO, DATAPAGAMENTO)
```

**Relacionamentos:**
- `pedido.CODCLIENTE` → `cliente.CLIENTEID`
- `pedido_item.PEDIDOID` → `pedido.PEDIDOID`
- `pedido_item.CODPRODUTO` → `produto.PRODUTOID`
- `titulo_receber.PEDIDOID` → `pedido.PEDIDOID`

---

## Autenticação e Multi-Empresa

- Login retorna um **JWT** contendo: `usuarioId`, `codigoParaSistema`, `nome`
- O frontend armazena o token no `localStorage` e o injeta via Axios interceptor no header `Authorization: Bearer <token>`
- O backend extrai o `CODIGOPARASISTEMA` diretamente do JWT (mais seguro que o header manual)
- Toda query ao banco inclui `WHERE CODIGOPARASISTEMA = ?` usando o valor do token

> **Nota:** Originalmente o `X-Empresa-Id` seria via header manual, mas com JWT o CODIGOPARASISTEMA fica embutido no token — mais seguro e mais profissional para uma vaga.

---

## Tarefa 1 — Montagem de Pedido em Etapas

### Endpoints Backend

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/pedidos` | Criar cabeçalho (rejeita cliente bloqueado) |
| `GET` | `/api/pedidos/:id` | Buscar pedido com itens (filtrado por empresa) |
| `POST` | `/api/pedidos/:id/itens` | Adicionar item (valida estoque, calcula total no backend) |
| `DELETE` | `/api/pedidos/:id/itens/:itemId` | Remover item (somente se pedido ABERTO) |
| `POST` | `/api/pedidos/:id/finalizar` | Finalizar pedido (mín. 1 item, baixa no estoque, idempotente) |

### Regras de Negócio Backend (críticas)
1. ❌ Rejeitar criação de pedido para cliente com `BLOQUEADO = 1`
2. 💰 `VALORUNITARIO` e `TOTAL` calculados **exclusivamente no backend** (ignorar valor enviado pelo front)
3. 📦 Validar `QUANTIDADE <= produto.ESTOQUE` antes de adicionar item
4. 🔒 Adicionar/remover item somente se pedido `STATUS = 'ABERTO'`
5. ✅ Finalizar: mínimo 1 item + dar baixa no estoque (`ESTOQUE - QUANTIDADE`)
6. 🚫 Finalizar é **idempotente e único**: se já `FINALIZADO`, rejeitar (previne duplo clique e chamadas simultâneas)
7. 🏢 Pedido de outra empresa: retornar `403 Forbidden`

### Comportamento Frontend
1. Botão "Adicionar item" → desabilitado até cabeçalho salvo
2. Botão "Finalizar" → desabilitado até ter ≥ 1 item
3. Pedido finalizado → campos somente-leitura, botões de ação somem, banner "FINALIZADO"
4. Estado sincronizado com backend ao recarregar a página

---

## Tarefa 2 — Geração do Financeiro e Baixa *(próxima fase)*

### Endpoints Backend

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/pedidos/:id/titulo` | Gerar título a receber (pedido FINALIZADO, sem duplicatas, seguro contra clique duplo) |
| `POST` | `/api/titulos/:id/pagar` | Marcar título como pago (somente ABERTO → PAGO, ação única) |

### Segurança Anti-Duplicata
- Verificar existência antes de inserir
- Usar transação MySQL ou `INSERT ... WHERE NOT EXISTS` para garantir atomicidade

---

## Design do Frontend

**Paleta vibrante:** tons de roxo/índigo (`#6366f1`) + laranja (`#f59e0b`) + verde (`#10b981`)  
**Estilo:** glassmorphism com gradientes, sombras suaves, animações de transição entre etapas  
**Tipografia:** Google Fonts — *Outfit* (títulos) + *Inter* (corpo)

**Páginas planejadas:**
1. `LoginPage` — formulário de login com animação, exibe nome da empresa após login
2. `PedidoPage` — fluxo em etapas visuais: Cabeçalho → Itens → Finalizar
3. `FinanceiroPage` — título gerado + botão de baixa *(Tarefa 2)*

---

## Configuração do Ambiente (MySQL)

Será criado um **guia passo a passo** para:
1. Download e instalação do MySQL 8.x no Windows
2. Configuração de usuário e banco de dados
3. Execução do `schema.sql` com seed de dados de teste
4. Configuração do `.env` no backend

---

## Plano de Execução — Tarefa 1

### Fase 1 — Infraestrutura
- [ ] Guia de instalação e configuração do MySQL no Windows
- [ ] Criar `database/schema.sql` com todas as tabelas + seed de dados
- [ ] Inicializar projeto backend (Express) com estrutura de pastas
- [ ] Inicializar projeto frontend (React + Vite)

### Fase 2 — Backend Tarefa 1
- [ ] Configuração do banco (`mysql2`, pool de conexões)
- [ ] Módulo de Auth (login, JWT, middleware de proteção de rotas)
- [ ] Módulo de Clientes (listagem para o select do pedido)
- [ ] Módulo de Produtos (listagem para o select de itens)
- [ ] Módulo de Pedidos (criar, buscar, adicionar item, remover item, finalizar)
- [ ] Tratamento de erros centralizado
- [ ] Middleware de filtro por empresa (extração do JWT)

### Fase 3 — Frontend Tarefa 1
- [ ] Design system (variáveis CSS, componentes base)
- [ ] Tela de Login com JWT
- [ ] Tela de Pedido em etapas (cabeçalho → itens → finalizar)
- [ ] Sincronização de estado com backend

---

## Verificação e Testes

- [ ] Testar criação de pedido com cliente ativo e bloqueado
- [ ] Testar adição de item com estoque insuficiente
- [ ] Testar finalização com 0 itens (deve rejeitar)
- [ ] Testar duplo clique em "Finalizar" (deve ser idempotente)
- [ ] Testar acesso cruzado entre empresas (deve retornar 403)
- [ ] Recarregar página e verificar se o estado é mantido

> [!IMPORTANT]
> Aguardando aprovação do usuário para iniciar a implementação.

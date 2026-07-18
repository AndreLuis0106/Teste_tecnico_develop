# Sistema de Gestão de Pedidos e Financeiro

Este é um projeto full-stack (Node.js + React) desenvolvido como teste técnico para a vaga de Desenvolvedor FullStack Júnior. O sistema permite criar e gerenciar pedidos de vendas, controle de estoque integrado, e geração/baixa de títulos financeiros a receber (tudo isolado num ambiente multi-empresas).

## Tecnologias Utilizadas

- **Frontend**: React (Vite), Tailwind CSS, Axios, Lucide React (Ícones), React Router.
- **Backend**: Node.js, Express, MySQL2 (com suporte a transações/locks), JWT (Autenticação), Joi (Validação), Bcrypt.
- **Banco de Dados**: MySQL (Arquitetura Multi-Empresa isolada por `CODIGOPARASISTEMA`).

## Funcionalidades Principais

1. **Gestão de Pedidos**: 
   - Criação de cabeçalho de pedido com validação de cliente bloqueado.
   - Inserção de itens ao pedido com validação de estoque em tempo real.
   - Baixa do estoque controlada por transações (`SELECT FOR UPDATE`), protegendo o sistema contra inconsistências decorrentes de concorrência simultânea (deadlocks).
2. **Financeiro (Contas a Receber)**:
   - Geração de título a receber integrado à finalização do pedido.
   - Histórico de Títulos e rotina de recebimento (Marcar como Pago).
3. **Segurança e Arquitetura**:
   - Isolamento de banco de dados por empresa via JWT Middleware.
   - Tratamento de exceções global e formatado.
   - Persistência e amarração de estado da URL no frontend (`/pedido/:id`).

## Estrutura do Projeto

O repositório está dividido em três pastas principais:
- `/database` - Contém o arquivo `schema.sql` para criação da base de dados, tabelas e inserção da carga inicial (Mock data).
- `/backend` - API RESTful construída em Node.js com Express.
- `/frontend` - Interface web consumindo a API.

---

## Como Executar o Projeto

### 1. Banco de Dados
1. Instale e inicie o MySQL em sua máquina local.
2. Crie o banco de dados e rode o script SQL que está na pasta `database`:
   ```sql
   CREATE DATABASE desafio_tecnico;
   USE desafio_tecnico;
   -- Execute o conteúdo de database/schema.sql
   ```

### 2. Backend
1. Entre na pasta `backend`:
   ```bash
   cd backend
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Copie o arquivo `.env.example` para `.env` e configure suas variáveis (ex: senha do MySQL, chaves JWT):
   ```bash
   cp .env.example .env
   ```
4. Inicie o servidor:
   ```bash
   npm run dev
   ```
   *O backend rodará por padrão na porta 3001.*

### 3. Frontend
1. Abra um novo terminal e entre na pasta `frontend`:
   ```bash
   cd frontend
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor Vite:
   ```bash
   npm run dev
   ```
   *O frontend rodará na porta 5173.*

### 4. Acesso ao Sistema
Acesse `http://localhost:5173` no seu navegador.
Para testar, utilize um dos usuários de teste configurados na carga inicial (presentes no `schema.sql`).
*Exemplo de acesso:*
- **Usuário:** `admin` (Empresa A)
- **Senha:** `123456`

---

## Observações do Desafio

Todos os itens obrigatórios do Checklist foram cumpridos, contemplando o fluxo feliz (Caminho principal) e fluxos de exceção, englobando também a resolução de possíveis bugs relacionados ao controle de transações (Race Conditions / Write Skew).

Desenvolvido por **André L. S. Oliveira**.

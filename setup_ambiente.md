# Guia de Configuração do Ambiente (Windows)

Para rodarmos o nosso projeto (tanto o frontend em React quanto o backend em Node.js com banco de dados MySQL), você precisará instalar duas ferramentas essenciais.

## 1. Instalando o Node.js

O Node.js é necessário para rodar o backend e para gerenciar os pacotes do frontend.

1. Acesse o site oficial: [https://nodejs.org/pt](https://nodejs.org/pt)
2. Baixe a versão **LTS** (Recomendada para a maioria dos usuários).
3. Execute o instalador baixado.
4. Siga os passos (Next > Next...). **Certifique-se de deixar marcada a opção "Add to PATH"** (ela vem marcada por padrão).
5. Após a instalação, reinicie o seu terminal ou editor de código (VS Code) para que ele reconheça o comando.
6. Teste abrindo um terminal novo e digitando: `node -v` e `npm -v`.

## 2. Instalando o MySQL

Precisamos de um servidor de banco de dados rodando na sua máquina.

1. Acesse a página de download do MySQL Installer: [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/)
2. Baixe o instalador do Windows.
3. Ao executar o instalador, caso ele pergunte o tipo de instalação (Setup Type), escolha **"Server only"** ou **"Developer Default"**.
4. Na tela de **Authentication Method**, escolha a opção recomendada (Use Strong Password Encryption).
5. Na tela de **Accounts and Roles**, defina uma senha para o usuário **root**.
   - *Dica:* Para este teste, coloque algo simples de lembrar como `root` ou `123456`, pois vamos precisar dessa senha depois.
6. Continue clicando em Next/Execute até finalizar a instalação.

## 3. Configurando o Banco de Dados do Projeto

Após o MySQL estar rodando:

1. Abra o **MySQL Workbench** (ou linha de comando).
2. Conecte-se usando o usuário `root` e a senha que você definiu.
3. Copie todo o conteúdo do arquivo `database/schema.sql` e execute no seu banco para criar as tabelas.
4. Me avise qual foi a senha definida para que eu possa colocar no `.env` do backend.

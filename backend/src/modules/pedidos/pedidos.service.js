// src/modules/pedidos/pedidos.service.js
// Regras de negócio do módulo de pedidos (Tarefa 1)

const db = require('../../config/database');
const pedidosRepository = require('./pedidos.repository');
const clientesRepository = require('../clientes/clientes.repository');
const produtosRepository = require('../produtos/produtos.repository');

/**
 * Cria o cabeçalho do pedido.
 * Regra: rejeita se o cliente estiver BLOQUEADO.
 */
const criarCabecalho = async ({ empresa, codCliente, data, observacao }) => {
  const cliente = await clientesRepository.findById(codCliente, empresa);

  if (!cliente) {
    const err = new Error('Cliente não encontrado.');
    err.statusCode = 404;
    throw err;
  }

  if (cliente.BLOQUEADO === 1) {
    const err = new Error(`O cliente "${cliente.NOME}" está bloqueado e não pode realizar pedidos.`);
    err.statusCode = 422;
    throw err;
  }

  const pedidoId = await pedidosRepository.create({ empresa, codCliente, data, observacao });
  return pedidosRepository.findById(pedidoId, empresa);
};

/**
 * Busca um pedido com seus itens.
 * Regra: garante isolamento por empresa.
 */
const buscarPedido = async (pedidoId, empresa) => {
  const pedido = await pedidosRepository.findById(pedidoId, empresa);
  if (!pedido) {
    const err = new Error('Pedido não encontrado.');
    err.statusCode = 404;
    throw err;
  }
  return pedido;
};

/**
 * Adiciona um item ao pedido.
 * Regras:
 * - Pedido deve estar ABERTO
 * - Produto deve pertencer à mesma empresa
 * - VALORUNITARIO vem do banco (não do frontend)
 * - TOTAL calculado no backend
 * - QUANTIDADE não pode superar ESTOQUE
 */
const adicionarItem = async ({ pedidoId, empresa, codProduto, quantidade }) => {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // Busca o pedido para validação de status com lock
    const pedido = await pedidosRepository.findByIdForUpdate(pedidoId, empresa, conn);

    if (!pedido) {
      const err = new Error('Pedido não encontrado.');
      err.statusCode = 404;
      throw err;
    }

    if (pedido.STATUS !== 'ABERTO') {
      const err = new Error('Não é possível adicionar itens: o pedido já foi finalizado.');
      err.statusCode = 422;
      throw err;
    }

    // Busca o produto (preço e estoque vêm do banco)
    const produto = await produtosRepository.findById(codProduto, empresa);

    if (!produto) {
      const err = new Error('Produto não encontrado.');
      err.statusCode = 404;
      throw err;
    }

    // Busca itens na transação para considerar quantidade real
    const itens = await pedidosRepository.findItensByPedidoId(pedidoId, conn);

    // Verifica estoque considerando o que já está no carrinho
    const quantidadeNoCarrinho = itens
      .filter(i => i.CODPRODUTO === codProduto)
      .reduce((sum, i) => sum + i.QUANTIDADE, 0);

    if (quantidade + quantidadeNoCarrinho > produto.ESTOQUE) {
      const err = new Error(
        `Estoque insuficiente. Disponível: ${produto.ESTOQUE} unidade(s). Já no carrinho: ${quantidadeNoCarrinho} unidade(s).`
      );
      err.statusCode = 422;
      throw err;
    }

    // Calcula os valores no backend — frontend não pode influenciar
    const valorUnitario = produto.PRECO;
    const total = Number((valorUnitario * quantidade).toFixed(2));

    const itemId = await pedidosRepository.addItem({
      pedidoId,
      codProduto,
      quantidade,
      valorUnitario,
      total,
    }, conn);

    await conn.commit();
    return pedidosRepository.findById(pedidoId, empresa); // retorna pedido atualizado
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Remove um item do pedido.
 * Regra: pedido deve estar ABERTO.
 */
const removerItem = async ({ pedidoId, itemId, empresa }) => {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const pedido = await pedidosRepository.findByIdForUpdate(pedidoId, empresa, conn);

    if (!pedido) {
      const err = new Error('Pedido não encontrado.');
      err.statusCode = 404;
      throw err;
    }

    if (pedido.STATUS !== 'ABERTO') {
      const err = new Error('Não é possível remover itens: o pedido já foi finalizado.');
      err.statusCode = 422;
      throw err;
    }

    const removido = await pedidosRepository.removeItem(itemId, pedidoId, conn);

    if (!removido) {
      const err = new Error('Item não encontrado neste pedido.');
      err.statusCode = 404;
      throw err;
    }

    await conn.commit();
    return pedidosRepository.findById(pedidoId, empresa);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Finaliza o pedido.
 * Regras (todas aplicadas dentro de uma TRANSAÇÃO):
 * - Pedido deve estar ABERTO (SELECT FOR UPDATE previne race condition)
 * - Deve ter ao menos 1 item
 * - Dá baixa no estoque de cada produto
 * - Muda STATUS para 'FINALIZADO'
 */
const finalizarPedido = async (pedidoId, empresa) => {
  // Obtém uma conexão dedicada do pool para a transação
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // SELECT FOR UPDATE: trava o registro para evitar duplo clique / chamadas simultâneas
    const pedido = await pedidosRepository.findByIdForUpdate(pedidoId, empresa, conn);

    if (!pedido) {
      const err = new Error('Pedido não encontrado.');
      err.statusCode = 404;
      throw err;
    }

    if (pedido.STATUS === 'FINALIZADO') {
      const err = new Error('Este pedido já foi finalizado.');
      err.statusCode = 422;
      throw err;
    }

    // Conta itens dentro da transação
    const totalItens = await pedidosRepository.countItens(pedidoId, conn);

    if (totalItens === 0) {
      const err = new Error('Não é possível finalizar: o pedido não possui itens.');
      err.statusCode = 422;
      throw err;
    }

    // Busca todos os itens (com lock) para dar baixa no estoque
    const itens = await pedidosRepository.findItensByPedidoId(pedidoId, conn);

    // Consolida itens por produto para evitar deadlocks e múltiplos locks na mesma linha
    const itensConsolidados = {};
    for (const item of itens) {
      if (!itensConsolidados[item.CODPRODUTO]) {
        itensConsolidados[item.CODPRODUTO] = 0;
      }
      itensConsolidados[item.CODPRODUTO] += item.QUANTIDADE;
    }

    // Ordena os códigos dos produtos para garantir que múltiplas transações concorrentes
    // travem as linhas do estoque sempre na mesma ordem, evitando Deadlocks
    const codigosOrdenados = Object.keys(itensConsolidados).sort((a, b) => Number(a) - Number(b));

    // Dá baixa no estoque de cada produto com revalidação
    for (const codProduto of codigosOrdenados) {
      const quantidadeTotal = itensConsolidados[codProduto];
      const produtoReal = await produtosRepository.findByIdForUpdate(codProduto, empresa, conn);
      
      if (!produtoReal) {
        const err = new Error(`O produto de código ${codProduto} não foi encontrado.`);
        err.statusCode = 404;
        throw err;
      }

      if (produtoReal.ESTOQUE < quantidadeTotal) {
        const err = new Error(
          `Falha ao finalizar: O estoque do produto "${produtoReal.DESCRICAO}" esgotou! Disponível agora: ${produtoReal.ESTOQUE}, Solicitado: ${quantidadeTotal}.`
        );
        err.statusCode = 422;
        throw err;
      }

      await produtosRepository.decrementarEstoque(codProduto, quantidadeTotal, conn);
    }

    // Atualiza o status do pedido
    await pedidosRepository.updateStatus(pedidoId, 'FINALIZADO', conn);

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release(); // devolve a conexão ao pool sempre
  }

  return pedidosRepository.findById(pedidoId, empresa);
};

/**
 * Lista todos os pedidos de uma empresa.
 */
const listarPedidos = async (empresa) => {
  return pedidosRepository.findAll(empresa);
};

module.exports = {
  criarCabecalho,
  buscarPedido,
  adicionarItem,
  removerItem,
  finalizarPedido,
  listarPedidos,
};

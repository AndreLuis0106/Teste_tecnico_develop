import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Save, Plus, Trash2, CheckCircle, Package } from 'lucide-react';

export function PedidoPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Cabeçalho, 2: Itens
  const [pedido, setPedido] = useState(null);
  
  // States Cabeçalho
  const [clientes, setClientes] = useState([]);
  const [codCliente, setCodCliente] = useState('');
  const [dataPedido, setDataPedido] = useState(new Date().toISOString().split('T')[0]);
  const [observacao, setObservacao] = useState('');
  const [loadingCabecalho, setLoadingCabecalho] = useState(false);
  const [errorCabecalho, setErrorCabecalho] = useState('');

  // States Itens
  const [produtos, setProdutos] = useState([]);
  const [codProduto, setCodProduto] = useState('');
  const [quantidade, setQuantidade] = useState(1);
  const [loadingItem, setLoadingItem] = useState(false);
  const [errorItem, setErrorItem] = useState('');

  // States Finalização
  const [loadingFinalizar, setLoadingFinalizar] = useState(false);

  // Carregar dados iniciais
  useEffect(() => {
    async function fetchClientes() {
      try {
        const response = await api.get('/clientes');
        setClientes(response.data.data);
      } catch (err) {
        console.error('Erro ao carregar clientes:', err);
      }
    }
    fetchClientes();
  }, []);

  useEffect(() => {
    if (step >= 2) {
      async function fetchProdutos() {
        try {
          const response = await api.get('/produtos');
          setProdutos(response.data.data);
        } catch (err) {
          console.error('Erro ao carregar produtos:', err);
        }
      }
      fetchProdutos();
    }
  }, [step]);

  // Ações Cabeçalho
  const handleSaveCabecalho = async (e) => {
    e.preventDefault();
    setErrorCabecalho('');
    setLoadingCabecalho(true);

    try {
      const response = await api.post('/pedidos', {
        codCliente: Number(codCliente),
        data: dataPedido,
        observacao,
      });
      setPedido(response.data.data);
      setStep(2);
    } catch (err) {
      setErrorCabecalho(err.response?.data?.message || 'Erro ao criar pedido.');
    } finally {
      setLoadingCabecalho(false);
    }
  };

  // Ações Itens
  const handleAddItem = async (e) => {
    e.preventDefault();
    setErrorItem('');
    setLoadingItem(true);

    try {
      await api.post(`/pedidos/${pedido.PEDIDOID}/itens`, {
        codProduto: Number(codProduto),
        quantidade: Number(quantidade),
      });
      
      // Atualizar o pedido para trazer os novos itens e o novo total
      const response = await api.get(`/pedidos/${pedido.PEDIDOID}`);
      setPedido(response.data.data);
      
      // Limpar campos
      setCodProduto('');
      setQuantidade(1);
    } catch (err) {
      setErrorItem(err.response?.data?.message || 'Erro ao adicionar item.');
    } finally {
      setLoadingItem(false);
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (!window.confirm('Deseja realmente remover este item?')) return;
    
    try {
      await api.delete(`/pedidos/${pedido.PEDIDOID}/itens/${itemId}`);
      const response = await api.get(`/pedidos/${pedido.PEDIDOID}`);
      setPedido(response.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao remover item.');
    }
  };

  const handleFinalizar = async () => {
    if (!pedido.itens || pedido.itens.length === 0) {
      alert('O pedido deve ter pelo menos 1 item para ser finalizado.');
      return;
    }

    if (!window.confirm('Tem certeza que deseja finalizar o pedido? O estoque será abatido.')) return;

    setLoadingFinalizar(true);
    try {
      await api.post(`/pedidos/${pedido.PEDIDOID}/finalizar`);
      const response = await api.get(`/pedidos/${pedido.PEDIDOID}`);
      setPedido(response.data.data);
      alert('Pedido finalizado com sucesso!');
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao finalizar pedido.');
    } finally {
      setLoadingFinalizar(false);
    }
  };

  const isFinalizado = pedido?.STATUS === 'FINALIZADO';
  const totalGeral = pedido?.itens?.reduce((acc, item) => acc + Number(item.TOTAL), 0) || 0;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center text-indigo-600 hover:text-indigo-800 font-medium mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Home
        </button>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-8 py-6 text-white flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold flex items-center">
                <Package className="mr-3 w-6 h-6" />
                {pedido ? `Pedido #${pedido.PEDIDOID}` : 'Novo Pedido'}
              </h1>
              {pedido && (
                <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wider ${isFinalizado ? 'bg-emerald-500 text-white' : 'bg-white/20 text-white'}`}>
                  {pedido.STATUS}
                </span>
              )}
            </div>
          </div>

          <div className="p-8">
            {/* ETAPA 1: Cabeçalho */}
            <div className={`transition-opacity duration-300 ${step !== 1 && !pedido ? 'opacity-50 pointer-events-none hidden' : 'block'}`}>
              <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">1. Dados do Cabeçalho</h2>
              
              {errorCabecalho && <div className="text-red-500 text-sm mb-4">{errorCabecalho}</div>}

              <form onSubmit={handleSaveCabecalho} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Cliente</label>
                  <select 
                    value={codCliente} 
                    onChange={(e) => setCodCliente(e.target.value)}
                    required
                    disabled={!!pedido}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="">Selecione um cliente...</option>
                    {clientes.map(c => (
                      <option key={c.CLIENTEID} value={c.CLIENTEID}>
                        {c.NOME} {c.BLOQUEADO === 1 ? '(Bloqueado)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Data do Pedido</label>
                  <input 
                    type="date"
                    value={dataPedido}
                    onChange={(e) => setDataPedido(e.target.value)}
                    required
                    disabled={!!pedido}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Observação (Opcional)</label>
                  <textarea 
                    value={observacao}
                    onChange={(e) => setObservacao(e.target.value)}
                    disabled={!!pedido}
                    rows={2}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>

                {!pedido && (
                  <div className="md:col-span-2 flex justify-end">
                    <button 
                      type="submit"
                      disabled={loadingCabecalho}
                      className="flex items-center px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      {loadingCabecalho ? 'Salvando...' : <><Save className="w-4 h-4 mr-2" /> Salvar Cabeçalho</>}
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* ETAPA 2: Itens */}
            {step >= 2 && pedido && (
              <div className="mt-10 animate-fade-in">
                <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">2. Itens do Pedido</h2>
                
                {/* Formulário de Adicionar Item (Oculto se finalizado) */}
                {!isFinalizado && (
                  <form onSubmit={handleAddItem} className="bg-indigo-50 p-6 rounded-xl mb-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end border border-indigo-100">
                    <div className="md:col-span-6">
                      <label className="block text-sm font-medium text-indigo-900 mb-2">Produto</label>
                      <select 
                        value={codProduto} 
                        onChange={(e) => setCodProduto(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Selecione um produto...</option>
                        {produtos.map(p => (
                          <option key={p.PRODUTOID} value={p.PRODUTOID}>
                            {p.DESCRICAO} - R$ {Number(p.PRECO).toFixed(2)} (Estoque: {p.ESTOQUE})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-sm font-medium text-indigo-900 mb-2">Quantidade</label>
                      <input 
                        type="number"
                        min="1"
                        value={quantidade}
                        onChange={(e) => setQuantidade(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <button 
                        type="submit"
                        disabled={loadingItem}
                        className="w-full flex justify-center items-center px-4 py-2 bg-white border border-indigo-600 text-indigo-600 font-medium rounded-lg hover:bg-indigo-50 transition-colors"
                      >
                        {loadingItem ? 'Adicionando...' : <><Plus className="w-4 h-4 mr-2" /> Adicionar</>}
                      </button>
                    </div>
                    {errorItem && <div className="md:col-span-12 text-red-500 text-sm mt-2">{errorItem}</div>}
                  </form>
                )}

                {/* Tabela de Itens */}
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 text-sm">
                        <th className="py-3 px-4 border-b">Descrição</th>
                        <th className="py-3 px-4 border-b text-center">Qtd</th>
                        <th className="py-3 px-4 border-b text-right">Valor Un.</th>
                        <th className="py-3 px-4 border-b text-right">Total</th>
                        {!isFinalizado && <th className="py-3 px-4 border-b text-center">Ações</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {pedido.itens?.length === 0 ? (
                        <tr>
                          <td colSpan={isFinalizado ? 4 : 5} className="py-8 text-center text-slate-500 italic">
                            Nenhum item adicionado ainda.
                          </td>
                        </tr>
                      ) : (
                        pedido.itens?.map(item => (
                          <tr key={item.ITEMID} className="hover:bg-slate-50">
                            <td className="py-3 px-4 border-b text-slate-800">{item.DESCRICAO}</td>
                            <td className="py-3 px-4 border-b text-center text-slate-800">{item.QUANTIDADE}</td>
                            <td className="py-3 px-4 border-b text-right text-slate-800">
                              R$ {Number(item.VALORUNITARIO).toFixed(2)}
                            </td>
                            <td className="py-3 px-4 border-b text-right font-medium text-slate-800">
                              R$ {Number(item.TOTAL).toFixed(2)}
                            </td>
                            {!isFinalizado && (
                              <td className="py-3 px-4 border-b text-center">
                                <button 
                                  onClick={() => handleRemoveItem(item.ITEMID)}
                                  className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                                  title="Remover item"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50">
                        <td colSpan="3" className="py-4 px-4 text-right font-bold text-slate-700">Total do Pedido:</td>
                        <td className="py-4 px-4 text-right font-bold text-indigo-600 text-lg">
                          R$ {totalGeral.toFixed(2)}
                        </td>
                        {!isFinalizado && <td></td>}
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Botão Finalizar */}
                {!isFinalizado && (
                  <div className="mt-8 flex justify-end">
                    <button 
                      onClick={handleFinalizar}
                      disabled={loadingFinalizar || pedido.itens?.length === 0}
                      className="flex items-center px-8 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 focus:ring-4 focus:ring-emerald-200 transition-all shadow-lg shadow-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loadingFinalizar ? 'Finalizando...' : <><CheckCircle className="w-5 h-5 mr-2" /> Finalizar Pedido</>}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

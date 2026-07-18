import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Save, Plus, Trash2, CheckCircle, Package, RefreshCw, FileText, DollarSign, Check } from 'lucide-react';
import { Modal } from '../components/Modal';

export function PedidoPage() {
  const navigate = useNavigate();
  const { id } = useParams();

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

  // States Financeiro
  const [titulo, setTitulo] = useState(null);
  const [loadingTitulo, setLoadingTitulo] = useState(false);
  const [loadingPagar, setLoadingPagar] = useState(false);

  // Modal State
  const [modal, setModal] = useState({ isOpen: false });

  const closeModal = () => setModal({ isOpen: false });

  const showAlert = (title, message, type = 'info') => {
    setModal({
      isOpen: true,
      title,
      message,
      type,
      confirmText: 'OK',
      onConfirm: closeModal,
    });
  };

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

  // Carregar pedido se houver id na URL
  useEffect(() => {
    if (id) {
      async function fetchPedido() {
        try {
          const response = await api.get(`/pedidos/${id}`);
          const p = response.data.data;
          setPedido(p);
          setCodCliente(p.CODCLIENTE);
          setDataPedido(p.DATA.split('T')[0]);
          setObservacao(p.OBSERVACAO || '');
          setStep(2);
        } catch (err) {
          console.error('Erro ao carregar pedido:', err);
          showAlert('Erro', 'Não foi possível carregar o pedido.', 'danger');
        }
      }
      fetchPedido();
    } else {
      // Reseta a tela se o usuário clicar em "Novo Pedido" pelo menu superior e o id sumir
      setStep(1);
      setPedido(null);
      setCodCliente('');
      setObservacao('');
      setDataPedido(new Date().toISOString().split('T')[0]);
      setTitulo(null);
    }
  }, [id]);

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

  // Carregar título financeiro quando o pedido for finalizado
  useEffect(() => {
    if (pedido?.STATUS === 'FINALIZADO') {
      async function fetchTitulo() {
        try {
          const response = await api.get(`/financeiro/pedidos/${pedido.PEDIDOID}/titulo`);
          setTitulo(response.data.data);
        } catch (err) {
          console.error('Erro ao buscar título:', err);
        }
      }
      fetchTitulo();
    } else {
      setTitulo(null);
    }
  }, [pedido?.STATUS, pedido?.PEDIDOID]);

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
      // Atualizar a URL sem adicionar no histórico de navegação
      navigate(`/pedido/${response.data.data.PEDIDOID}`, { replace: true });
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

  const handleRemoveItem = (itemId) => {
    setModal({
      isOpen: true,
      title: 'Confirmar Exclusão',
      message: 'Deseja realmente remover este item?',
      type: 'danger',
      confirmText: 'Remover',
      cancelText: 'Cancelar',
      onCancel: closeModal,
      onConfirm: async () => {
        closeModal();
        try {
          await api.delete(`/pedidos/${pedido.PEDIDOID}/itens/${itemId}`);
          const response = await api.get(`/pedidos/${pedido.PEDIDOID}`);
          setPedido(response.data.data);
        } catch (err) {
          showAlert('Erro', err.response?.data?.message || 'Erro ao remover item.', 'danger');
        }
      }
    });
  };

  const handleFinalizar = () => {
    if (!pedido.itens || pedido.itens.length === 0) {
      showAlert('Atenção', 'O pedido deve ter pelo menos 1 item para ser finalizado.', 'danger');
      return;
    }

    setModal({
      isOpen: true,
      title: 'Finalizar Pedido',
      message: 'Tem certeza que deseja finalizar o pedido? O estoque será abatido.',
      type: 'info',
      confirmText: 'Sim, Finalizar',
      cancelText: 'Voltar',
      onCancel: closeModal,
      onConfirm: async () => {
        closeModal();
        setLoadingFinalizar(true);
        try {
          await api.post(`/pedidos/${pedido.PEDIDOID}/finalizar`);
          const response = await api.get(`/pedidos/${pedido.PEDIDOID}`);
          setPedido(response.data.data);
          showAlert('Sucesso', 'Pedido finalizado com sucesso!', 'info');
        } catch (err) {
          showAlert('Erro', err.response?.data?.message || 'Erro ao finalizar pedido.', 'danger');
        } finally {
          setLoadingFinalizar(false);
        }
      }
    });
  };

  const handleNovoPedido = () => {
    navigate('/pedido');
    setStep(1);
    setPedido(null);
    setCodCliente('');
    setObservacao('');
    setDataPedido(new Date().toISOString().split('T')[0]);
    setTitulo(null);
  };

  // Ações Financeiras
  const handleGerarTitulo = async () => {
    setLoadingTitulo(true);
    try {
      const response = await api.post(`/financeiro/pedidos/${pedido.PEDIDOID}/titulo`);
      setTitulo(response.data.data);
      showAlert('Sucesso', 'Título gerado com sucesso!', 'info');
    } catch (err) {
      showAlert('Erro', err.response?.data?.message || 'Erro ao gerar título.', 'danger');
    } finally {
      setLoadingTitulo(false);
    }
  };

  const handleMarcarComoPago = () => {
    setModal({
      isOpen: true,
      title: 'Marcar como Pago',
      message: 'Tem certeza que deseja baixar este título?',
      type: 'info',
      confirmText: 'Sim, Pagar',
      cancelText: 'Cancelar',
      onCancel: closeModal,
      onConfirm: async () => {
        closeModal();
        setLoadingPagar(true);
        try {
          const response = await api.post(`/financeiro/titulos/${titulo.TITULOID}/pagar`);
          setTitulo(response.data.data);
          showAlert('Sucesso', 'Título marcado como pago!', 'info');
        } catch (err) {
          showAlert('Erro', err.response?.data?.message || 'Erro ao realizar pagamento.', 'danger');
        } finally {
          setLoadingPagar(false);
        }
      }
    });
  };

  const isFinalizado = pedido?.STATUS === 'FINALIZADO';
  const totalGeral = pedido?.itens?.reduce((acc, item) => acc + Number(item.TOTAL), 0) || 0;

  return (
    <>
      <Modal {...modal} />
      <div className="max-w-5xl mx-auto">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center text-indigo-600 hover:text-indigo-800 font-medium mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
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
            
            {isFinalizado && (
              <button 
                onClick={handleNovoPedido}
                className="flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-medium rounded-lg transition-colors backdrop-blur-sm"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Novo Pedido
              </button>
            )}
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
                    max={new Date().toISOString().split('T')[0]}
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
                            <td className="py-3 px-4 border-b text-slate-800">{item.PRODUTO_DESCRICAO}</td>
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

            {/* ETAPA 3: Financeiro */}
            {isFinalizado && (
              <div className="mt-10 animate-fade-in">
                <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">3. Financeiro</h2>
                
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-inner">
                  {!titulo ? (
                    <div className="flex flex-col items-center justify-center py-6">
                      <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4">
                        <FileText className="w-8 h-8" />
                      </div>
                      <h3 className="text-lg font-medium text-slate-800 mb-2">Nenhum título gerado</h3>
                      <p className="text-slate-500 mb-6 text-center max-w-md">Para receber o pagamento deste pedido, é necessário primeiro gerar o título financeiro.</p>
                      <button 
                        onClick={handleGerarTitulo}
                        disabled={loadingTitulo}
                        className="flex items-center px-6 py-2 bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 transition-colors shadow-sm"
                      >
                        {loadingTitulo ? 'Gerando...' : <><FileText className="w-4 h-4 mr-2" /> Gerar Título a Receber</>}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-sm ${titulo.STATUS === 'PAGO' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
                          {titulo.STATUS === 'PAGO' ? <Check className="w-7 h-7" /> : <DollarSign className="w-7 h-7" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-500">Título #{titulo.TITULOID}</p>
                          <p className="text-2xl font-bold text-slate-800">R$ {Number(titulo.VALOR).toFixed(2)}</p>
                          {titulo.STATUS === 'PAGO' && titulo.DATAPAGAMENTO && (
                            <p className="text-xs font-medium text-emerald-600 mt-1">
                              Pago em: {new Date(titulo.DATAPAGAMENTO).toLocaleDateString('pt-BR')}
                            </p>
                          )}
                        </div>
                        <div className="ml-2">
                          <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wider ${titulo.STATUS === 'PAGO' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                            {titulo.STATUS}
                          </span>
                        </div>
                      </div>
                      
                      {titulo.STATUS === 'ABERTO' && (
                        <button 
                          onClick={handleMarcarComoPago}
                          disabled={loadingPagar}
                          className="flex items-center px-8 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 focus:ring-4 focus:ring-emerald-200 transition-all shadow-lg shadow-emerald-500/30 disabled:opacity-50"
                        >
                          {loadingPagar ? 'Processando...' : <><DollarSign className="w-5 h-5 mr-2" /> Marcar como Pago</>}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

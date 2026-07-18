import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, History, Package } from 'lucide-react';
import { Modal } from '../components/Modal';

export function HistoricoPedidosPage() {
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPedido, setSelectedPedido] = useState(null);

  const handleRowClick = async (pedidoId) => {
    try {
      const response = await api.get(`/pedidos/${pedidoId}`);
      setSelectedPedido(response.data.data);
    } catch (err) {
      console.error('Erro ao buscar detalhes do pedido:', err);
      alert('Erro ao buscar detalhes do pedido.');
    }
  };

  useEffect(() => {
    async function fetchPedidos() {
      try {
        const response = await api.get('/pedidos');
        setPedidos(response.data.data);
      } catch (err) {
        console.error('Erro ao buscar histórico:', err);
        setError('Não foi possível carregar o histórico de pedidos.');
      } finally {
        setLoading(false);
      }
    }
    fetchPedidos();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    // Adiciona o timezone offset para garantir que a data não mude de dia
    const offsetDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
    return offsetDate.toLocaleDateString('pt-BR');
  };

  return (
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
          <h1 className="text-2xl font-bold flex items-center">
            <History className="mr-3 w-6 h-6" />
            Histórico de Pedidos
          </h1>
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
          ) : error ? (
            <div className="text-center text-red-500 py-8">
              <p>{error}</p>
            </div>
          ) : pedidos.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-slate-700">Nenhum pedido encontrado</h3>
              <p className="text-slate-500">Você ainda não realizou nenhum pedido.</p>
              <button 
                onClick={() => navigate('/pedido')}
                className="mt-6 px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors inline-block"
              >
                Fazer o primeiro pedido
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-sm">
                    <th className="py-3 px-4 border-b">Pedido #</th>
                    <th className="py-3 px-4 border-b">Cliente</th>
                    <th className="py-3 px-4 border-b text-center">Data</th>
                    <th className="py-3 px-4 border-b text-right">Valor Total</th>
                    <th className="py-3 px-4 border-b text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map(pedido => (
                    <tr 
                      key={pedido.PEDIDOID} 
                      onClick={() => handleRowClick(pedido.PEDIDOID)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 border-b font-medium text-indigo-600">#{pedido.PEDIDOID}</td>
                      <td className="py-3 px-4 border-b text-slate-800">{pedido.CLIENTE_NOME}</td>
                      <td className="py-3 px-4 border-b text-center text-slate-600">{formatDate(pedido.DATA)}</td>
                      <td className="py-3 px-4 border-b text-right font-medium text-slate-800">
                        R$ {Number(pedido.VALOR_TOTAL).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 border-b text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wider ${
                          pedido.STATUS === 'FINALIZADO' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {pedido.STATUS}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={!!selectedPedido}
        title={`Detalhes do Pedido #${selectedPedido?.PEDIDOID}`}
        onConfirm={() => setSelectedPedido(null)}
        confirmText="Fechar"
        type="info"
      >
        {selectedPedido && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p><strong>Cliente:</strong> {selectedPedido.CLIENTE_NOME}</p>
              {selectedPedido.STATUS === 'ABERTO' && (
                <button
                  onClick={() => navigate(`/pedido/${selectedPedido.PEDIDOID}`)}
                  className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                >
                  Retomar Pedido
                </button>
              )}
            </div>
            <p><strong>Data:</strong> {formatDate(selectedPedido.DATA)}</p>
            <p><strong>Status:</strong> {selectedPedido.STATUS}</p>
            <p><strong>Observação:</strong> {selectedPedido.OBSERVACAO || '-'}</p>
            <div className="border-t border-slate-200 pt-3 mt-3">
              <h4 className="font-bold text-slate-700 mb-2">Itens do Pedido:</h4>
              {selectedPedido.itens && selectedPedido.itens.length > 0 ? (
                <div className="space-y-2">
                  {selectedPedido.itens.map(item => (
                    <div key={item.ITEMID} className="flex justify-between items-center bg-slate-50 p-2 rounded border border-slate-100 text-sm">
                      <span className="text-slate-700">{item.QUANTIDADE}x {item.PRODUTO_DESCRICAO || 'Produto'}</span>
                      <span className="font-medium text-slate-800">R$ {Number(item.TOTAL).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 italic">Nenhum item encontrado.</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

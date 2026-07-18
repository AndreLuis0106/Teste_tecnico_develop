import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, DollarSign, FileText } from 'lucide-react';
import { Modal } from '../components/Modal';

export function HistoricoTitulosPage() {
  const navigate = useNavigate();
  const [titulos, setTitulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTitulo, setSelectedTitulo] = useState(null);

  useEffect(() => {
    async function fetchTitulos() {
      try {
        const response = await api.get('/financeiro/titulos');
        setTitulos(response.data.data);
      } catch (err) {
        console.error('Erro ao buscar histórico de títulos:', err);
        setError('Não foi possível carregar o histórico de títulos.');
      } finally {
        setLoading(false);
      }
    }
    fetchTitulos();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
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
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-8 py-6 text-white">
          <h1 className="text-3xl font-bold flex items-center">
            <DollarSign className="w-8 h-8 mr-3" />
            Histórico de Títulos a Receber
          </h1>
          <p className="mt-2 text-emerald-50">Acompanhe todos os títulos gerados e pagos pela sua empresa.</p>
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
          ) : error ? (
            <div className="text-center text-red-500 py-8">
              <p>{error}</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-sm">
                    <th className="py-3 px-4 border-b">Título #</th>
                    <th className="py-3 px-4 border-b">Pedido #</th>
                    <th className="py-3 px-4 border-b">Cliente</th>
                    <th className="py-3 px-4 border-b text-right">Valor</th>
                    <th className="py-3 px-4 border-b text-center">Status</th>
                    <th className="py-3 px-4 border-b text-center">Data de Geração</th>
                    <th className="py-3 px-4 border-b text-center">Data de Pagamento</th>
                  </tr>
                </thead>
                <tbody>
                  {titulos.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-500 italic">
                        Nenhum título encontrado.
                      </td>
                    </tr>
                  ) : (
                    titulos.map(titulo => (
                      <tr 
                        key={titulo.TITULOID} 
                        onClick={() => setSelectedTitulo(titulo)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 border-b font-medium text-indigo-600">#{titulo.TITULOID}</td>
                        <td className="py-3 px-4 border-b text-slate-600">#{titulo.PEDIDOID}</td>
                        <td className="py-3 px-4 border-b text-slate-800">{titulo.CLIENTE_NOME}</td>
                        <td className="py-3 px-4 border-b text-right font-medium text-slate-800">
                          R$ {Number(titulo.VALOR).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 border-b text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${titulo.STATUS === 'PAGO' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {titulo.STATUS}
                          </span>
                        </td>
                        <td className="py-3 px-4 border-b text-center text-slate-600">
                          {formatDate(titulo.DATAGERACAO)}
                        </td>
                        <td className="py-3 px-4 border-b text-center text-slate-600">
                          {titulo.DATAPAGAMENTO ? formatDate(titulo.DATAPAGAMENTO) : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={!!selectedTitulo}
        title={`Detalhes do Título #${selectedTitulo?.TITULOID}`}
        onConfirm={() => setSelectedTitulo(null)}
        confirmText="Fechar"
        type="info"
      >
        {selectedTitulo && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p><strong>Pedido Relacionado:</strong> #{selectedTitulo.PEDIDOID}</p>
              {selectedTitulo.STATUS === 'ABERTO' && (
                <button
                  onClick={() => navigate(`/pedido/${selectedTitulo.PEDIDOID}`)}
                  className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors text-sm"
                >
                  Acessar Pedido para Pagar
                </button>
              )}
            </div>
            <p><strong>Cliente:</strong> {selectedTitulo.CLIENTE_NOME}</p>
            <p><strong>Valor:</strong> R$ {Number(selectedTitulo.VALOR).toFixed(2)}</p>
            <p><strong>Status:</strong> {selectedTitulo.STATUS}</p>
            <p><strong>Gerado em:</strong> {formatDate(selectedTitulo.DATAGERACAO)}</p>
            <p><strong>Pago em:</strong> {selectedTitulo.DATAPAGAMENTO ? formatDate(selectedTitulo.DATAPAGAMENTO) : '-'}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

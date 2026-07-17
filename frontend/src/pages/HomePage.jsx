import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Plus, Package } from 'lucide-react';

export function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <header className="flex justify-between items-center mb-8 border-b border-slate-100 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Painel Principal</h1>
            <p className="text-slate-500">Empresa: {user?.codigoParaSistema} - {user?.nome}</p>
          </div>
          <button 
            onClick={logout}
            className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Sair
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div 
            onClick={() => navigate('/pedido')}
            className="group cursor-pointer p-6 rounded-2xl border-2 border-dashed border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all flex flex-col items-center justify-center min-h-[200px]"
          >
            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-indigo-900 mb-1">Novo Pedido</h3>
            <p className="text-indigo-600/70 text-sm text-center">Inicie um novo pedido de venda para um cliente.</p>
          </div>
          
          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col items-center justify-center min-h-[200px] opacity-50">
            <div className="w-16 h-16 bg-slate-200 text-slate-400 rounded-full flex items-center justify-center mb-4">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-600 mb-1">Financeiro</h3>
            <p className="text-slate-500 text-sm text-center">Em breve (Tarefa 2)</p>
          </div>
        </div>
      </div>
    </div>
  );
}

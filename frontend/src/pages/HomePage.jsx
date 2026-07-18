import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, History, DollarSign } from 'lucide-react';

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div 
          onClick={() => navigate('/pedido')}
          className="group cursor-pointer p-6 rounded-2xl border-2 border-dashed border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all flex flex-col items-center justify-center min-h-[200px] bg-white shadow-sm hover:shadow-md"
        >
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Plus className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-indigo-900 mb-1">Novo Pedido</h3>
          <p className="text-indigo-600/70 text-sm text-center">Inicie um novo pedido de venda para um cliente.</p>
        </div>
        
        <div 
          onClick={() => navigate('/historico')}
          className="group cursor-pointer p-6 rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50 transition-all flex flex-col items-center justify-center min-h-[200px] shadow-sm hover:shadow-md"
        >
          <div className="w-16 h-16 bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600 rounded-full flex items-center justify-center mb-4 transition-colors">
            <History className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-700 group-hover:text-indigo-900 mb-1 transition-colors">Pedidos</h3>
          <p className="text-slate-500 text-sm text-center group-hover:text-indigo-600/70 transition-colors">Veja todos os pedidos realizados.</p>
        </div>

        <div 
          onClick={() => navigate('/historico-titulos')}
          className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 cursor-pointer hover:shadow-md hover:border-emerald-300 transition-all group flex flex-col items-center justify-center min-h-[200px]"
        >
          <div className="w-16 h-16 bg-slate-100 text-slate-500 group-hover:bg-emerald-100 group-hover:text-emerald-600 rounded-full flex items-center justify-center mb-4 transition-colors">
            <DollarSign className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-700 group-hover:text-emerald-900 mb-1 transition-colors">Títulos</h3>
          <p className="text-slate-500 text-sm text-center group-hover:text-emerald-600/70 transition-colors">Acompanhe todos os títulos recebidos ou a receber.</p>
        </div>
      </div>
    </div>
  );
}

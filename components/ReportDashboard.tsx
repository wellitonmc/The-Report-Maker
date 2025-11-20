import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ReportData } from '../types';
import { FileText, Table as TableIcon, Share2, CheckCircle, Activity } from 'lucide-react';
import { MindMapD3 } from './MindMapD3';

interface ReportDashboardProps {
  data: ReportData;
  onReset: () => void;
}

export const ReportDashboard: React.FC<ReportDashboardProps> = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState<'executive' | 'table' | 'mindmap'>('executive');

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden min-h-[800px] flex flex-col">
      {/* Header */}
      <div className="bg-slate-900 text-white p-8 flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2 text-blue-400 mb-2">
            <Activity size={18} />
            <span className="text-xs font-bold tracking-wider uppercase">Relatório Gerado por IA</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">{data.title}</h1>
          <p className="text-slate-400 max-w-2xl">{data.transcriptionSummary}</p>
        </div>
        <button 
          onClick={onReset}
          className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm transition-colors border border-slate-700"
        >
          Novo Relatório
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 px-8 flex gap-8">
        <button
          onClick={() => setActiveTab('executive')}
          className={`py-4 flex items-center gap-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'executive' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText size={18} />
          Resumo Executivo
        </button>
        <button
          onClick={() => setActiveTab('table')}
          className={`py-4 flex items-center gap-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'table' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TableIcon size={18} />
          Tabela Analítica
        </button>
        <button
          onClick={() => setActiveTab('mindmap')}
          className={`py-4 flex items-center gap-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'mindmap' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Share2 size={18} />
          Mapa Mental
        </button>
      </div>

      {/* Content Area */}
      <div className="p-8 flex-1 bg-slate-50 overflow-y-auto">
        {activeTab === 'executive' && (
          <div className="max-w-4xl mx-auto bg-white p-10 rounded-xl shadow-sm border border-slate-100 animate-fade-in">
            <article className="prose prose-slate prose-lg max-w-none prose-headings:font-bold prose-headings:text-slate-800 prose-p:text-slate-600 prose-strong:text-slate-900 prose-li:text-slate-600">
              <ReactMarkdown>{data.executiveSummary}</ReactMarkdown>
            </article>
          </div>
        )}

        {activeTab === 'table' && (
          <div className="max-w-5xl mx-auto animate-fade-in">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200">
                    <th className="p-4 text-sm font-bold text-slate-700 w-1/4">Tópico</th>
                    <th className="p-4 text-sm font-bold text-slate-700 w-2/4">Detalhes Observados</th>
                    <th className="p-4 text-sm font-bold text-slate-700 w-1/4">Impacto / Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.keyPoints.map((point, index) => (
                    <tr key={index} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 align-top font-medium text-slate-900">{point.topic}</td>
                      <td className="p-4 align-top text-slate-600">{point.details}</td>
                      <td className="p-4 align-top">
                         <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <CheckCircle size={12} />
                          {point.impact}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'mindmap' && (
          <div className="h-full animate-fade-in">
             <div className="mb-4 text-center">
                <h3 className="text-lg font-semibold text-slate-700">Estrutura de Ideias</h3>
                <p className="text-sm text-slate-500">Visualização hierárquica dos conceitos extraídos do conteúdo.</p>
             </div>
            <MindMapD3 data={data.mindMap} />
          </div>
        )}
      </div>
    </div>
  );
};
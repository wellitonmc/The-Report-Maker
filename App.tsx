import React, { useState } from 'react';
import { UploadZone } from './components/UploadZone';
import { ReportDashboard } from './components/ReportDashboard';
import { analyzeMedia } from './services/geminiService';
import { AnalysisState } from './types';
import { BrainCircuit, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AnalysisState>({
    status: 'idle',
    data: null,
    error: null,
  });

  const handleFileSelection = async (file: File) => {
    setState({ status: 'processing', data: null, error: null });

    try {
      // Convert file to Base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = async () => {
        const base64String = reader.result as string;
        // Remove the Data URL prefix (e.g., "data:audio/mp3;base64,")
        const base64Data = base64String.split(',')[1];
        
        try {
          const reportData = await analyzeMedia(base64Data, file.type);
          setState({ status: 'complete', data: reportData, error: null });
        } catch (apiError) {
          console.error(apiError);
          setState({ 
            status: 'error', 
            data: null, 
            error: 'Falha ao analisar o arquivo com a IA. O arquivo pode ser muito grande para o processamento direto no navegador ou a chave API está inválida.' 
          });
        }
      };

      reader.onerror = () => {
        setState({ status: 'error', data: null, error: 'Erro ao ler o arquivo localmente.' });
      };

    } catch (e) {
      setState({ status: 'error', data: null, error: 'Erro inesperado.' });
    }
  };

  const handleReset = () => {
    setState({ status: 'idle', data: null, error: null });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 text-slate-800 font-sans">
      
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <BrainCircuit size={24} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
              The Report Maker
            </span>
          </div>
          <div className="text-sm text-slate-500 flex items-center gap-1">
             <Sparkles size={14} className="text-yellow-500"/>
             <span>Powered by Gemini 2.5</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        
        {state.status === 'idle' && (
          <div className="max-w-2xl mx-auto text-center space-y-8 animate-fade-in-up">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                Transforme Dados Brutos em <br/>
                <span className="text-blue-600">Inteligência Executiva</span>
              </h1>
              <p className="text-lg text-slate-600">
                Faça upload de áudio ou vídeo de reuniões, palestras ou entrevistas. 
                Nossa IA transcreve, analisa e gera relatórios estruturados, tabelas e mapas mentais em segundos.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg shadow-blue-900/5">
              <UploadZone onFileSelected={handleFileSelection} isProcessing={false} />
            </div>
          </div>
        )}

        {state.status === 'processing' && (
          <div className="max-w-2xl mx-auto text-center pt-20 space-y-6">
             <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                <BrainCircuit className="absolute inset-0 m-auto text-blue-600 animate-pulse" size={32} />
             </div>
             <div>
               <h2 className="text-2xl font-bold text-slate-800">Analisando Conteúdo...</h2>
               <p className="text-slate-500">A IA está ouvindo, transcrevendo e estruturando as ideias.</p>
             </div>
          </div>
        )}

        {state.status === 'error' && (
          <div className="max-w-lg mx-auto bg-red-50 border border-red-200 rounded-xl p-8 text-center space-y-4">
             <div className="text-red-500 mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">!</div>
             <h3 className="text-lg font-bold text-red-800">Ocorreu um erro</h3>
             <p className="text-red-600">{state.error}</p>
             <button 
               onClick={handleReset}
               className="bg-white text-red-600 border border-red-200 hover:bg-red-50 px-6 py-2 rounded-lg font-medium transition-colors"
             >
               Tentar Novamente
             </button>
          </div>
        )}

        {state.status === 'complete' && state.data && (
          <ReportDashboard data={state.data} onReset={handleReset} />
        )}

      </main>
    </div>
  );
};

export default App;

import React, { useState, useEffect, useCallback } from 'react';
import { ImageGenerator } from './components/ImageGenerator';
import { VideoGenerator } from './components/VideoGenerator';

type Tab = 'image' | 'video';

// FIX: Removed conflicting global declaration for `window.aistudio` to resolve type errors.
// The `aistudio` object is assumed to be available on the `window` object in the execution environment.

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('image');
  const [isKeyReady, setIsKeyReady] = useState(false);
  const [checkingKey, setCheckingKey] = useState(true);

  const checkApiKey = useCallback(async () => {
    if (activeTab === 'video') {
      setCheckingKey(true);
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsKeyReady(hasKey);
      } else {
        // If aistudio is not available, we can assume we are in a different environment
        // and let it proceed. The API call will fail if no key is in process.env.
        setIsKeyReady(true); 
      }
      setCheckingKey(false);
    }
  }, [activeTab]);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);
  
  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Assume success and proceed to the app to avoid race conditions.
      setIsKeyReady(true);
    }
  };

  const renderContent = () => {
    if (activeTab === 'image') {
      return <ImageGenerator />;
    }

    if (activeTab === 'video') {
      if (checkingKey) {
        return <div className="text-center p-8">Verificando a chave de API...</div>;
      }
      if (!isKeyReady) {
        return (
          <div className="flex flex-col items-center justify-center h-full p-8 bg-gray-800 rounded-lg">
            <h3 className="text-2xl font-bold mb-4 text-center">Chave de API necessária para Geração de Vídeo</h3>
            <p className="text-gray-400 mb-6 text-center max-w-md">
              A geração de vídeo com o modelo Veo requer uma chave de API de um projeto Google Cloud com faturamento ativado.
            </p>
            <button
              onClick={handleSelectKey}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              Selecionar Chave de API
            </button>
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="mt-4 text-sm text-blue-400 hover:underline">
              Saiba mais sobre o faturamento
            </a>
          </div>
        );
      }
      return <VideoGenerator onKeyError={() => setIsKeyReady(false)} />;
    }
    return null;
  };
  
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-500">
            Gerador de Mídia com IA
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Dê vida às suas ideias com imagens e vídeos gerados por IA.
          </p>
        </header>

        <div className="mb-8">
          <div className="flex justify-center border-b border-gray-700">
            <TabButton
              label="Gerador de Imagem"
              isActive={activeTab === 'image'}
              onClick={() => setActiveTab('image')}
            />
            <TabButton
              label="Gerador de Vídeo"
              isActive={activeTab === 'video'}
              onClick={() => setActiveTab('video')}
            />
          </div>
        </div>

        <main className="bg-gray-800 rounded-xl shadow-2xl p-4 sm:p-8 min-h-[400px] flex flex-col">
          {renderContent()}
        </main>
        
        <footer className="text-center mt-8 text-sm text-gray-500">
          <p>Criado com React, Tailwind CSS e Gemini API.</p>
        </footer>
      </div>
    </div>
  );
};

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 sm:px-6 py-3 text-sm sm:text-base font-medium transition-colors duration-300 focus:outline-none ${
      isActive
        ? 'border-b-2 border-blue-500 text-blue-400'
        : 'text-gray-400 hover:text-white'
    }`}
  >
    {label}
  </button>
);


export default App;

import React, { useState, useEffect } from 'react';
import { GateConfig, GateAction } from './types';
import { triggerGate, getAIInsight } from './services/gateService';
import Header from './components/Header';
import GateButton from './components/GateButton';
import HistoryList from './components/HistoryList';
import SettingsModal from './components/SettingsModal';
import AIBar from './components/AIBar';
import SplashScreen from './components/SplashScreen';

const STORAGE_KEY_CONFIG = 'gatepass_configs_v4';
const STORAGE_KEY_HISTORY = 'gatepass_history';

const App: React.FC = () => {
  const [configs, setConfigs] = useState<GateConfig[]>([]);
  const [history, setHistory] = useState<GateAction[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiInsight, setAiInsight] = useState<string>("正在安全连接...");

  useEffect(() => {
    const savedConfig = localStorage.getItem(STORAGE_KEY_CONFIG);
    const savedHistory = localStorage.getItem(STORAGE_KEY_HISTORY);

    if (savedConfig) {
      setConfigs(JSON.parse(savedConfig));
    } else {
      setConfigs([
        { 
          id: '1', 
          name: '小区大门', 
          endpoint: '', 
          icon: 'fa-door-open',
          headers: []
        }
      ]);
    }

    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    if (configs.length > 0) {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(configs));
    }
  }, [configs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    const fetchInsight = async () => {
      const insight = await getAIInsight(history);
      setAiInsight(insight);
    };
    fetchInsight();
  }, [history]);

  const handleOpenGate = async (config: GateConfig) => {
    if (isProcessing) return;
    if (!config.endpoint) {
      setIsSettingsOpen(true);
      return;
    }

    setIsProcessing(true);
    
    // 原生震动反馈
    if (window.navigator.vibrate) {
      window.navigator.vibrate(10);
    }

    const success = await triggerGate(config);
    
    const newAction: GateAction = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      status: success ? 'success' : 'failed',
      gateName: config.name
    };

    setHistory(prev => [newAction, ...prev].slice(0, 50));
    setIsProcessing(false);

    if (success && window.navigator.vibrate) {
      window.navigator.vibrate([30, 50, 30]);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto relative overflow-hidden bg-[#F2F2F7]">
      <SplashScreen />
      
      <Header 
        onSettingsClick={() => setIsSettingsOpen(true)} 
      />
      
      <main className="flex-1 px-5 pt-4 pb-8 overflow-y-auto space-y-6">
        <AIBar insight={aiInsight} />

        <div className="flex flex-col items-center justify-center space-y-3 py-6">
          <p className="text-gray-400 text-[9px] font-bold uppercase tracking-[0.4em] opacity-60">
            Biometric Authenticated
          </p>
          <div className="w-full space-y-5">
            {configs.map(config => (
              <GateButton 
                key={config.id}
                config={config} 
                onClick={() => handleOpenGate(config)}
                isProcessing={isProcessing}
              />
            ))}
          </div>
        </div>

        <section className="space-y-3 pb-20">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">通行历史</h2>
            <button 
              onClick={() => { setHistory([]); localStorage.removeItem(STORAGE_KEY_HISTORY); }} 
              className="text-xs font-semibold text-blue-500 active:opacity-50"
            >
              清空
            </button>
          </div>
          <HistoryList history={history} />
        </section>
      </main>

      {isSettingsOpen && (
        <SettingsModal 
          configs={configs} 
          onSave={setConfigs} 
          onClose={() => setIsSettingsOpen(false)} 
        />
      )}
      
      {/* 适配 iOS 底部安全区 */}
      <div className="bg-white/80 h-[34px] w-full flex-shrink-0"></div>
    </div>
  );
};

export default App;

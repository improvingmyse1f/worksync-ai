import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Save, 
  Key, 
  Globe, 
  Cpu, 
  CheckCircle, 
  Languages,
  BrainCircuit,
  ArrowLeft
} from 'lucide-react';
import { storage } from '../lib/store';
import { AIConfig } from '../lib/gemini';
import { Language, translations } from '../lib/i18n';
import '../styles/globals.css';

const Options = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    apiKey: '',
    apiBase: 'https://maas-api.lanyun.net/v1',
    modelName: 'gpt-4o-mini'
  });
  const [saved, setSaved] = useState(false);

  const t = translations[language];

  useEffect(() => {
    const loadData = async () => {
      const savedLang = await storage.get('language') || 'en';
      const savedConfig = await storage.get('aiConfig');
      
      setLanguage(savedLang);
      if (savedConfig) setAiConfig(savedConfig);
    };
    loadData();

    // Listen for changes from other pages
    storage.onChanged((changes) => {
      if (changes.language) setLanguage(changes.language.newValue || 'en');
      if (changes.aiConfig) setAiConfig(changes.aiConfig.newValue);
    });
  }, []);

  const handleSave = async () => {
    await storage.set('language', language);
    await storage.set('aiConfig', aiConfig);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4 font-sans">
      <div className="max-w-2xl w-full space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
              <BrainCircuit className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">{t.settings}</h1>
              <p className="text-slate-500 font-medium">Configure your AI experience</p>
            </div>
          </div>
          <button 
            onClick={() => window.close()}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-xl transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        </div>

        {/* Settings Card */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 space-y-8">
            
            {/* AI Service Settings */}
            <section className="space-y-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                <Cpu className="w-5 h-5 text-indigo-600" />
                <h2 className="font-bold text-slate-800 uppercase text-xs tracking-widest">{t.apiSettings}</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-slate-400" />
                    {t.apiBase}
                  </label>
                  <input 
                    type="text"
                    value={aiConfig.apiBase}
                    onChange={(e) => setAiConfig({ ...aiConfig, apiBase: e.target.value })}
                    placeholder={t.apiBasePlaceholder}
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <Key className="w-4 h-4 text-slate-400" />
                    {t.apiKey}
                  </label>
                  <input 
                    type="password"
                    value={aiConfig.apiKey}
                    onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
                    placeholder="sk-..."
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-slate-400" />
                    {t.modelName}
                  </label>
                  <input 
                    type="text"
                    value={aiConfig.modelName}
                    onChange={(e) => setAiConfig({ ...aiConfig, modelName: e.target.value })}
                    placeholder={t.modelPlaceholder}
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>
            </section>

            {/* General Settings */}
            <section className="space-y-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                <Languages className="w-5 h-5 text-indigo-600" />
                <h2 className="font-bold text-slate-800 uppercase text-xs tracking-widest">{t.generalSettings}</h2>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  {t.language}
                </label>
                <div className="flex gap-2">
                  {(['en', 'zh'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setLanguage(lang)}
                      className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                        language === lang 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {lang === 'en' ? 'English' : '中文'}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Footer Action */}
          <div className="bg-slate-50 p-6 flex justify-end">
            <button
              onClick={handleSave}
              className={`flex items-center gap-2 px-8 py-3 rounded-2xl font-bold transition-all ${
                saved 
                ? 'bg-emerald-500 text-white' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-lg shadow-indigo-200'
              }`}
            >
              {saved ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>{t.saved}</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>{t.save}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Options />);
}

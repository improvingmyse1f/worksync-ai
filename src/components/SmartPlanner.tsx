import React, { useState } from 'react';
import { Sparkles, Loader2, Send } from 'lucide-react';
import { parseTasksWithAI, AIConfig, Task } from '../lib/gemini';
import { translations, Language } from '../lib/i18n';

interface SmartPlannerProps {
  config: AIConfig;
  language: Language;
  onTasksParsed: (tasks: Partial<Task>[]) => void;
}

export const SmartPlanner: React.FC<SmartPlannerProps> = ({ config, language, onTasksParsed }) => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const t = translations[language];

  const handleAnalyze = async () => {
    if (!input.trim() || isAnalyzing) return;
    
    if (!config.apiKey) {
      alert(t.errorApiKey);
      return;
    }

    setIsAnalyzing(true);
    try {
      const parsedTasks = await parseTasksWithAI(input, config);
      onTasksParsed(parsedTasks);
      setInput('');
    } catch (error) {
      console.error(error);
      alert(t.errorParse);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleAnalyze();
    }
  };

  return (
    <div className="relative group">
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t.placeholder}
        className="w-full h-32 p-4 pb-14 bg-slate-50 border border-slate-200 rounded-[24px] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 focus:bg-white outline-none transition-all resize-none shadow-inner text-sm font-medium text-slate-700 placeholder:text-slate-400"
      />
      <div className="absolute bottom-3 left-4 right-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400/30"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400/60"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
          </div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            {isAnalyzing ? 'Analyzing...' : 'AI Ready'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-300 font-bold hidden sm:inline-block uppercase tracking-tighter">
            Ctrl + Enter
          </span>
          <button
            onClick={handleAnalyze}
            disabled={!input.trim() || isAnalyzing}
            className="p-2.5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed transition-all duration-300 shadow-xl shadow-indigo-200 active:scale-90 hover:scale-105 group/btn"
          >
            {isAnalyzing ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <div className="flex items-center gap-2 px-1">
                <Sparkles className="w-5 h-5 group-hover/btn:rotate-12 transition-transform" />
                <span className="text-xs font-bold uppercase tracking-tight pr-1">{t.syncButton}</span>
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

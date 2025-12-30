import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Settings as SettingsIcon,
  Trash2,
  BrainCircuit,
  Languages,
  ChevronRight,
  Globe,
  Key,
  Cpu,
  Loader2
} from 'lucide-react';
import '../styles/sidepanel.css';
import { storage } from '../lib/store';
import { DayLog, AppState } from '../lib/types';
import { Language } from '../lib/i18n';
import { AIConfig } from '../lib/gemini';

// --- i18n ---
const translations = {
  en: {
    sidebar: { dashboard: 'Dashboard', planner: 'Planner', history: 'History', settings: 'Settings' },
    dashboard: {
      welcome: 'Welcome back!',
      subtitle: "Here's how your week is looking.",
      stats: { tasks: 'Tasks Done', hours: 'Work Hours', rate: 'Focus Rate' },
      todaySummary: "Today's Summary",
      tomorrowFocus: "Tomorrow's Focus",
      noActivity: "No activity recorded today yet.",
      generateFocus: "Complete today's log to generate focus areas."
    },
    planner: {
      title: "What did you work on today?",
      subtitle: "Describe your day in natural language, AI will do the rest.",
      placeholder: "e.g. Spent 2 hours fixing the login bug, met with Sarah about the new UI, and finished the documentation for the API...",
      analyzing: "AI Analyzing...",
      process: "Process Log",
      save: "Save Log",
      parsedTasks: "Parsed Tasks",
      summary: "Day Summary",
      plans: "Tomorrow's Plans"
    },
    history: {
      title: "History",
      subtitle: "Your past logs and automated reports.",
      noLogs: "No logs saved yet.",
      deleteConfirm: "Are you sure?"
    },
    settings: {
      title: "Settings",
      subtitle: "Manage your preferences and AI configuration.",
      language: "Default Language",
      languageDesc: "Language for AI summaries.",
      aiConfig: "AI Configuration",
      apiBase: "API Base URL",
      apiKey: "API Key",
      modelName: "Model Name",
      save: "Save Settings",
      saved: "Settings saved!"
    }
  },
  zh: {
    sidebar: { dashboard: '仪表盘', planner: '智能计划', history: '历史记录', settings: '设置' },
    dashboard: {
      welcome: '欢迎回来！',
      subtitle: "这是您本周的工作概览。",
      stats: { tasks: '完成任务', hours: '投入时长', rate: '专注度' },
      todaySummary: "今日总结",
      tomorrowFocus: "明日重心",
      noActivity: "今日暂无记录。",
      generateFocus: "完成今日日志以生成关注点。"
    },
    planner: {
      title: "今天忙了些什么？",
      subtitle: "用自然语言描述您的一天，AI 将自动拆解任务。",
      placeholder: "例如：花了 2 小时修复登录 Bug，和 Sarah 讨论了新 UI，完成了 API 文档...",
      analyzing: "AI 正在分析...",
      process: "处理日志",
      save: "保存记录",
      parsedTasks: "拆解任务",
      summary: "今日总结",
      plans: "明日计划"
    },
    history: {
      title: "历史记录",
      subtitle: "您过去的日志和自动报告。",
      noLogs: "尚无保存的记录。",
      deleteConfirm: "确定删除吗？"
    },
    settings: {
      title: "设置",
      subtitle: "个人偏好与 AI 配置。",
      language: "显示语言",
      languageDesc: "AI 生成内容时使用的语言。",
      aiConfig: "AI 配置",
      apiBase: "接口地址 (Base URL)",
      apiKey: "API 密钥 (API Key)",
      modelName: "模型名称 (Model Name)",
      save: "保存设置",
      saved: "设置已保存！"
    }
  }
};

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab, t }: any) => {
  const items = [
    { id: 'dashboard', icon: LayoutDashboard, label: t.sidebar.dashboard },
    { id: 'planner', icon: Calendar, label: t.sidebar.planner },
    { id: 'history', icon: FileText, label: t.sidebar.history },
  ];

  return (
    <div className="w-64 h-screen bg-white border-r flex flex-col p-4">
      <div className="flex items-center gap-2 px-2 mb-8">
        <div style={{ background: 'var(--indigo-600)', borderRadius: '0.5rem', width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <BrainCircuit color="white" size={20} />
        </div>
        <span className="font-bold text-xl">WorkSync</span>
      </div>
      <nav className="flex-1">
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t" style={{ paddingTop: '1rem' }}>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`sidebar-item ${activeTab === 'settings' ? 'active' : ''}`}
        >
          <SettingsIcon size={20} />
          <span>{t.sidebar.settings}</span>
        </button>
      </div>
    </div>
  );
};

const Dashboard = ({ logs, tasks, t }: any) => {
  const today = new Date().toISOString().split('T')[0];
  const todayLog = logs.find((l: any) => l.date === today);
  const completedTasks = tasks.filter((t: any) => t.status === 'done').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="flex-1">
      <h1 className="text-2xl font-bold">{t.dashboard.welcome}</h1>
      <p className="text-slate-500 mb-8">{t.dashboard.subtitle}</p>

      <div className="flex gap-4 mb-8">
        <div className="card flex-1 p-4">
          <CheckCircle2 className="text-emerald-600 mb-2" />
          <div className="text-2xl font-bold">{completedTasks} / {totalTasks}</div>
          <div className="text-slate-500 text-sm">{t.dashboard.stats.tasks}</div>
        </div>
        <div className="card flex-1 p-4">
          <Clock className="text-indigo-600 mb-2" />
          <div className="text-2xl font-bold">{completionRate}%</div>
          <div className="text-slate-500 text-sm">{t.dashboard.stats.rate}</div>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="card">
          <h3 className="font-bold mb-3">{t.dashboard.todaySummary}</h3>
          <p className="text-slate-600">{todayLog ? todayLog.summary : t.dashboard.noActivity}</p>
        </div>
        <div className="card">
          <h3 className="font-bold mb-3">{t.dashboard.tomorrowFocus}</h3>
          <ul className="text-slate-600">
            {todayLog?.tomorrowPlans.map((p: string, i: number) => <li key={i} className="flex gap-2 items-center"><ChevronRight size={14}/> {p}</li>) || t.dashboard.generateFocus}
          </ul>
        </div>
      </div>
    </div>
  );
};

const Planner = ({ onSave, t, language, aiConfig }: any) => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<Partial<DayLog> | null>(null);

  const processLog = async () => {
    if (!input.trim()) return;
    if (!aiConfig.apiKey) {
      alert(language === 'zh' ? '请先在设置中配置 API Key' : 'Please configure API Key in settings first');
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const prompt = `Analyze this work log and extract structured info in ${language === 'zh' ? 'Chinese' : 'English'}. 
Return a JSON object with: 
- summary: string (a brief overview)
- tasks: array of objects {title: string, duration: string, category: string}
- tomorrowPlans: array of strings

Input: ${input}`;

      const response = await new Promise<any>((resolve, reject) => {
        if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
          reject(new Error('Chrome extension environment not detected'));
          return;
        }

        const cleanApiBase = aiConfig.apiBase.trim().replace(/\/+$/, '');
        const cleanModelName = aiConfig.modelName.trim();

        chrome.runtime.sendMessage({
          type: 'AI_REQUEST',
          payload: {
            url: `${cleanApiBase}/chat/completions`,
            options: {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${aiConfig.apiKey}`,
              },
              body: JSON.stringify({
                model: cleanModelName,
                messages: [
                  { role: 'system', content: 'You are a professional work assistant. Always respond in valid JSON format.' },
                  { role: 'user', content: prompt },
                ],
                temperature: 0.3,
              }),
            }
          }
        }, (res) => {
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
          else resolve(res);
        });
      });

      if (!response.ok) throw new Error(response.error || 'AI request failed');

      let content = response.data.choices[0].message.content;
      content = content.replace(/```json|```/g, '').trim();
      const data = JSON.parse(content);
      setResult(data);
    } catch (err: any) {
      console.error(err);
      alert(`Error: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex-1 max-w-2xl">
      <h1 className="text-2xl font-bold">{t.planner.title}</h1>
      <p className="text-slate-500 mb-6">{t.planner.subtitle}</p>

      <textarea
        className="card w-100"
        style={{ width: '100%', height: '150px', padding: '1rem', border: '1px solid var(--slate-200)', marginBottom: '1rem', outline: 'none', resize: 'none' }}
        placeholder={t.planner.placeholder}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <button className="btn-primary w-100" onClick={processLog} disabled={isAnalyzing || !input.trim()}>
        {isAnalyzing ? <><Loader2 className="animate-spin" size={18} /> {t.planner.analyzing}</> : t.planner.process}
      </button>

      {result && (
        <div className="mt-8 animate-in">
          <div className="card mb-4 bg-indigo-50 border-indigo-100">
             <h3 className="font-bold text-indigo-700 mb-2">{t.planner.summary}</h3>
             <p className="text-slate-700">{result.summary}</p>
          </div>

          <div className="card mb-4">
             <h3 className="font-bold mb-3">{t.planner.parsedTasks}</h3>
             {result.tasks?.map((task, i) => (
               <div key={i} className="flex justify-between items-center border-b last:border-0 py-2">
                 <span>{task.title}</span>
                 <span className="text-xs bg-slate-100 px-2 py-1 rounded">{task.duration}</span>
               </div>
             ))}
          </div>

          <button className="btn-primary" style={{ background: 'var(--emerald-600)' }} onClick={() => {
            onSave({ ...result, rawInput: input, date: new Date().toISOString().split('T')[0], id: Date.now().toString() });
            setInput('');
            setResult(null);
          }}>
            {t.planner.save}
          </button>
        </div>
      )}
    </div>
  );
};

const History = ({ logs, onDelete, t }: any) => {
  return (
    <div className="flex-1">
      <h1 className="text-2xl font-bold">{t.history.title}</h1>
      <p className="text-slate-500 mb-8">{t.history.subtitle}</p>

      {logs.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">{t.history.noLogs}</div>
      ) : (
        <div className="grid gap-4">
          {logs.map((log: DayLog) => (
            <div key={log.id} className="card flex justify-between items-start">
              <div className="flex-1">
                <div className="text-xs font-bold text-indigo-600 mb-1">{log.date}</div>
                <div className="font-medium mb-1">{log.summary}</div>
                <div className="text-slate-400 text-sm truncate max-w-md">{log.rawInput}</div>
              </div>
              <button onClick={() => onDelete(log.id)} className="p-2 text-slate-400 hover:text-red-500" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Settings = ({ language, setLanguage, aiConfig, setAiConfig, t }: any) => {
  const [localConfig, setLocalConfig] = useState(aiConfig);
  const [showSaved, setShowSaved] = useState(false);

  const handleSave = () => {
    setAiConfig(localConfig);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{t.settings.title}</h2>
        <p className="text-slate-500">{t.settings.subtitle}</p>
      </div>

      <div className="space-y-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Languages size={20} className="text-indigo-600" />
            {t.settings.language}
          </h3>
          <div className="flex gap-4">
            {['en', 'zh'].map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang as Language)}
                className={`px-4 py-2 rounded-lg border transition-all ${
                  language === lang 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {lang === 'en' ? 'English' : '简体中文'}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-2">{t.settings.languageDesc}</p>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BrainCircuit size={20} className="text-indigo-600" />
            {t.settings.aiConfig}
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                <Globe size={14} /> {t.settings.apiBase}
              </label>
              <input 
                type="text" 
                className="card w-100 p-2 text-sm" 
                placeholder="https://api.openai.com/v1"
                value={localConfig.apiBase}
                onChange={e => setLocalConfig({...localConfig, apiBase: e.target.value})}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                <Key size={14} /> {t.settings.apiKey}
              </label>
              <input 
                type="password" 
                className="card w-100 p-2 text-sm" 
                placeholder="sk-..."
                value={localConfig.apiKey}
                onChange={e => setLocalConfig({...localConfig, apiKey: e.target.value})}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                <Cpu size={14} /> {t.settings.modelName}
              </label>
              <input 
                type="text" 
                className="card w-100 p-2 text-sm" 
                value={localConfig.modelName}
                onChange={e => setLocalConfig({...localConfig, modelName: e.target.value})}
              />
            </div>

            <button className="btn-primary w-100 mt-4" onClick={handleSave}>
              {t.settings.save}
            </button>
            {showSaved && <div className="text-emerald-600 text-xs text-center mt-2">{t.settings.saved}</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [logs, setLogs] = useState<DayLog[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'planner' | 'history' | 'settings'>('dashboard');
  const [language, setLanguage] = useState<Language>('zh');
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    apiBase: 'https://maas-api.lanyun.net/v1',
    apiKey: '',
    modelName: '/maas/deepseek-ai/DeepSeek-V3.2'
  });

  useEffect(() => {
    const loadData = async () => {
      const savedLogs = await storage.get('logs');
      const savedTasks = await storage.get('tasks');
      const savedLang = await storage.get('language');
      const savedConfig = await storage.get('aiConfig');
      
      if (savedLogs) setLogs(savedLogs);
      if (savedTasks) setTasks(savedTasks);
      if (savedLang) setLanguage(savedLang);
      if (savedConfig) {
        let config = savedConfig;
        if (config.apiBase === 'https://maas-api.lanyun.net/chat/completions') {
          config.apiBase = 'https://maas-api.lanyun.net/v1';
        }
        setAiConfig(config);
      }
    };
    loadData();

    // Listen for changes from other pages (e.g., Popup, Options)
    storage.onChanged((changes) => {
      if (changes.logs) setLogs(changes.logs.newValue || []);
      if (changes.tasks) setTasks(changes.tasks.newValue || []);
      if (changes.language) setLanguage(changes.language.newValue || 'zh');
      if (changes.aiConfig) setAiConfig(changes.aiConfig.newValue);
    });
  }, []);

  useEffect(() => {
    storage.set('logs', logs);
  }, [logs]);

  useEffect(() => {
    storage.set('language', language);
  }, [language]);

  useEffect(() => {
    storage.set('aiConfig', aiConfig);
  }, [aiConfig]);

  const t = translations[language];

  const handleSaveLog = (newLog: DayLog) => {
    setLogs(prev => [newLog, ...prev]);
    setActiveTab('dashboard');
  };

  const handleDeleteLog = (id: string) => {
    if (confirm(t.history.deleteConfirm)) {
      setLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        t={t} 
      />
      <main className="flex-1 p-8 overflow-y-auto bg-slate-50">
        {activeTab === 'dashboard' && <Dashboard logs={logs} tasks={tasks} t={t} />}
        {activeTab === 'planner' && <Planner onSave={handleSaveLog} t={t} language={language} aiConfig={aiConfig} />}
        {activeTab === 'history' && <History logs={logs} onDelete={handleDeleteLog} t={t} />}
        {activeTab === 'settings' && <Settings language={language} setLanguage={setLanguage} aiConfig={aiConfig} setAiConfig={setAiConfig} t={t} />}
      </main>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}

import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  Send, 
  CheckCircle2, 
  Clock, 
  Settings as SettingsIcon,
  Trash2,
  BrainCircuit,
  Loader2,
  Languages,
  ChevronRight
} from 'lucide-react';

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
      subtitle: "Manage your preferences.",
      language: "Default Language",
      languageDesc: "Language for AI summaries."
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
      subtitle: "个人偏好设置。",
      language: "显示语言",
      languageDesc: "AI 生成内容时使用的语言。"
    }
  }
};

type Language = 'en' | 'zh';

// --- Types ---
interface Task {
  title: string;
  duration: string;
  category: string;
}

interface DayLog {
  id: string;
  date: string;
  rawInput: string;
  summary: string;
  tasks: Task[];
  tomorrowPlans: string[];
}

interface AppState {
  logs: DayLog[];
  activeTab: 'dashboard' | 'planner' | 'history' | 'settings';
  language: Language;
}

const storage = {
  get: async (key: string): Promise<string | null> => {
    const chromeApi = (window as any).chrome;
    if (chromeApi?.storage?.local) {
      const result = await chromeApi.storage.local.get([key]);
      return result[key] || null;
    }
    return localStorage.getItem(key);
  },
  set: async (key: string, value: string): Promise<void> => {
    const chromeApi = (window as any).chrome;
    if (chromeApi?.storage?.local) {
      await chromeApi.storage.local.set({ [key]: value });
      return;
    }
    localStorage.setItem(key, value);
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

const Dashboard = ({ logs, t }: any) => {
  const today = new Date().toISOString().split('T')[0];
  const todayLog = logs.find((l: any) => l.date === today);

  return (
    <div className="flex-1">
      <h1 className="text-2xl font-bold">{t.dashboard.welcome}</h1>
      <p className="text-slate-500 mb-8">{t.dashboard.subtitle}</p>

      <div className="flex gap-4 mb-8">
        <div className="card flex-1 p-4">
          <CheckCircle2 className="text-emerald-600 mb-2" />
          <div className="text-2xl font-bold">{logs.length}</div>
          <div className="text-slate-500 text-sm">{t.dashboard.stats.tasks}</div>
        </div>
        <div className="card flex-1 p-4">
          <Clock className="text-indigo-600 mb-2" />
          <div className="text-2xl font-bold">--</div>
          <div className="text-slate-500 text-sm">{t.dashboard.stats.hours}</div>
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

const Planner = ({ onSave, t, language }: any) => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<Partial<DayLog> | null>(null);

  const processLog = async () => {
    if (!input.trim()) return;
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze this work log and extract structured info in ${language === 'zh' ? 'Chinese' : 'English'}: ${input}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    category: { type: Type.STRING }
                  }
                }
              },
              tomorrowPlans: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ['summary', 'tasks', 'tomorrowPlans']
          }
        }
      });
      const data = JSON.parse(response.text);
      setResult(data);
    } catch (err) {
      console.error(err);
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
        style={{ width: '100%', height: '150px', padding: '1rem', border: '1px solid var(--slate-200)', marginBottom: '1rem', outline: 'none' }}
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
              <button onClick={() => onDelete(log.id)} className="p-2 text-slate-400 hover:text-red-500">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const App = () => {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const saved = await storage.get('work_sync_data');
      const defaultState: AppState = { logs: [], activeTab: 'dashboard', language: 'zh' };
      setState(saved ? JSON.parse(saved) : defaultState);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (state) storage.set('work_sync_data', JSON.stringify(state));
  }, [state]);

  if (!state) return null;
  const t = translations[state.language];

  const handleSaveLog = (newLog: DayLog) => {
    setState({ ...state, logs: [newLog, ...state.logs], activeTab: 'dashboard' });
  };

  const handleDeleteLog = (id: string) => {
    if (confirm(t.history.deleteConfirm)) {
      setState({ ...state, logs: state.logs.filter(l => l.id !== id) });
    }
  };

  return (
    <div className="flex">
      <Sidebar activeTab={state.activeTab} setActiveTab={(tab: any) => setState({...state, activeTab: tab})} t={t} />
      <main className="flex-1 p-8" style={{ height: '100vh', overflowY: 'auto' }}>
        {state.activeTab === 'dashboard' && <Dashboard logs={state.logs} t={t} />}
        {state.activeTab === 'planner' && <Planner onSave={handleSaveLog} t={t} language={state.language} />}
        {state.activeTab === 'history' && <History logs={state.logs} onDelete={handleDeleteLog} t={t} />}
        {state.activeTab === 'settings' && (
          <div className="max-w-md">
             <h1 className="text-2xl font-bold">{t.settings.title}</h1>
             <p className="text-slate-500 mb-8">{t.settings.subtitle}</p>
             <div className="card">
               <div className="flex items-center gap-4 mb-4">
                 <Languages className="text-slate-400" />
                 <div>
                   <div className="font-bold">{t.settings.language}</div>
                   <div className="text-xs text-slate-400">{t.settings.languageDesc}</div>
                 </div>
               </div>
               <div className="flex gap-2">
                 <button className={`sidebar-item ${state.language === 'zh' ? 'active' : ''}`} onClick={() => setState({...state, language: 'zh'})}>中文</button>
                 <button className={`sidebar-item ${state.language === 'en' ? 'active' : ''}`} onClick={() => setState({...state, language: 'en'})}>English</button>
               </div>
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}

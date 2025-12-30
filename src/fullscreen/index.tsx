import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Settings as SettingsIcon, 
  BrainCircuit, 
  BarChart3, 
  Calendar as CalendarIcon,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Sparkles
} from 'lucide-react';
import { SmartPlanner } from '../components/SmartPlanner';
import { TodoList } from '../components/TodoList';
import { storage } from '../lib/store';
import { Task, AIConfig } from '../lib/gemini';
import { Language, translations } from '../lib/i18n';
import '../styles/globals.css';

const FullscreenDashboard = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    apiKey: '',
    apiBase: 'https://maas-api.lanyun.net/v1',
    modelName: 'gpt-4o-mini'
  });

  const t = translations[language];

  useEffect(() => {
    const loadData = async () => {
      const savedTasks = await storage.get('tasks') || [];
      const savedLang = await storage.get('language') || 'en';
      const savedConfig = await storage.get('aiConfig');
      
      setTasks(savedTasks);
      setLanguage(savedLang);
      if (savedConfig) setAiConfig(savedConfig);
    };
    loadData();
  }, []);

  const saveTasks = async (newTasks: Task[]) => {
    setTasks(newTasks);
    await storage.set('tasks', newTasks);
  };

  const handleTasksParsed = (newParsedTasks: Partial<Task>[]) => {
    setTasks(prevTasks => {
      let updatedTasks = [...prevTasks];
      
      newParsedTasks.forEach(newTask => {
        const existingTaskIndex = updatedTasks.findIndex(t => 
          t.content.toLowerCase().trim() === (newTask.content || '').toLowerCase().trim()
        );

        if (existingTaskIndex !== -1) {
          const existingTask = updatedTasks[existingTaskIndex];
          updatedTasks[existingTaskIndex] = {
            ...existingTask,
            timeframe: newTask.timeframe || existingTask.timeframe || 'today',
            priority: newTask.priority || existingTask.priority,
            status: newTask.status || existingTask.status,
            deadline: newTask.deadline || existingTask.deadline,
            timestamp: Date.now()
          };
        } else {
          updatedTasks.push({
            id: Math.random().toString(36).substr(2, 9),
            content: newTask.content || '',
            category: newTask.category || 'other',
            priority: newTask.priority || 'medium',
            status: newTask.status || 'todo',
            timeframe: newTask.timeframe || 'today',
            deadline: newTask.deadline,
            timestamp: Date.now()
          } as Task);
        }
      });
      
      storage.set('tasks', updatedTasks);
      return updatedTasks;
    });
  };

  const handleToggleStatus = (taskId: string) => {
    const newTasks = tasks.map(t => {
      if (t.id === taskId) {
        const nextStatus: Task['status'] = 
          t.status === 'todo' ? 'in_progress' : 
          t.status === 'in_progress' ? 'done' : 'todo';
        return { ...t, status: nextStatus };
      }
      return t;
    });
    saveTasks(newTasks);
  };

  const handleDeleteTask = (taskId: string) => {
    saveTasks(tasks.filter(t => t.id !== taskId));
  };

  const handleClearAll = () => {
    saveTasks([]);
  };

  const openSettings = () => {
    chrome.runtime.openOptionsPage();
  };

  // Stats for the left column
  const completedCount = tasks.filter(t => t.status === 'done').length;
  const inProgressCount = tasks.filter(t => t.status === 'in_progress').length;
  const todoCount = tasks.filter(t => t.status === 'todo').length;
  const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Top Navigation */}
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">WorkSync <span className="text-indigo-600">Pro</span></h1>
        </div>
        
        <div className="flex-1 max-w-md mx-12 hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="w-full bg-slate-100 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={openSettings}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-all font-medium text-sm"
          >
            <SettingsIcon className="w-4 h-4" />
            <span>{t.settings}</span>
          </button>
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs border-2 border-white shadow-sm">
            AI
          </div>
        </div>
      </header>

      {/* Dashboard Layout */}
      <main className="flex-1 p-8 grid grid-cols-12 gap-8 max-w-[1600px] mx-auto w-full">
        
        {/* Left Column: Stats & Insight */}
        <aside className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-slate-800 uppercase text-xs tracking-widest">Performance</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-3xl font-black text-slate-900">{completionRate}%</span>
                  <span className="text-xs font-bold text-slate-400 mb-1">COMPLETION</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 transition-all duration-1000 ease-out"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase mb-1">Done</p>
                  <p className="text-2xl font-black text-emerald-700">{completedCount}</p>
                </div>
                <div className="bg-amber-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-bold text-amber-600 uppercase mb-1">Active</p>
                  <p className="text-2xl font-black text-amber-700">{inProgressCount}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-[2rem] shadow-xl shadow-indigo-200 text-white overflow-hidden relative">
            <Sparkles className="absolute -right-4 -top-4 w-24 h-24 opacity-10 rotate-12" />
            <h3 className="font-bold text-lg mb-2 relative z-10">AI Insight</h3>
            <p className="text-indigo-100 text-sm leading-relaxed relative z-10">
              {tasks.length > 5 
                ? "You've been busy today! Focus on the high-priority tasks first to maintain momentum."
                : "A calm day so far. Perfect time to plan your next big project or tackle deep work."}
            </p>
          </div>
        </aside>

        {/* Middle Column: Tasks */}
        <section className="col-span-12 lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between px-2">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Today's Focus</h2>
              <p className="text-slate-500 font-medium">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm">
                <Filter className="w-4 h-4 text-slate-600" />
              </button>
              <button className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm">
                <MoreVertical className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 min-h-[600px]">
            <TodoList 
              tasks={tasks} 
              language={language}
              onToggleStatus={handleToggleStatus}
              onDeleteTask={handleDeleteTask}
              onClearAll={handleClearAll}
            />
          </div>
        </section>

        {/* Right Column: AI Input & Quick Add */}
        <aside className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <CalendarIcon className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-slate-800 uppercase text-xs tracking-widest">Smart Input</h2>
            </div>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Describe your work logs or future plans. Our AI will automatically categorize and prioritize them for you.
            </p>
            <SmartPlanner 
              config={aiConfig}
              language={language}
              onTasksParsed={handleTasksParsed}
            />
          </div>

          <div className="bg-slate-900 p-6 rounded-[2rem] shadow-lg text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">Quick Actions</h3>
              <Plus className="w-4 h-4 text-slate-400" />
            </div>
            <div className="space-y-2">
              <button className="w-full text-left px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-all text-sm font-medium flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-400" />
                Add meeting
              </button>
              <button className="w-full text-left px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-all text-sm font-medium flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                Create log report
              </button>
            </div>
          </div>
        </aside>

      </main>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<FullscreenDashboard />);
}

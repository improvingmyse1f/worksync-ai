import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Maximize2, Settings as SettingsIcon, BrainCircuit } from 'lucide-react';
import { SmartPlanner } from '../components/SmartPlanner';
import { TodoList } from '../components/TodoList';
import { storage } from '../lib/store';
import { Task, AIConfig } from '../lib/gemini';
import { Language } from '../lib/i18n';
import '../styles/globals.css';

const Popup = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    apiKey: '',
    apiBase: 'https://maas-api.lanyun.net/v1',
    modelName: 'gpt-4o-mini'
  });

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

    // Listen for changes from other pages
    storage.onChanged((changes) => {
      if (changes.tasks) setTasks(changes.tasks.newValue || []);
      if (changes.language) setLanguage(changes.language.newValue || 'en');
      if (changes.aiConfig) setAiConfig(changes.aiConfig.newValue);
    });
  }, []);

  const saveTasks = async (newTasks: Task[]) => {
    setTasks(newTasks);
    await storage.set('tasks', newTasks);
  };

  const handleTasksParsed = (newParsedTasks: Partial<Task>[]) => {
    setTasks(prevTasks => {
      let updatedTasks = [...prevTasks];
      
      newParsedTasks.forEach(newTask => {
        // Find existing task with similar content (simple match for now)
        const existingTaskIndex = updatedTasks.findIndex(t => 
          t.content.toLowerCase().trim() === (newTask.content || '').toLowerCase().trim()
        );

        if (existingTaskIndex !== -1) {
          // Move/Update existing task
          const existingTask = updatedTasks[existingTaskIndex];
          updatedTasks[existingTaskIndex] = {
            ...existingTask,
            timeframe: newTask.timeframe || existingTask.timeframe || 'today',
            priority: newTask.priority || existingTask.priority,
            status: newTask.status || existingTask.status,
            deadline: newTask.deadline || existingTask.deadline,
            timestamp: Date.now() // Refresh timestamp to show at top of its group
          };
        } else {
          // Add as new task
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

  const openFullscreen = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('src/entries/fullscreen.html') });
  };

  const openSettings = () => {
    chrome.runtime.openOptionsPage();
  };

  return (
    <div className="w-[450px] min-h-[550px] max-h-[600px] flex flex-col bg-slate-50 overflow-hidden shadow-2xl">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 ring-4 ring-indigo-50">
            <BrainCircuit className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none">WorkSync</h1>
            <p className="text-[11px] text-slate-500 font-semibold mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              AI Smart Planner
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={openFullscreen}
            className="p-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all duration-200 group"
            title="Fullscreen"
          >
            <Maximize2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
          <button 
            onClick={openSettings}
            className="p-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all duration-200 group"
            title="Settings"
          >
            <SettingsIcon className="w-5 h-5 group-hover:rotate-45 transition-transform" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-md mx-auto">
          <TodoList 
            tasks={tasks} 
            language={language}
            onToggleStatus={handleToggleStatus}
            onDeleteTask={handleDeleteTask}
            onClearAll={handleClearAll}
          />
        </div>
      </main>

      {/* Input Area */}
      <footer className="px-6 py-5 bg-white border-t border-slate-200 shadow-[0_-8px_30px_rgba(0,0,0,0.04)] sticky bottom-0">
        <div className="max-w-md mx-auto">
          <SmartPlanner 
            config={aiConfig}
            language={language}
            onTasksParsed={handleTasksParsed}
          />
        </div>
      </footer>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}

import React from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Trash2, 
  BrainCircuit,
  Calendar as CalendarIcon,
  BarChart3,
  MoreVertical
} from 'lucide-react';
import { Task } from '../lib/gemini';
import { translations, Language } from '../lib/i18n';

interface TodoListProps {
  tasks: Task[];
  language: Language;
  onToggleStatus: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onClearAll: () => void;
}

export const TodoList: React.FC<TodoListProps> = ({ 
  tasks, 
  language, 
  onToggleStatus, 
  onDeleteTask,
  onClearAll 
}) => {
  const t = translations[language];

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <div className="w-16 h-16 bg-indigo-50 rounded-3xl flex items-center justify-center mb-4">
          <BrainCircuit className="w-8 h-8 text-indigo-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-800 mb-1">{t.noTasks}</h3>
        <p className="text-sm text-slate-500 max-w-[200px] leading-relaxed">
          {t.noTasksDesc}
        </p>
      </div>
    );
  }

  const timeframes = [
    { id: 'today', label: t.today, icon: <Clock className="w-3.5 h-3.5" /> },
    { id: 'tomorrow', label: t.tomorrow, icon: <CalendarIcon className="w-3.5 h-3.5" /> },
    { id: 'this_month', label: t.thisMonth, icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'backlog', label: t.backlog, icon: <MoreVertical className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="flex flex-col gap-8 pb-4">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-4 bg-indigo-500 rounded-full" />
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
            {t.boardTitle}
          </h2>
        </div>
        <button 
          onClick={() => {
            if (confirm(t.clearConfirm)) onClearAll();
          }}
          className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-widest bg-slate-100 px-2 py-1 rounded-md"
        >
          {t.clearAll}
        </button>
      </div>

      {timeframes.map((tf) => {
        const tfTasks = tasks.filter(task => (task.timeframe || 'today') === tf.id);
        if (tfTasks.length === 0 && tf.id !== 'today') return null;

        const sortedTasks = [...tfTasks].sort((a, b) => {
          if (a.status === 'done' && b.status !== 'done') return 1;
          if (a.status !== 'done' && b.status === 'done') return -1;
          return b.timestamp - a.timestamp;
        });

        return (
          <div key={tf.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`p-1 rounded-md ${
                  tf.id === 'today' ? 'bg-indigo-50 text-indigo-600' :
                  tf.id === 'tomorrow' ? 'bg-amber-50 text-amber-600' :
                  'bg-slate-50 text-slate-500'
                }`}>
                  {tf.icon}
                </span>
                <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.15em]">
                  {tf.label}
                  <span className="ml-2 text-[10px] text-slate-300 font-medium">({tfTasks.length})</span>
                </h3>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {tfTasks.length === 0 ? (
                <div className="py-4 px-4 border border-dashed border-slate-200 rounded-2xl text-center">
                  <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">No tasks for {tf.id}</p>
                </div>
              ) : (
                sortedTasks.map((task) => (
                  <div 
                    key={task.id}
                    className={`flex items-start gap-4 p-4 bg-white border border-slate-100 rounded-[20px] transition-all duration-300 group hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-500/5 ${
                      task.status === 'done' ? 'opacity-60 grayscale-[0.2]' : ''
                    }`}
                  >
                    <button 
                      onClick={() => onToggleStatus(task.id)}
                      className="mt-0.5 transition-all duration-200 active:scale-75 hover:scale-110"
                    >
                      {task.status === 'done' ? (
                        <CheckCircle2 className="w-5.5 h-5.5 text-emerald-500 fill-emerald-50" />
                      ) : task.status === 'in_progress' ? (
                        <Clock className="w-5.5 h-5.5 text-amber-500 animate-[spin_10s_linear_infinite]" />
                      ) : (
                        <Circle className="w-5.5 h-5.5 text-slate-200 group-hover:text-indigo-300 transition-colors" />
                      )}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <p className={`text-[14px] font-semibold text-slate-700 leading-snug break-words transition-all ${
                        task.status === 'done' ? 'line-through text-slate-400' : 'group-hover:text-slate-900'
                      }`}>
                        {task.content}
                      </p>
                      <div className="flex items-center flex-wrap gap-2 mt-2.5">
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest border ${
                          task.priority === 'high' ? 'bg-red-50 text-red-600 border-red-100' :
                          task.priority === 'medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                          'bg-slate-50 text-slate-600 border-slate-100'
                        }`}>
                          {task.priority}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100/50">
                          {task.category}
                        </span>
                        {task.deadline && (
                          <span className="text-[9px] text-rose-500 font-black uppercase tracking-tighter bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {task.deadline}
                          </span>
                        )}
                      </div>
                    </div>

                    <button 
                      onClick={() => onDeleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

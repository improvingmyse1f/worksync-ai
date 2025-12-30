import { Task, AIConfig } from './gemini';
import { Language } from './i18n';

export interface DayLog {
  id: string;
  date: string;
  rawInput: string;
  summary: string;
  tasks: { title: string; duration: string; category: string }[];
  tomorrowPlans: string[];
}

export interface AppState {
  tasks: Task[];
  logs: DayLog[];
  language: Language;
  aiConfig: AIConfig;
}

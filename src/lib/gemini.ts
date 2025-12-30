export interface Task {
  id: string;
  content: string;
  category: 'work' | 'meeting' | 'coding' | 'other';
  priority: 'high' | 'medium' | 'low';
  status: 'todo' | 'in_progress' | 'done';
  timeframe: 'today' | 'tomorrow' | 'this_month' | 'backlog';
  deadline?: string;
  timestamp: number;
}

export interface AIConfig {
  apiKey: string;
  apiBase: string;
  modelName: string;
}

const SYSTEM_PROMPT = `
You are a work task analyzer. Your goal is to convert natural language descriptions of work into a structured JSON list of tasks.
You must split multiple tasks and identify their timeframes.

Each task should have:
- content: A concise description of the task.
- category: One of ['work', 'meeting', 'coding', 'other'].
- priority: One of ['high', 'medium', 'low'].
- status: One of ['todo', 'in_progress', 'done'].
- timeframe: One of ['today', 'tomorrow', 'this_month', 'backlog'].
- deadline: (Optional) A specific date or time if mentioned (e.g., "2023-12-31" or "Friday 3pm").

Rules:
1. Split input into multiple tasks if multiple distinct actions or timeframes are mentioned.
2. If the user says they "did" or "finished" something, status is 'done'.
3. If they are "doing" or "working on" something, status is 'in_progress'.
4. Infer timeframe based on keywords:
   - "today", "now", "immediately" -> 'today'
   - "tomorrow", "next day" -> 'tomorrow'
   - "this month", "by end of month" -> 'this_month'
   - If no time is mentioned, default to 'today'.
5. Infer priority based on keywords like "urgent", "important", "asap".
6. Return ONLY a JSON array of task objects.

Current context: Today is {current_date}, {day_of_week}.

Example input: "Finished the report today, will start coding the API tomorrow, and need to submit the monthly expense by end of month"
Example output:
[
  {"content": "Finish report", "category": "work", "priority": "medium", "status": "done", "timeframe": "today"},
  {"content": "Start coding API", "category": "coding", "priority": "medium", "status": "todo", "timeframe": "tomorrow"},
  {"content": "Submit monthly expense", "category": "work", "priority": "high", "status": "todo", "timeframe": "this_month", "deadline": "end of month"}
]
`;

export async function parseTasksWithAI(text: string, config: AIConfig): Promise<Partial<Task>[]> {
  const { apiKey, apiBase, modelName } = config;
  
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const dayOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];
  
  const prompt = SYSTEM_PROMPT
    .replace('{current_date}', dateStr)
    .replace('{day_of_week}', dayOfWeek);

  const response = await new Promise<any>((resolve, reject) => {
    const cleanApiBase = apiBase.trim().replace(/\/+$/, '');
    const cleanModelName = modelName.trim();

    chrome.runtime.sendMessage({
      type: 'AI_REQUEST',
      payload: {
        url: `${cleanApiBase}/chat/completions`,
        options: {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: cleanModelName,
            messages: [
              { role: 'system', content: prompt },
              { role: 'user', content: text },
            ],
            temperature: 0.3,
          }),
        }
      }
    }, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });

  if (!response.ok) {
    throw new Error(response.data?.error?.message || response.error || 'AI request failed');
  }

  const data = response.data;
  let content = data.choices[0].message.content;
  
  // Clean up markdown code blocks if present
  content = content.replace(/```json|```/g, '').trim();
  
  try {
    const parsed = JSON.parse(content);
    // Handle both { tasks: [...] } and [...] formats
    return Array.isArray(parsed) ? parsed : (parsed.tasks || []);
  } catch (e) {
    console.error("Failed to parse AI response:", content);
    throw new Error('Invalid AI response format');
  }
}

const API_BASE = 'https://maas-api.lanyun.net/v1';
const API_KEY = 'sk-lzajxjbjed7xhubryezjcgu6yclftme7yqq6qxnixcqpgvmk';
const MODEL = '/maas/deepseek-ai/DeepSeek-V3.2';

const SYSTEM_PROMPT = `
You are a work task analyzer. Your goal is to convert natural language descriptions of work into a structured JSON list of tasks.
Each task should have:
- content: A concise description of the task.
- category: One of ['work', 'meeting', 'coding', 'other'].
- priority: One of ['high', 'medium', 'low'].
- status: One of ['todo', 'in_progress', 'done'].

Return ONLY a JSON array of task objects.
`;

async function testAPI() {
  console.log('Testing Chat Completion with model:', MODEL);
  try {
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: '早上跟王总开了个会讨论 API 接口，下午写了 3 个页面，还修了那个恶心的登录 Bug' },
        ],
        temperature: 0.3
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error (${response.status}):`, errorText);
      return;
    }

    const data = await response.json();
    console.log('API Response Success:');
    console.log(JSON.stringify(data, null, 2));
    console.log('\nExtracted Content:');
    console.log(data.choices[0].message.content);
  } catch (error) {
    console.error('Fetch Error:', error);
  }
}

testAPI();

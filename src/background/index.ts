chrome.runtime.onInstalled.addListener(() => {
  console.log('WorkSync AI installed');
});

// Handle AI requests to bypass CORS
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'AI_REQUEST') {
    const { url, options } = message.payload;
    
    fetch(url, options)
      .then(async (response) => {
        const ok = response.ok;
        const status = response.status;
        const statusText = response.statusText;
        const data = await response.json();
        sendResponse({ ok, status, statusText, data });
      })
      .catch((error) => {
        sendResponse({ ok: false, error: error.message });
      });
      
    return true; // Keep the message channel open for async response
  }
});

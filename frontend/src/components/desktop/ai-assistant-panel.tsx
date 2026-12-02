'use client';

import React, { useState } from 'react';
import { useDesktopStore } from '@/stores/desktop-store';
import api from '@/lib/api';

const AiAssistantPanel: React.FC = () => {
  const {
    aiPanelOpen,
    setAiPanelOpen,
    aiConversation,
    addAiMessage,
    clearAiConversation,
    aiRunning,
    setAiRunning,
    aiStatusMessage,
    setAiStatusMessage,
    executeAiActions,
  } = useDesktopStore();
  const [input, setInput] = useState('');

  const handleSend = async () => {
    const prompt = input.trim();
    if (!prompt || aiRunning) return;

    addAiMessage({ role: 'user', content: prompt });
    setInput('');
    setAiRunning(true);
    setAiStatusMessage('Thinking...');
    try {
      const resp = await api.post('/api/ai/execute', {
        prompt,
        history: aiConversation,
      });
      const data = resp.data;
      if (data?.content) {
        addAiMessage({ role: 'assistant', content: data.content });
      }
      if (Array.isArray(data?.actions)) {
        await executeAiActions(data.actions);
      }
    } catch {
      addAiMessage({
        role: 'assistant',
        content: 'Error communicating with AI backend.',
      });
    } finally {
      setAiRunning(false);
      setAiStatusMessage('');
    }
  };

  const handleClear = () => clearAiConversation();
  const handleStop = () => {
    setAiRunning(false);
    setAiStatusMessage('Execution stopped by user.');
  };

  if (!aiPanelOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white dark:bg-[#252423] shadow-lg flex flex-col z-50 border-l border-[#e1dfdd] dark:border-[#323130]">
      <div className="flex items-center justify-between p-3 border-b border-[#e1dfdd] dark:border-[#323130]">
        <h3 className="text-sm font-semibold">AI Assistant</h3>
        <div className="flex space-x-2">
          <button onClick={handleClear} title="Clear" className="text-xs px-1.5 py-0.5 rounded hover:bg-black/5">
            Clear
          </button>
          <button onClick={handleStop} title="Stop" className="text-xs px-1.5 py-0.5 rounded hover:bg-black/5">
            Stop
          </button>
          <button onClick={() => setAiPanelOpen(false)} title="Close" className="text-xs px-1.5 py-0.5 rounded hover:bg-black/5">
            ✕
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
        {aiConversation.map((msg, i) => (
          <div
            key={i}
            className={
              msg.role === 'assistant'
                ? 'text-blue-700 dark:text-blue-300 bg-blue-50/60 dark:bg-blue-950/30 p-2 rounded'
                : 'text-gray-800 dark:text-gray-100 bg-gray-100 dark:bg-white/5 p-2 rounded'
            }
          >
            <strong>{msg.role === 'assistant' ? 'AI' : 'You'}:</strong> {msg.content}
          </div>
        ))}
      </div>
      {aiRunning && (
        <div className="px-3 py-1 text-xs text-emerald-600">{aiStatusMessage || 'Processing...'}</div>
      )}
      <div className="p-2 border-t border-[#e1dfdd] dark:border-[#323130] flex gap-2">
        <input
          type="text"
          className="flex-1 border rounded px-2 py-1 text-xs bg-transparent"
          placeholder="Ask the AI..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
        />
        <button
          onClick={handleSend}
          className="bg-blue-600 text-white px-3 py-1 rounded text-xs disabled:opacity-50"
          disabled={aiRunning}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default AiAssistantPanel;

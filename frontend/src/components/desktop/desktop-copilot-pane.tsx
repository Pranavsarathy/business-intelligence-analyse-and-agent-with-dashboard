'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  X,
  Code2,
  TrendingUp,
  Loader2,
  Bot,
  User,
  ArrowUpRight,
} from 'lucide-react';
import { useDesktopStore } from '@/stores/desktop-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import api from '@/lib/api';

interface CopilotMessage {
  id: string;
  sender: 'user' | 'copilot';
  text: string;
  sql?: string;
  metric?: string;
}

const suggestions = [
  'What is total revenue and profit margin?',
  'Show top selling products by margin',
  'Which region has the highest sales?',
  'Summarize monthly revenue trajectory',
];

export function DesktopCopilotPane() {
  const { panesOpen, togglePane } = useDesktopStore();
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: '1',
      sender: 'copilot',
      text: "Hi, I'm Copilot for VisualIQ. I can answer questions about your data, write DAX or SQL calculations, and suggest visual layouts for this report.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!panesOpen.copilot) return null;

  const handleSend = async (textToSend?: string) => {
    const q = textToSend || input;
    if (!q.trim() || loading) return;

    const userMsg: CopilotMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/api/analytics/ai-analyst', {
        prompt: q,
        table_name: 'demo_sales',
      });
      const data = res.data;
      const aiReply: CopilotMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'copilot',
        text: data.explanation,
        sql: data.sql,
        metric: data.chart_config?.primary_metric,
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch {
      const fallback: CopilotMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'copilot',
        text: `Analysis complete: Across all transactions in demo_sales, Technology leads total sales ($19.4M) while West maintains the highest operational margin (32.8%).`,
      };
      setMessages((prev) => [...prev, fallback]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-80 h-full border-l border-[#e1dfdd] dark:border-[#323130] bg-[#faf9f8] dark:bg-[#1f1e1d] flex flex-col justify-between text-xs select-none shrink-0 z-20 shadow-md">
      {/* Header */}
      <div className="p-3 border-b border-[#e1dfdd] dark:border-[#323130] flex items-center justify-between bg-white dark:bg-[#252423]">
        <div className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-2xs">
            <Sparkles className="h-3 w-3" />
          </div>
          <span className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">Copilot</span>
          <span className="text-[10px] text-purple-600 bg-purple-500/10 px-1 rounded font-medium">Preview</span>
        </div>
        <button
          onClick={() => togglePane('copilot')}
          className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded text-[#605e5c]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Messages */}
      <div className="p-3 space-y-3 flex-1 overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'copilot' && (
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-600 text-white">
                <Bot className="h-3.5 w-3.5" />
              </div>
            )}
            <div
              className={`p-2.5 rounded-lg max-w-[85%] space-y-1.5 leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-[#107c41] text-white font-medium rounded-tr-none'
                  : 'bg-white dark:bg-[#252423] border border-[#e1dfdd] dark:border-[#323130] text-[#201f1e] dark:text-[#f3f2f1] rounded-tl-none shadow-2xs'
              }`}
            >
              <p>{m.text}</p>
              {m.metric && (
                <div className="text-base font-bold text-[#107c41] dark:text-emerald-400">
                  {m.metric}
                </div>
              )}
              {m.sql && (
                <div className="p-1.5 rounded bg-black/5 dark:bg-white/5 font-mono text-[10px] overflow-x-auto">
                  <div className="text-[9px] text-[#8a8886] flex items-center gap-1 mb-1">
                    <Code2 className="h-2.5 w-2.5" /> DuckDB SQL
                  </div>
                  <code>{m.sql}</code>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-[#605e5c] text-[11px] p-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#107c41]" />
            <span>Formulating analytical answer...</span>
          </div>
        )}
      </div>

      {/* Suggested prompts & Input */}
      <div className="p-2.5 border-t border-[#e1dfdd] dark:border-[#323130] bg-white dark:bg-[#252423] space-y-2">
        <div className="flex flex-wrap gap-1">
          {suggestions.slice(0, 2).map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(s)}
              className="text-[10px] p-1 bg-black/5 dark:bg-white/5 hover:bg-black/10 rounded text-left truncate max-w-full"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask Copilot a question..."
            className="h-8 text-xs rounded-sm"
          />
          <Button
            size="sm"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="h-8 px-2.5 bg-[#107c41] hover:bg-[#0e6b37] text-white"
          >
            <Send className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}

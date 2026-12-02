'use client';

import React, { useState } from 'react';
import {
  Brain,
  Send,
  Sparkles,
  Database,
  ArrowUpRight,
  Code2,
  BarChart as BarChartIcon,
  Lightbulb,
  Copy,
  Check,
  TrendingUp,
  Loader2,
  Bot,
  User,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import api from '@/lib/api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  sql?: string;
  chartType?: 'line' | 'bar' | 'pie' | 'kpi' | 'table';
  chartConfig?: any;
  data?: any[];
  followups?: string[];
}

const samplePrompts = [
  'What is the total revenue and profit?',
  'Show monthly sales trend',
  'Which category has the highest sales?',
  'Compare sales across regions',
  'Which products are least profitable?',
  'Show revenue by customer segment',
];

export default function AIAnalystPage() {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: "Hello! I am your VisualIQ AI Analyst. Ask me any analytical question in plain English. I'll inspect the schema, formulate a safe DuckDB SQL query, compute the exact aggregates, and render an interactive visualization.",
      followups: [
        'What is the total revenue and profit?',
        'Show monthly sales trend',
        'Which category has the highest sales?',
      ],
    },
  ]);

  const handleSend = async (textToSend?: string) => {
    const q = textToSend || input;
    if (!q.trim() || loading) return;

    const userMsgId = Date.now().toString();
    const userMsg: Message = {
      id: userMsgId,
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

      const aiData = res.data;
      const aiReply: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiData.explanation,
        sql: aiData.sql,
        chartType: aiData.chart_type,
        chartConfig: aiData.chart_config,
        data: aiData.data,
        followups: aiData.suggested_followups,
      };

      setMessages((prev) => [...prev, aiReply]);
    } catch (err: any) {
      const fallbackReply: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: `Sorry, I encountered an issue querying the dataset: ${err.message || 'Network error'}. Please try again.`,
      };
      setMessages((prev) => [...prev, fallbackReply]);
    } finally {
      setLoading(false);
    }
  };

  const copySql = (id: string, sqlText: string) => {
    navigator.clipboard.writeText(sqlText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderVisual = (m: Message) => {
    if (!m.data || m.data.length === 0) return null;

    if (m.chartType === 'kpi') {
      return (
        <div className="p-4 rounded-xl border border-border/80 bg-background/80 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">{m.chartConfig?.title}</div>
            <div className="text-2xl font-bold text-foreground mt-0.5">
              {m.chartConfig?.primary_metric}
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
              {m.chartConfig?.secondary_metric}
            </div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
      );
    }

    if (m.chartType === 'line') {
      return (
        <div className="p-3 rounded-xl border border-border/80 bg-background/80 space-y-2">
          <div className="text-xs font-semibold text-foreground">{m.chartConfig?.title}</div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={m.data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey={m.chartConfig?.x_key || 'month'} tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: any) => [`$${Number(v).toLocaleString()}`, '']} />
                {m.chartConfig?.y_keys?.map((k: string, i: number) => (
                  <Line key={k} type="monotone" dataKey={k} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    if (m.chartType === 'pie') {
      return (
        <div className="p-3 rounded-xl border border-border/80 bg-background/80 space-y-2">
          <div className="text-xs font-semibold text-foreground">{m.chartConfig?.title}</div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={m.data} dataKey={m.chartConfig?.y_keys?.[0] || 'revenue'} nameKey={m.chartConfig?.x_key || 'segment'} cx="50%" cy="50%" outerRadius={70}>
                  {m.data.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: any) => [`$${Number(v).toLocaleString()}`, 'Revenue']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    // Default bar chart
    return (
      <div className="p-3 rounded-xl border border-border/80 bg-background/80 space-y-2">
        <div className="text-xs font-semibold text-foreground">{m.chartConfig?.title}</div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={m.data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey={m.chartConfig?.x_key || 'category'} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [`$${Number(v).toLocaleString()}`, '']} />
              {m.chartConfig?.y_keys?.map((k: string, i: number) => (
                <Bar key={k} dataKey={k} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              AI Analyst
            </h1>
            <Badge variant="info" className="text-xs">
              DuckDB SQL Engine
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Ask natural language questions to generate instant SQL, computed metrics, and interactive charts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs flex items-center gap-1.5 py-1 px-2.5">
            <Database className="h-3.5 w-3.5 text-primary" />
            <span>Target: demo_sales (10,000 rows)</span>
          </Badge>
        </div>
      </div>

      {/* Suggested Prompts */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
          Quick Question Starters:
        </span>
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              disabled={loading}
              className="text-xs text-left bg-muted/40 hover:bg-muted/80 border border-border/60 hover:border-primary/40 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <span>{prompt}</span>
              <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Card */}
      <Card className="border-border/60 min-h-[500px] flex flex-col justify-between overflow-hidden shadow-sm">
        <CardContent className="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto max-h-[600px]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'ai' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`rounded-2xl p-4 text-xs max-w-2xl leading-relaxed space-y-3.5 ${
                  m.sender === 'user'
                    ? 'bg-primary text-primary-foreground font-medium rounded-tr-none'
                    : 'bg-muted/40 border border-border/60 text-foreground rounded-tl-none'
                }`}
              >
                <div className="space-y-1">
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>

                {/* Render SQL Block if present */}
                {m.sql && (
                  <div className="rounded-lg bg-background/90 p-3 border border-border/80 font-mono text-[11px] text-foreground space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground border-b pb-1.5">
                      <span className="flex items-center gap-1">
                        <Code2 className="h-3 w-3 text-primary" /> Generated DuckDB SQL
                      </span>
                      <button
                        onClick={() => copySql(m.id, m.sql || '')}
                        className="flex items-center gap-1 hover:text-foreground text-[10px]"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy SQL</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto pt-1 text-primary dark:text-blue-400">{m.sql}</pre>
                  </div>
                )}

                {/* Render Visual Chart if data present */}
                {renderVisual(m)}

                {/* Follow-up suggestions */}
                {m.followups && m.followups.length > 0 && (
                  <div className="pt-2 border-t border-border/40 space-y-1.5">
                    <span className="text-[10px] text-muted-foreground font-medium">Follow-up inquiries:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {m.followups.map((f, i) => (
                        <button
                          key={i}
                          onClick={() => handleSend(f)}
                          className="text-[11px] bg-background hover:bg-muted border border-border px-2 py-1 rounded-md text-foreground transition-colors"
                        >
                          {f} →
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {m.sender === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl p-4 text-xs bg-muted/40 border border-border/60 rounded-tl-none flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Formulating query and computing aggregates from DuckDB...</span>
              </div>
            </div>
          )}
        </CardContent>

        {/* Input Form */}
        <CardFooter className="p-3 border-t bg-card flex gap-2">
          <Input
            placeholder="Ask a question about sales, products, margins, or geography... (Press Enter)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={loading}
            className="h-10 text-xs rounded-xl"
          />
          <Button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="h-10 px-4 rounded-xl gap-2 text-xs font-semibold shrink-0 shadow-sm"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>Ask</span>
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

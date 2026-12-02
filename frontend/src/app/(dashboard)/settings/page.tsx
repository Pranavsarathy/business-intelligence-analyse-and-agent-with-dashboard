'use client';

import React, { useState } from 'react';
import { useTheme } from 'next-themes';
import {
  Settings,
  User,
  Palette,
  Brain,
  Shield,
  Sun,
  Moon,
  Laptop,
  Save,
  CheckCircle2,
  Key,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/stores/auth-store';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();

  const [fullName, setFullName] = useState(user?.full_name || 'Alex Morgan');
  const [email, setEmail] = useState(user?.email || 'alex@visualiq.ai');
  const [openAiKey, setOpenAiKey] = useState('sk-••••••••••••••••••••••••••••••••');
  const [autoChartSuggest, setAutoChartSuggest] = useState(true);
  const [streamAiResponses, setStreamAiResponses] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure your account preferences, visual appearance, and AI engine integration
          </p>
        </div>

        {saved && (
          <Badge variant="success" className="gap-1.5 py-1 px-3 text-xs">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Changes Saved Successfully
          </Badge>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Profile */}
        <Card className="border-border/60">
          <CardHeader className="p-5 pb-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">User Profile</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Manage your personal identity and workspace notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="text-xs h-9"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="text-xs h-9"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Appearance & Theme */}
        <Card className="border-border/60">
          <CardHeader className="p-5 pb-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">Appearance & Theme</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Select your interface theme preference
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="grid grid-cols-3 gap-3">
              <Button
                type="button"
                variant={theme === 'light' ? 'default' : 'outline'}
                className="h-20 flex flex-col items-center justify-center gap-2 rounded-xl"
                onClick={() => setTheme('light')}
              >
                <Sun className="h-5 w-5" />
                <span className="text-xs font-medium">Light</span>
              </Button>

              <Button
                type="button"
                variant={theme === 'dark' ? 'default' : 'outline'}
                className="h-20 flex flex-col items-center justify-center gap-2 rounded-xl"
                onClick={() => setTheme('dark')}
              >
                <Moon className="h-5 w-5" />
                <span className="text-xs font-medium">Dark Slate</span>
              </Button>

              <Button
                type="button"
                variant={theme === 'system' ? 'default' : 'outline'}
                className="h-20 flex flex-col items-center justify-center gap-2 rounded-xl"
                onClick={() => setTheme('system')}
              >
                <Laptop className="h-5 w-5" />
                <span className="text-xs font-medium">System Auto</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: AI Configuration */}
        <Card className="border-border/60">
          <CardHeader className="p-5 pb-3">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-purple-500" />
              <CardTitle className="text-base font-semibold">AI Copilot & LLM Settings</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Configure OpenAI, Claude, or local Ollama endpoints for SQL and chart reasoning
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey" className="flex items-center gap-1.5">
                <Key className="h-3.5 w-3.5 text-muted-foreground" />
                API Key (OpenAI / Anthropic)
              </Label>
              <Input
                id="apiKey"
                type="password"
                value={openAiKey}
                onChange={(e) => setOpenAiKey(e.target.value)}
                className="text-xs h-9 font-mono"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-foreground">
                  Automatic Visual Recommendations
                </span>
                <p className="text-[11px] text-muted-foreground">
                  Allow AI to inspect column types and automatically select the most intuitive chart
                </p>
              </div>
              <Switch
                checked={autoChartSuggest}
                onCheckedChange={setAutoChartSuggest}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-foreground">
                  Stream Natural Language Queries
                </span>
                <p className="text-[11px] text-muted-foreground">
                  Stream token responses in real-time inside the AI Analyst console
                </p>
              </div>
              <Switch
                checked={streamAiResponses}
                onCheckedChange={setStreamAiResponses}
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 4: Security */}
        <Card className="border-border/60">
          <CardHeader className="p-5 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-500" />
              <CardTitle className="text-base font-semibold">Security & Session</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Manage encryption tokens and password controls
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-foreground">Two-Factor Authentication (2FA)</span>
                <p className="text-[11px] text-muted-foreground">
                  Protect account access using Authenticator app OTP
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" className="h-8 text-xs">
                Enable 2FA
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pt-2">
          <Button type="submit" className="gap-2 text-xs font-semibold shadow-sm h-10 px-6">
            <Save className="h-4 w-4" />
            Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
}

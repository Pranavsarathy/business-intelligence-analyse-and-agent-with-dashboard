'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  Sun,
  Moon,
  Bell,
  Search,
  User as UserIcon,
  Settings,
  LogOut,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Database,
  FileBarChart,
  BarChart3,
  Brain,
  Wand2,
  GitBranch,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAppStore } from '@/stores/app-store';
import { useAuthStore } from '@/stores/auth-store';

const routeNames: Record<string, string> = {
  '/': 'Home',
  '/data-sources': 'Data Sources',
  '/data-prep': 'Data Preparation',
  '/data-model': 'Data Model',
  '/report-builder': 'Report Builder',
  '/dashboard-studio': 'Dashboard Studio',
  '/ai-analyst': 'AI Analyst',
  '/reports': 'Reports',
  '/workspace': 'Workspace',
  '/scheduled-refresh': 'Scheduled Refresh',
  '/admin': 'Administration',
  '/settings': 'Settings',
};

const searchableItems = [
  { name: 'Global Retail Sales (10k rows)', path: '/data-sources', icon: Database, category: 'Dataset' },
  { name: 'Customer 360 Profiles (2k rows)', path: '/data-sources', icon: Database, category: 'Dataset' },
  { name: 'Products & Inventory Catalog', path: '/data-sources', icon: Database, category: 'Dataset' },
  { name: 'Executive Sales Dashboard', path: '/dashboard-studio', icon: BarChart3, category: 'Dashboard' },
  { name: 'PowerQuery Transformation Workspace', path: '/data-prep', icon: Wand2, category: 'Tool' },
  { name: 'Star-Schema Relationship Model', path: '/data-model', icon: GitBranch, category: 'Model' },
  { name: 'Author Multi-Chart Reports', path: '/report-builder', icon: FileBarChart, category: 'Report' },
  { name: 'Ask Natural Language Questions', path: '/ai-analyst', icon: Brain, category: 'AI' },
  { name: 'Workspace & Security Policies', path: '/workspace', icon: Settings, category: 'Admin' },
];

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { toggleSidebar } = useAppStore();
  const { user, logout } = useAuthStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'DuckDB Engine Online',
      desc: 'High-speed columnar analytics database ready.',
      time: 'Just now',
      unread: true,
    },
    {
      id: 2,
      title: 'Sample Sales Dataset Seeded',
      desc: '10,000 real retail transaction records loaded.',
      time: '12m ago',
      unread: true,
    },
    {
      id: 3,
      title: 'AI Analyst Available',
      desc: 'Ready to answer natural language business queries.',
      time: '25m ago',
      unread: false,
    },
  ]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentTitle = routeNames[pathname] || 'VisualIQ';

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getInitials = (name?: string) => {
    if (!name) return 'VI';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const filteredSearch = searchQuery.trim()
    ? searchableItems.filter((i) =>
        i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : searchableItems;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b bg-background/80 px-4 md:px-6 backdrop-blur-md">
        {/* Left side: Toggle button and Breadcrumb */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-9 w-9 text-muted-foreground hover:text-foreground md:hidden"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle Sidebar</span>
          </Button>

          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Link
              href="/"
              className="hover:text-foreground transition-colors font-medium"
            >
              VisualIQ
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span className="font-semibold text-foreground">{currentTitle}</span>
          </nav>
        </div>

        {/* Right side: Search, Theme Toggle, Notifications, User Menu */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Interactive Search Bar Trigger */}
          <div
            onClick={() => setSearchOpen(true)}
            className="relative hidden md:flex items-center w-64 lg:w-80 h-9 px-3 text-xs rounded-lg bg-muted/40 border border-border/80 text-muted-foreground cursor-pointer hover:bg-muted/70 hover:border-primary/40 transition-colors justify-between"
          >
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <span>Search datasets, reports...</span>
            </div>
            <kbd className="hidden sm:inline-block pointer-events-none rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              ⌘K
            </kbd>
          </div>

          {/* AI Quick Query Button */}
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-1.5 h-9 text-xs border-purple-500/30 text-purple-600 dark:text-purple-400 hover:bg-purple-500/10"
            onClick={() => router.push('/ai-analyst')}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ask AI</span>
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="h-9 w-9 text-muted-foreground hover:text-foreground"
            title="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {/* Notifications Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 text-muted-foreground hover:text-foreground"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {notifications.some((n) => n.unread) && (
                  <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-primary" />
                )}
                <span className="sr-only">Notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <span className="text-xs font-semibold text-foreground">Notifications</span>
                <button
                  onClick={markAllRead}
                  className="text-[11px] text-primary hover:underline font-medium"
                >
                  Mark all read
                </button>
              </div>
              <div className="divide-y divide-border/50 max-h-72 overflow-y-auto">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3 text-xs transition-colors hover:bg-muted/40 ${
                      item.unread ? 'bg-primary/5' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-semibold text-foreground flex items-center gap-1.5">
                        {item.unread && (
                          <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                        )}
                        {item.title}
                      </span>
                      <span className="text-[10px] text-muted-foreground shrink-0">{item.time}</span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* User Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-9 w-9 rounded-full ring-offset-background hover:ring-2 hover:ring-primary/40 focus:outline-none"
              >
                <Avatar className="h-9 w-9 border">
                  <AvatarImage
                    src={user?.avatar_url || ''}
                    alt={user?.full_name || 'User'}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                    {getInitials(user?.full_name)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-semibold leading-none text-foreground">
                    {user?.full_name || 'VisualIQ Analyst'}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground truncate">
                    {user?.email || 'demo@visualiq.ai'}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  className="cursor-pointer gap-2"
                  onClick={() => router.push('/settings')}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer gap-2"
                  onClick={() => router.push('/settings')}
                >
                  <Settings className="h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Global Command / Search Palette Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="p-0 max-w-lg overflow-hidden gap-0">
          <div className="flex items-center border-b px-3">
            <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
            <input
              className="w-full h-12 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
              placeholder="Search datasets, reports, tools, or models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
          <div className="max-h-72 overflow-y-auto p-2 divide-y divide-border/40">
            {filteredSearch.length === 0 ? (
              <div className="py-6 text-center text-xs text-muted-foreground">
                No matching results found for &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              filteredSearch.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(item.path);
                    }}
                    className="flex items-center justify-between p-2.5 rounded-md hover:bg-muted/60 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-medium text-foreground">{item.name}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase font-mono px-1.5 py-0.5 rounded bg-muted">
                      {item.category}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

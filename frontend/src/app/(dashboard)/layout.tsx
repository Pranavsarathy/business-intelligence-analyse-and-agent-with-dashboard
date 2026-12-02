'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { DesktopTitleBar } from '@/components/desktop/desktop-titlebar';
import { DesktopRibbon } from '@/components/desktop/desktop-ribbon';
import { DesktopViewSwitcher } from '@/components/desktop/desktop-view-switcher';
import { DesktopPanes } from '@/components/desktop/desktop-panes';
import { DesktopBottomBar } from '@/components/desktop/desktop-bottombar';
import { DesktopCopilotPane } from '@/components/desktop/desktop-copilot-pane';
import { DesktopSqlModal } from '@/components/desktop/desktop-sql-modal';
import { DesktopEnterDataModal } from '@/components/desktop/desktop-enter-data-modal';
import { DesktopPublishModal } from '@/components/desktop/desktop-publish-modal';
import { DesktopDaxMeasureModal } from '@/components/desktop/desktop-dax-measure-modal';
import { DesktopRecoveredFilesModal } from '@/components/desktop/desktop-recovered-files-modal';
import { DesktopShareModal } from '@/components/desktop/desktop-share-modal';
import { DesktopVisionInspector } from '@/components/desktop/desktop-vision-inspector';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, checkAuth, isLoading } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [visionInspectorOpen, setVisionInspectorOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    checkAuth();
  }, [checkAuth]);

  // Ctrl+Shift+V keyboard shortcut to open vision inspector
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'V') {
        e.preventDefault();
        setVisionInspectorOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#201f1e] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#faf9f8] dark:bg-[#1f1e1d] font-sans antialiased">
      {/* 1. Desktop Window Title Bar with Search and Vision Inspector */}
      <DesktopTitleBar onOpenVisionInspector={() => setVisionInspectorOpen(true)} />

      {/* 2. Full Power BI Office Ribbon */}
      <DesktopRibbon />

      {/* 3. Center Workspace: Left View Switcher + Main Canvas + Right Dock Panes */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left View Switcher (Report, Data, Model, DAX) */}
        <DesktopViewSwitcher />

        {/* Center Main Work Area */}
        <div className="flex-1 flex overflow-hidden relative">
          {children}
        </div>

        {/* Right Docking Panes: Filters, Visualizations, Data */}
        <DesktopPanes />

        {/* Slide-out AI Copilot Pane */}
        <DesktopCopilotPane />
      </div>

      {/* 4. Desktop Status & Page Tab Bar */}
      <DesktopBottomBar />

      {/* Global Modals */}
      <DesktopSqlModal />
      <DesktopEnterDataModal />
      <DesktopPublishModal />
      <DesktopDaxMeasureModal />
      <DesktopRecoveredFilesModal />
      <DesktopShareModal />

      {/* Vision AI Inspector Modal */}
      <DesktopVisionInspector
        isOpen={visionInspectorOpen}
        onClose={() => setVisionInspectorOpen(false)}
      />
    </div>
  );
}

'use client';

import React from 'react';
import { useDesktopStore } from '@/stores/desktop-store';
import { DesktopOpeningCanvas } from '@/components/desktop/desktop-opening-canvas';
import { DesktopVisualCanvas } from '@/components/desktop/desktop-visual-canvas';
import { DesktopDataView } from '@/components/desktop/desktop-data-view';
import { DesktopModelView } from '@/components/desktop/desktop-model-view';
import { DesktopDaxView } from '@/components/desktop/desktop-dax-view';

export default function DesktopMainPage() {
  const { currentView, hasDataLoaded } = useDesktopStore();

  // If in Table / Data View
  if (currentView === 'data') {
    return <DesktopDataView />;
  }

  // If in Model / Relationships View
  if (currentView === 'model') {
    return <DesktopModelView />;
  }

  // If in DAX Query View
  if (currentView === 'dax') {
    return <DesktopDaxView />;
  }

  // In Report View:
  // If data is NOT yet loaded, show the EXACT opening page from the user's screenshot!
  // If data IS loaded, show the live report canvas with visuals!
  if (!hasDataLoaded) {
    return <DesktopOpeningCanvas />;
  }

  return <DesktopVisualCanvas />;
}

'use client';

import { IQPanelViewType } from './components/iq-panel.types';
import { IQPanelMain } from './components/IQPanelMain';
import { IQPanelSidebar } from './components/IQPanelSidebar';
import { useIqPanel } from './components/IqPanelProvider';
import { useEffect } from 'react';

export const IQPanel = ({ views }: { views: IQPanelViewType[] }) => {

  const { setViews } = useIqPanel();

  useEffect(() => {
    setViews(views);
  }, [views, setViews]);

  return (
    <div className="relative flex h-full position-absolute overflow-hidden">
      <IQPanelSidebar position="left" />
      <IQPanelMain />
      <IQPanelSidebar position="right" />
    </div>
  );
}


'use client';

import { IQPanelViewType } from './components/iq-panel.types';
import { IQPanelMain } from './components/IQPanelMain';
import { IQPanelSidebar } from './components/IQPanelSidebar';
import { useIqPanel } from './components/IqPanelProvider';
import { useEffect } from 'react';

export type { IQPanelViewType } from './components/iq-panel.types';

export const IQPanel = ({ views }: { views: IQPanelViewType[] }) => {

  const { setViews } = useIqPanel();

  useEffect(() => {
    setViews(views);
  }, []);

  return (

    <div className="flex h-full">
      <IQPanelMain />
      <IQPanelSidebar />
    </div>

  );
}


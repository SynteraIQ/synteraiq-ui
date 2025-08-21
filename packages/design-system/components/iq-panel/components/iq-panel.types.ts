
export interface IQPanelSidebarTab {
  id: string;
  label: string;
  component: React.ReactNode;
}


export interface IQPanelAction {
  id: string;
  label: string;
  userPrompt: string;
  viewHref?: string;
  mockResponse?: string;
  componentToAttach?: React.ComponentType;
  onClick?: () => void;
}

export interface IQPanelView {
  id: string;
  inputPlaceholder?: string;
  mainComponent: React.ReactNode;
  sidebarTabs?: IQPanelSidebarTab[];
  quickActions?: IQPanelAction[];
}

export interface IQPanel {
  views: IQPanelView[];
}

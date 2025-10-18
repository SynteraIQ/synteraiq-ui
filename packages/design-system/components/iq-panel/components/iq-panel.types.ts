
export interface IQPanelSidebarTab {
  id: string;
  label: string;
  component: React.ReactNode;
}


export interface IQPanelLocalTrigger {
  equals?: string;
  includes?: string;
  validateCondition?: (value: string) => boolean;
}

export interface IQPanelAction {
  id: string;
  label: string;
  description?: string; // Optional description for quick action cards
  when?: () => boolean;
  userPrompt?: string;
  localTriggers?: IQPanelLocalTrigger[];
  viewHref?: string; // used to switch to a different view within the same panel
  href?: string; // used to navigate to a different page. It's also possible to toggle the view within a different panel using the ?view=view_name query param
  mockResponse?: string;
  componentToAttach?: React.ComponentType;
  onClick?: () => void;
}

export interface IQPanelViewType {
  id: string;
  mainComponent: React.ReactNode;
}

export interface IQPanel {
  views: IQPanelViewType[];
}

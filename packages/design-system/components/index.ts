// Shared UI components and primitives
export * from './shared/ui';


export { StepCard, stepCardVariants } from './shared/StepCard/StepCard';
export { ActivityItem, activityItemVariants } from './data/ActivityItem/ActivityItem';
export { StepSequence } from './workflow/StepSequence/StepSequence';
export type { Step } from './workflow/StepSequence/StepSequence';

export { AutofillFieldGroup } from './forms/form/AutofillFormGroup/AutofillFieldGroup';
export { Description } from './forms/form/Description/Description';
export { JsonDisplay } from './data/json/JsonDisplay';
export { JsonInput } from './data/json/JsonInput';


export { StatusBadge, statusBadgeVariants } from './shared/StatusBadge/StatusBadge';
export { PriorityBadge, priorityBadgeVariants } from './shared/PriorityBadge/PriorityBadge';

export { DataTable } from './data/DataTable/DataTable';
export type { Column, DataTableProps } from './data/DataTable/DataTable';

export { LinearTable } from './data/LinearTable/LinearTable';
export type { LinearTableColumn, LinearTableProps } from './data/LinearTable/LinearTable';

export { ErrorBoundary } from './shared/ErrorBoundary';

export { Attachments } from './forms/form/Attachments/Attachments';
export type { Attachment } from './forms/form/Attachments/Attachments';

export { AIPopup, type AIPopupProps } from './forms/dialog/AIPopup/AIPopup';
export { useAIPopup } from './forms/dialog/AIPopup/useAiPopup';

export { ChatMessages } from './ai/ai-chat/ChatMessages';
export { ChatInput } from './ai/ai-chat/ChatInput';
export { ChatContainer } from './ai/ai-chat/ChatContainer';
export { Chat } from './ai/ai-chat/Chat';
export { ChatLoadingAnimation } from './ai/ai-chat/ChatLoadingAnimation';
export { ChatLoadingAnimationSimple } from './ai/ai-chat/ChatLoadingAnimationSimple';
export { IQAvatar } from './ai/ai-chat/IQAvatar';

export type { ChatAgent, Message, ChatHistory, ChatResponseData, BaseComponentSchema } from './ai/ai-chat/chat.types';
export { useChat, ChatProvider } from './ai/ai-chat/ChatProvider';

// ChatDrawer Component
export { 
  ChatDrawer, 
  ChatDrawerHeader, 
  ChatDrawerContent, 
  ChatDrawerFooter 
} from './chat-drawer';
export type { 
  ChatDrawerProps, 
  ChatDrawerHeaderProps, 
  ChatDrawerContentProps, 
  ChatDrawerFooterProps, 
  PageContext 
} from './chat-drawer';
export {
  CAPEX_PROPOSALS_CONTEXT,
  DASHBOARD_CONTEXT,
  KNOWLEDGE_BASE_CONTEXT,
  APPROVALS_CONTEXT,
  SETTINGS_CONTEXT,
  AOP_PROJECTS_CONTEXT,
  GENERAL_CONTEXT,
  getContextForPage,
  ALL_CONTEXTS,
} from './chat-drawer/page-contexts.config';

export { AIPopupWrapper } from './forms/dialog/AIPopup/AIPopupWrapper';
export { FlowCard } from './workflow/flow/FlowCard/FlowCard';
export { Flow } from './workflow/flow/Flow/Flow';
export { FlowHeader } from './workflow/flow/FlowHeader/FlowHeader';
export { StatsCard } from './data/StatsCard/StatsCard';
export type { StatsCardProps } from './data/StatsCard/StatsCard';

export { DonutChart } from './data/charts/DonutChart';
export type { DonutChartProps, DonutChartDataItem } from './data/charts/DonutChart';

// Metric and Progress cards for dashboards and analytics (legacy)
// export { MetricCard } from '../ui/MetricCard'; // Replaced by PlaybookMetrics/MetricCard
export { ProgressCard } from '../ui/ProgressCard';
export { ModuleCard } from '../ui/ModuleCard';

// Navigation components
export { HeaderV2 } from '../ui/HeaderV2';
export { Breadcrumb } from '../ui/Breadcrumb';
export { PageHeader, BackButton, PlaybookSubNav, AccessControlSubNav, SubNav } from './shared/PageHeader';
export { PlaybookSubNavWithDropdown } from './playbook/PlaybookSubNav/PlaybookSubNavWithDropdown';
export type { PlaybookSubNavTab, PlaybookSubNavTabItem, PlaybookSubNavWithDropdownProps } from './playbook/PlaybookSubNav/PlaybookSubNavWithDropdown';
export { SubNavTabs } from './navigation/SubNavTabs';
export type { SubNavTab, SubNavTabsProps } from './navigation/SubNavTabs';
export type { SubNavProps } from './shared/PageHeader';

// Add Button component
export { AddButton } from './shared/AddButton';

// Playbook Metrics & Cards
export { MetricCard, WorkflowCard, SectionCard, RecommendationCard } from './playbook/PlaybookMetrics';

export { When } from './shared/conditionals/When';

export { ActionSuggestions } from './ai/chat';
export type { ActionSuggestion } from './ai/chat';
export { ChatChip } from './ai/chat';
export type { ChatChipProps } from './ai/chat';

export * from './iq/iq-panel';
export { RowChatTrigger } from './iq/row-chat/RowChatTrigger';
export type { RowChatContext } from './iq/iq-panel/components/chat-context.types';

export { BudgetSummary } from './data/BudgetSummary';
export type { BudgetSummaryProps, Department } from './data/BudgetSummary';
export { DocumentDownloadCard } from './content/DocumentDownloadCard';
export { WorkflowStatus } from './workflow/WorkflowStatus';
export { MarkdownRenderer } from './content/MarkdownRenderer';
export { FaqQuestions } from './content/faq/FaqQuestions';
export { FollowUpQuestions } from './content/faq/FollowUpQuestions';
export type { FollowUpQuestionsProps } from './content/faq/FollowUpQuestions';

// Form components
export { MultiSelector } from '../ui/MultiSelector';
export { RadioGroupField } from './forms/form/RadioGroupField/RadioGroupField';
export type { RadioGroupFieldProps, RadioOption } from './forms/form/RadioGroupField/RadioGroupField';
export { FormField } from './forms/form/FormField';
export type { FormFieldProps } from './forms/form/FormField';
export { FormSection } from './forms/form/FormSection';
export type { FormSectionProps } from './forms/form/FormSection';

// Tile Grid components
export { TileGrid, Tile } from './shared/TileGrid/TileGrid';
export type { TileGridProps, TileProps } from './shared/TileGrid/TileGrid';

// Panel components
export * from './shared/panel';

// Playbook and module icons
export { PlaybookIcon, getPlaybookIconComponent, getPlaybookIconElement, getAccountModuleIcon } from './playbook/PlaybookIcon';
export type { PlaybookIconProps } from './playbook/PlaybookIcon';

// Dynamic Forms - Schema-driven input utilities
export * from './dynamic-forms';

// Chat components - New modular chat system (Cursor-style)
export { MentionChip, MentionDropdown, useMentions } from './chat/MentionSystem';
export type { MentionType, MentionItem, AnyMention, MentionSearchResult, MentionChipProps, MentionDropdownProps } from './chat/MentionSystem/mention.types';
export { AutoExpandTextarea, useAutoExpand } from './chat/AutoExpandTextarea';
export type { AutoExpandTextareaProps } from './chat/AutoExpandTextarea/AutoExpandTextarea';
export { ActionBar } from './chat/ActionBar';
export type { ActionBarProps, ActionConfig } from './chat/ActionBar/ActionBar';
export { ChatInput as AdvancedChatInput } from './chat/ChatInput';
export type { ChatInputProps as AdvancedChatInputProps, ModelOption } from './chat/ChatInput/ChatInput';
export { FloatingChatButton } from './chat/FloatingChatButton';
export type { FloatingChatButtonProps } from './chat/FloatingChatButton';
/**
 * SynterAIQ Design System
 * 
 * A comprehensive design system built for the SynterAIQ platform.
 * Provides consistent components, tokens, and patterns across applications.
 */

// Export design tokens
export { designTokens, colors, typography, spacing, borderRadius, shadows, animations, breakpoints, zIndex, components } from './tokens';
export type { ColorScale, SpacingScale, FontSize, FontWeight, BorderRadius, Shadow, Breakpoint } from './tokens';

// Export utilities
export { cn } from '@synteraiq/utils';

// Export components
export { Button, buttonVariants } from './components/Button/Button';
export { Input, inputVariants } from './components/Input/Input';
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
  cardVariants
} from './components/Card/Card';
export { StepCard, stepCardVariants } from './components/StepCard/StepCard';
export { ActivityItem, activityItemVariants } from './components/ActivityItem/ActivityItem';
export { StepSequence } from './components/StepSequence/StepSequence';
export type { Step } from './components/StepSequence/StepSequence';
export { Sidebar, sidebarVariants, sidebarItemVariants } from './components/Sidebar/Sidebar';
export type { SidebarItem } from './components/Sidebar/Sidebar';
export { FormPreviewField } from './components/FormPreview/FormPreviewField';
export { FormPreview } from './components/FormPreview/FormPreview';
export { JSONDisplay } from './components/JSONDisplay/JSONDisplay';
export { Badge, badgeVariants } from './components/Badge/Badge';
export type { BadgeProps } from './components/Badge/Badge';
export { StatusBadge, statusBadgeVariants } from './components/StatusBadge/StatusBadge';
export { PriorityBadge, priorityBadgeVariants } from './components/PriorityBadge/PriorityBadge';
export { ApprovalWorkflow } from './components/ApprovalWorkflow/ApprovalWorkflow';
export type { ApprovalStep } from './components/ApprovalWorkflow/ApprovalWorkflow';
export { HorizontalApprovalWorkflow } from './components/HorizontalApprovalWorkflow/HorizontalApprovalWorkflow';
export type { HorizontalApprovalWorkflowProps } from './components/HorizontalApprovalWorkflow/HorizontalApprovalWorkflow';
export { Pagination } from './components/Pagination/Pagination';
export { DataTable } from './components/DataTable/DataTable';
export type { Column, DataTableProps } from './components/DataTable/DataTable';
export { Select, selectVariants } from './components/Select/Select';
export type { SelectOption, SelectProps } from './components/Select/Select';
export { Attachments } from './components/Attachments/Attachments';
export type { Attachment } from './components/Attachments/Attachments';
export { TextArea } from './components/TextArea/TextArea';
export { default as AIPopup, type AIPopupProps } from './components/AIPopup/AIPopup';
export { default as AIMessages, type AIMessagesProps, type Message } from './components/AIPopup/AIMessages';
export { default as AIBottom, type AIBottomProps } from './components/AIPopup/AIBottom';
export { useAIChat, type UseAIChatOptions, type ChatResponse } from './components/AIPopup/useAIChat';
export { FlowCard } from './components/FlowCard/FlowCard';
export { Flow } from './components/Flow/Flow';
export { FlowHeader } from './components/FlowHeader/FlowHeader';
export { StatsCard } from './components/StatsCard/StatsCard';
export type { StatsCardProps } from './components/StatsCard/StatsCard';
export { Loading, loadingVariants, spinnerVariants, textVariants } from './components/Loading/Loading';
export type { LoadingProps } from './components/Loading/Loading';
export { DonutChart } from './components/charts/DonutChart';
export type { DonutChartProps, DonutChartDataItem } from './components/charts/DonutChart';

// Export common types
export type { VariantProps, BaseComponentProps, CommonSize, CommonVariant } from './types';


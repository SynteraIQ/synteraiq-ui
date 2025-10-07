/**
 * Panel Component System
 *
 * A responsive panel system that adapts to different screen sizes:
 * - Desktop (lg+): Horizontal flex layout with all panels visible
 * - Tablet (md): Grid layout with panels side-by-side or stacked
 * - Mobile (xs/sm): Tab-based navigation showing one panel at a time
 *
 * Usage:
 * Wrap your Panel components with PanelWrapper to provide context
 */

export { PanelWrapper, type PanelWrapperProps } from "./PanelWrapper";
export { Panel, PanelHeader, type PanelProps, type PanelHeaderProps } from "./Panel";
export { PanelItem, type PanelItemProps } from "./PanelItem";
export {
  PanelItemHeader,
  PanelTitle,
  PanelDescription,
  type PanelItemHeaderProps,
} from "./PanelHeader";
export { PanelContent} from "./PanelContent";
export { PanelFooter, type PanelFooterProps } from "./PanelFooter";
export { usePanelContext } from "./PanelContext";
export type { PanelSize, PanelVariant, PanelItemConfig, PanelContextValue } from "./panel.types";

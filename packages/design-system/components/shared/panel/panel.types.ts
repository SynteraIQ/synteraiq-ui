import { LucideIcon } from "lucide-react";
import type { ScreenSize } from "../../../hooks/use-screen-size";

/**
 * Size configuration for PanelItem
 * - string: Tailwind width classes (e.g., "w-1/2", "sm:w-[300px]")
 * - number: Proportional flex sizing (e.g., 2 becomes flex-[2])
 * - undefined: Defaults to flex-1 (equal distribution)
 */
export type PanelSize = string | number | undefined;

/**
 * Panel layout variants
 */
export type PanelVariant = "default" | "bordered" | "separated";

/**
 * Panel item configuration
 */
export interface PanelItemConfig {
  id: string;
  label?: string;
  icon?: LucideIcon;
  size?: PanelSize;
}

/**
 * Panel context state
 */
export interface PanelContextValue {
  activePanelId: string;
  setActivePanelId: (id: string) => void;
  screenSize: ScreenSize;
  registerPanel: (config: PanelItemConfig) => void;
  unregisterPanel: (id: string) => void;
  panels: PanelItemConfig[];
}

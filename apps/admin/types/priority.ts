export const PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
} as const;

export type Priority = typeof PRIORITY[keyof typeof PRIORITY];
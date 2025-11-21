import styles from './ActionBar.module.css'

export interface ActionConfig {
  id: string
  label: string
  icon: React.ReactNode
  onClick?: () => void
  disabled?: boolean
}

export interface ActionBarProps {
  actions: ActionConfig[]
  onActionClick?: (actionId: string) => void
  className?: string
}

export function ActionBar({ actions, onActionClick, className }: ActionBarProps) {
  const handleClick = (action: ActionConfig) => {
    if (action.disabled) return
    
    if (action.onClick) {
      action.onClick()
    }
    
    if (onActionClick) {
      onActionClick(action.id)
    }
  }

  return (
    <div className={`${styles.container} ${className || ''}`}>
      {actions.map((action) => (
        <button
          key={action.id}
          onClick={() => handleClick(action)}
          disabled={action.disabled}
          className={styles.button}
        >
          <span className={styles.icon}>{action.icon}</span>
          <span className={styles.label}>{action.label}</span>
        </button>
      ))}
    </div>
  )
}



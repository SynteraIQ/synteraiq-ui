# SynteraIQ Design System Usage Guide

## 📚 Overview

The SynteraIQ Design System provides a comprehensive set of components, tokens, and patterns for building beautiful, consistent UIs across all playbook pages.

## 🎨 Core Concepts

### 1. Playbook Tokens

Centralized design tokens for consistent styling across all playbook pages.

```typescript
import { playbookTokens } from '@synteraiq/design-system';

// Use tokens for spacing
<div className={playbookTokens.spacing.page.padding}>
  <div className={playbookTokens.spacing.page.gap}>
    {/* Your content */}
  </div>
</div>
```

### 2. Status Colors

Consistent color system for workflow statuses.

```typescript
import { getStatusStyle, playbookTokens } from '@synteraiq/design-system';

// Get status styling
const approvedStyle = getStatusStyle('approved');

// Apply to elements
<div className={`${approvedStyle.bg} ${approvedStyle.text} ${approvedStyle.border}`}>
  Approved
</div>
```

## 🧩 Component Library

### MetricCard

Display key metrics with optional progress bars, trends, badges, and pulse indicators.

```typescript
import { MetricCard } from '@synteraiq/design-system';

<MetricCard
  label="Total Spent"
  value="₹127.5Cr"
  subtext="of ₹150Cr budget"
  progress={{
    value: 85,
    color: '#3b82f6',
  }}
/>

<MetricCard
  label="Active Proposals"
  value={12}
  pulse={{ color: 'blue' }}
  badge={{
    text: 'On track',
    color: '#059669',
  }}
/>

<MetricCard
  label="Avg ROI"
  value="142%"
  trend={{
    value: '+12% YoY',
    direction: 'up',
  }}
/>
```

### SectionCard

Container for sections with icons and borders.

```typescript
import { SectionCard } from '@synteraiq/design-system';

<SectionCard
  title="Key Metrics"
  subtitle="Financial overview"
  icon={BarChart3}
  iconColor="#3b82f6"
  borderColor="#3b82f6"
>
  {/* Your metrics grid */}
</SectionCard>
```

### WorkflowCard

Clickable workflow action cards.

```typescript
import { WorkflowCard } from '@synteraiq/design-system';

<WorkflowCard
  icon={FileText}
  iconColor="#3b82f6"
  title="Proposals"
  value={12}
  subtitle="In pipeline"
  onClick={() => router.push('/proposals')}
/>
```

### RecommendationCard

AI recommendation cards with icons.

```typescript
import { RecommendationCard } from '@synteraiq/design-system';

<RecommendationCard
  icon={CheckCircle}
  iconColor="#059669"
  iconBgColor="#d1fae5"
  title="Review pending approvals"
  description="3 proposals awaiting review"
  onClick={() => router.push('/approvals')}
/>
```

## 🌈 Status Color System

### Available Statuses

| Status | Color | Use Case |
|--------|-------|----------|
| `approved` | Green (emerald) | Approved proposals, completed items |
| `rejected` | Red | Rejected proposals, failed items |
| `pending` | Blue | Pending approvals, awaiting review |
| `hold` | Amber/Orange | On hold, paused items |
| `draft` | Gray (slate) | Draft proposals, unpublished |
| `in_progress` | Purple | Active work, in progress |

### Usage Example

```typescript
import { getStatusStyle } from '@synteraiq/design-system';

// Get status colors
const approvedStyle = getStatusStyle('approved');
const pendingStyle = getStatusStyle('pending');

// Each status includes:
// - bg: Background color
// - text: Text color
// - border: Border color
// - icon: Icon color
// - gradient: Gradient background

// Use in components
<div className={`p-3 rounded-lg border ${approvedStyle.border} ${approvedStyle.gradient}`}>
  <CheckCircle className={approvedStyle.icon} />
  <p className={approvedStyle.text}>Approved</p>
</div>
```

## 📐 Layout Patterns

### Playbook Insights Page Layout

```typescript
import { 
  playbookTokens, 
  SectionCard, 
  MetricCard,
  getPlaybookColors 
} from '@synteraiq/design-system';

export function PlaybookInsights() {
  const colors = getPlaybookColors('capex');

  return (
    <div className={`${playbookTokens.spacing.page.padding} ${playbookTokens.spacing.page.gap} ${playbookTokens.spacing.page.maxWidth}`}>
      
      {/* Key Metrics Section */}
      <SectionCard
        title="Key Metrics"
        icon={BarChart3}
        iconColor={colors.hex}
        borderColor={colors.hex}
      >
        <div className={playbookTokens.grids.metrics}>
          <MetricCard label="Metric 1" value="100" />
          <MetricCard label="Metric 2" value="200" />
          <MetricCard label="Metric 3" value="300" />
          <MetricCard label="Metric 4" value="400" />
        </div>
      </SectionCard>

      {/* More sections... */}
    </div>
  );
}
```

### List Page Layout

```typescript
import { playbookTokens, PlaybookSubNav } from '@synteraiq/design-system';

export function ListPage() {
  return (
    <>
      <PlaybookSubNav
        playbook={{ name: 'AI CapEx Assistant', slug: 'capex', color: '#3b82f6' }}
        tabs={[...]}
        baseHref="/finance/capex"
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
        onBack={() => router.push('/account')}
      />

      <div className={playbookTokens.spacing.page.padding}>
        {/* Your list content */}
      </div>
    </>
  );
}
```

## 🎯 Responsive Grids

The design system includes pre-configured responsive grids:

```typescript
// Metrics grid: 1 col mobile, 2 cols tablet, 4 cols desktop
<div className={playbookTokens.grids.metrics}>
  {/* 4 metric cards */}
</div>

// Workflow grid: 1 col mobile, 2 cols tablet, 4 cols desktop
<div className={playbookTokens.grids.workflow}>
  {/* 4 workflow cards */}
</div>

// Recommendations: 1 col mobile, 3 cols desktop
<div className={playbookTokens.grids.recommendations}>
  {/* 3 recommendation cards */}
</div>

// Two column grid: 1 col mobile, 2 cols desktop
<div className={playbookTokens.grids.twoColumn}>
  {/* 2 items */}
</div>
```

## 🎭 Typography

```typescript
// Section titles
<h2 className={playbookTokens.typography.sectionTitle}>Section Title</h2>
<p className={playbookTokens.typography.sectionSubtitle}>Subtitle</p>

// Card titles
<h3 className={playbookTokens.typography.cardTitle}>Card Title</h3>

// Metrics
<p className={playbookTokens.typography.metricLabel}>LABEL</p>
<p className={playbookTokens.typography.metricValue}>₹127.5Cr</p>
<p className={playbookTokens.typography.metricSubtext}>Subtext</p>

// Trends
<span className={playbookTokens.typography.trendPositive}>+12%</span>
<span className={playbookTokens.typography.trendNegative}>-5%</span>
```

## 🎨 Cards & Containers

```typescript
// Section cards (with gradient and border)
<div className={playbookTokens.cards.primary}>
  Primary section
</div>

<div className={playbookTokens.cards.secondary}>
  Secondary section
</div>

// Metric cards
<div className={playbookTokens.cards.metric}>
  Metric content
</div>

// Workflow cards (clickable actions)
<div className={playbookTokens.cards.workflow}>
  Workflow action
</div>

// Recommendation cards
<div className={playbookTokens.cards.recommendation}>
  AI recommendation
</div>
```

## 🎪 Icons & Visual Elements

```typescript
// Section icon container
<div className={playbookTokens.icons.sectionIcon}>
  <Icon />
</div>

// Metric icon
<div className={playbookTokens.icons.metricIcon}>
  <Icon />
</div>

// Arrow indicator (with hover animation)
<ArrowRight className={playbookTokens.icons.arrow} />
```

## 📊 Progress Bars

```typescript
import { playbookTokens, getProgressBarStyle } from '@synteraiq/design-system';

<div className={playbookTokens.progressBar.track}>
  <div 
    className={playbookTokens.progressBar.fill}
    style={getProgressBarStyle('#3b82f6', 75)}
  />
</div>
```

## 🏷️ Badges & Status Indicators

```typescript
// Status badge
<span className={playbookTokens.badges.status}>
  Approved
</span>

// Pulse indicators (animated dots)
<span className={playbookTokens.badges.pulseGreen} />
<span className={playbookTokens.badges.pulseAmber} />
<span className={playbookTokens.badges.pulseBlue} />
<span className={playbookTokens.badges.pulseRed} />
```

## 🎬 Animations

```typescript
// Fade in on mount
<div className={playbookTokens.animations.fadeIn}>
  Content
</div>

// Pulse animation
<div className={playbookTokens.animations.pulse}>
  Pulsing element
</div>

// Smooth transitions
<div className={playbookTokens.animations.smooth}>
  Smooth transitions
</div>
```

## 🔧 Error Handling

```typescript
import { ErrorBoundary } from '@synteraiq/design-system';

// Wrap components that might error
<ErrorBoundary onReset={() => window.location.reload()}>
  <YourComponent />
</ErrorBoundary>

// With custom fallback
<ErrorBoundary 
  fallback={<CustomErrorUI />}
  showHomeButton={true}
>
  <YourComponent />
</ErrorBoundary>
```

## 📱 Responsive Design

All components are mobile-responsive by default. Use the responsive grids for automatic layout:

- **Mobile**: Single column, stacked
- **Tablet**: 2 columns
- **Desktop**: 3-4 columns

## 🎯 Best Practices

### DO ✅

- Use `playbookTokens` for spacing, colors, typography
- Use `getStatusStyle()` for status colors
- Use provided responsive grids
- Wrap pages in `ErrorBoundary`
- Use `React.memo` for expensive components (already done for metric cards)

### DON'T ❌

- Don't hardcode colors - use tokens or playbook colors
- Don't hardcode spacing - use `playbookTokens.spacing`
- Don't create custom card styles - use token cards
- Don't use inline styles for theme colors - use tokens
- Don't skip error boundaries on playbook pages

## 📦 Complete Example

```typescript
'use client';

import {
  IQPanelView,
  PlaybookSubNav,
  SectionCard,
  MetricCard,
  WorkflowCard,
  RecommendationCard,
  playbookTokens,
  getPlaybookColors,
  getStatusStyle,
  ErrorBoundary,
} from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { BarChart3, FileText, Lightbulb, TrendingUp } from 'lucide-react';

const MyPlaybookInsightsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const colors = getPlaybookColors('capex');
  const approvedStyle = getStatusStyle('approved');

  return (
    <IQPanelView quickActions={[...]}>
      <PlaybookSubNav
        playbook={{ name: 'My Playbook', slug: 'my-playbook', color: colors.hex }}
        tabs={[...]}
        baseHref={`/${slug}/my-playbook`}
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
        onBack={() => router.push(`/${slug}/account`)}
      />

      <div className={`${playbookTokens.spacing.page.padding} ${playbookTokens.spacing.page.gap} ${playbookTokens.spacing.page.maxWidth}`}>
        
        {/* Key Metrics */}
        <SectionCard
          title="Key Metrics"
          icon={BarChart3}
          iconColor={colors.hex}
          borderColor={colors.hex}
        >
          <div className={playbookTokens.grids.metrics}>
            <MetricCard
              label="Total"
              value="100"
              progress={{ value: 75, color: colors.hex }}
            />
            {/* More metrics... */}
          </div>
        </SectionCard>

        {/* Status Breakdown */}
        <SectionCard
          title="Status Breakdown"
          icon={FileText}
          iconColor={colors.hex}
          borderColor={colors.hex}
        >
          <div className={playbookTokens.grids.metrics}>
            <div className={`p-3 rounded-lg border ${approvedStyle.border} ${approvedStyle.gradient}`}>
              <p className={approvedStyle.text}>Approved: 15</p>
            </div>
            {/* More status cards... */}
          </div>
        </SectionCard>

        {/* AI Recommendations */}
        <SectionCard
          title="AI Recommendations"
          icon={Lightbulb}
          iconColor="#9333ea"
          borderColor="#9333ea"
          variant="gradient"
          gradientColors={playbookTokens.gradients.aiRecommendations}
        >
          <div className={playbookTokens.grids.recommendations}>
            <RecommendationCard
              icon={TrendingUp}
              iconColor="#059669"
              iconBgColor="#d1fae5"
              title="Optimize workflows"
              description="5 opportunities found"
              onClick={() => {}}
            />
          </div>
        </SectionCard>

      </div>
    </IQPanelView>
  );
};

export default function MyPlaybookPage() {
  return (
    <ErrorBoundary onReset={() => window.location.reload()}>
      <MyPlaybookInsightsView />
    </ErrorBoundary>
  );
}
```

## 🔗 Related Documentation

- [Status Colors Guide](./STATUS_COLORS.md) - Complete status color reference
- [API Integration](./API_INTEGRATION.md) - How to connect real data
- [Component Examples](./COMPONENT_EXAMPLES.md) - More component examples

## 🚀 Getting Started

1. Import the tokens and components you need
2. Use `playbookTokens` for spacing and layout
3. Use `getStatusStyle()` for status colors
4. Use `getPlaybookColors()` for playbook-specific branding
5. Wrap your page in `ErrorBoundary`
6. Follow the responsive grid patterns

## 💡 Tips

- All metric cards are memoized for performance
- Progress bars animate automatically
- Hover effects are built into all cards
- Dark mode is fully supported
- Mobile responsive by default

## 🎨 Theme Integration

All components use CSS variables from `globals.css`:
- `--primary`, `--secondary`, `--accent`
- `--muted`, `--muted-foreground`
- `--card`, `--card-foreground`
- `--border`, `--background`

This ensures consistent theming across the app.


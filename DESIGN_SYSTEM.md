# Synteraiq Design System

## Overview
This design system is based on the clean, compact styling patterns established in the pricing page. It provides consistent spacing, typography, and component styling across all pages.

## Layout System

### Page Container
```tsx
// Standard page layout (like pricing page)
<div className="min-h-screen bg-gray-50 p-4">
  <div className="max-w-7xl mx-auto">
    {/* Page content */}
  </div>
</div>

// Dashboard layout (with sidebar)
<div className="min-h-screen bg-gray-50 p-4">
  <div className="max-w-6xl mx-auto">
    {/* Dashboard content */}
  </div>
</div>
```

### Spacing Scale
- **Page Padding**: `p-4` (16px)
- **Section Spacing**: `space-y-4` (16px between sections)
- **Grid Gaps**: `gap-4` (16px between grid items)
- **Card Padding**: `p-3` (12px)
- **Compact Card Padding**: `p-2` (8px)

## Typography Scale

### Headers
- **H1**: `text-2xl font-bold` (24px)
- **H2**: `text-lg font-semibold` (18px)
- **H3**: `text-base font-semibold` (16px)

### Body Text
- **Primary**: `text-sm` (14px)
- **Secondary**: `text-xs` (12px)
- **Small**: `text-xs` (12px)

### Values/Numbers
- **Large**: `text-lg font-bold` (18px)
- **Medium**: `text-base font-bold` (16px)
- **Small**: `text-sm font-bold` (14px)

## Component Patterns

### Page Header
```tsx
<div className="mb-4">
  <h1 className="text-2xl font-bold text-gray-900 mb-2">Page Title</h1>
  <p className="text-sm text-gray-600">Page description</p>
</div>
```

### Stats Cards
```tsx
<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
  <Card className="bg-white border border-gray-200 shadow-sm">
    <CardContent className="p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-600">Metric</p>
          <p className="text-lg font-bold text-gray-900">Value</p>
        </div>
        <div className="p-2 bg-blue-100 rounded-lg">
          <Icon className="h-4 w-4 text-blue-600" />
        </div>
      </div>
    </CardContent>
  </Card>
</div>
```

### Action Cards
```tsx
<Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
  <CardHeader className="pb-2">
    <CardTitle className="text-sm font-semibold text-gray-900">Card Title</CardTitle>
  </CardHeader>
  <CardContent className="pt-0">
    <p className="text-xs text-gray-600 mb-3">Description</p>
    <Button className="h-8 px-3 text-xs">Action</Button>
  </CardContent>
</Card>
```

### Form Controls
```tsx
<div className="bg-white rounded-lg p-3 shadow-sm border mb-4">
  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
    <div className="flex gap-3">
      <div className="flex items-center gap-2">
        <Label className="text-xs font-medium text-gray-700">Label:</Label>
        <Select>
          <SelectTrigger className="w-32 h-8 text-xs">
            <SelectValue placeholder="Select" />
          </SelectTrigger>
        </Select>
      </div>
    </div>
    <Button className="h-8 px-3 text-xs">
      <Icon className="w-3 h-3 mr-1" />
      Action
    </Button>
  </div>
</div>
```

### Data Grid
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {items.map((item) => (
    <Card key={item.id} className="bg-white border border-gray-200 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-gray-900">
          {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-xs text-gray-600 mb-3">
          {item.description}
        </p>
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Field:</span>
            <span className="font-medium">{item.value}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  ))}
</div>
```

## Button System

### Button Sizes
- **Small**: `h-6 px-2 text-xs`
- **Medium**: `h-8 px-3 text-xs`
- **Large**: `h-10 px-4 text-sm`

### Button Variants
```tsx
// Primary
<Button className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs">

// Secondary
<Button variant="outline" className="h-8 px-3 text-xs">

// Ghost
<Button variant="ghost" className="h-6 w-6 p-0">
```

## Icon System

### Icon Sizes
- **Small**: `w-2.5 h-2.5` (10px)
- **Medium**: `w-3 h-3` (12px)
- **Large**: `w-4 h-4` (16px)
- **Extra Large**: `w-5 h-5` (20px)

### Icon Usage
```tsx
// In buttons
<Icon className="w-3 h-3 mr-1" />

// In cards
<Icon className="w-4 h-4 text-blue-600" />

// In stats
<Icon className="h-4 w-4 text-blue-600" />
```

## Color Palette

### Primary Colors
- **Blue**: `text-blue-600`, `bg-blue-600`
- **Green**: `text-green-600`, `bg-green-600`
- **Purple**: `text-purple-600`, `bg-purple-600`
- **Orange**: `text-orange-600`, `bg-orange-600`

### Text Colors
- **Primary**: `text-gray-900`
- **Secondary**: `text-gray-600`
- **Muted**: `text-gray-500`
- **Light**: `text-gray-400`

### Background Colors
- **Page**: `bg-gray-50`
- **Cards**: `bg-white`
- **Alerts**: `bg-red-50`, `bg-green-50`, `bg-blue-50`

## Card System

### Standard Card
```tsx
<Card className="bg-white border border-gray-200 shadow-sm">
  <CardHeader className="pb-2">
    <CardTitle className="text-sm font-semibold text-gray-900">Title</CardTitle>
  </CardHeader>
  <CardContent className="pt-0">
    <p className="text-xs text-gray-600">Content</p>
  </CardContent>
</Card>
```

### Compact Card
```tsx
<Card className="bg-white border border-gray-200 shadow-sm">
  <CardContent className="p-2">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-gray-600">Label</p>
        <p className="text-base font-bold text-gray-900">Value</p>
      </div>
      <div className="p-1.5 bg-blue-100 rounded-md">
        <Icon className="h-3 w-3 text-blue-600" />
      </div>
    </div>
  </CardContent>
</Card>
```

## Implementation Checklist

When updating a page to match the design system:

- [ ] Use correct page container (`p-4` + `max-w-7xl` or `max-w-6xl`)
- [ ] Apply section spacing (`space-y-4`)
- [ ] Use correct typography scale (headers, body text)
- [ ] Apply card styling (`shadow-sm`, `border border-gray-200`)
- [ ] Use correct button sizes (`h-8 px-3 text-xs`)
- [ ] Apply icon sizing (`w-4 h-4`, `w-3 h-3`)
- [ ] Use correct grid gaps (`gap-4`)
- [ ] Apply compact padding (`p-3`, `p-2`)
- [ ] Ensure consistent color usage
- [ ] Test responsive behavior

## Migration Guide

### Before (Old Style)
```tsx
<div className="space-y-6">
  <h1 className="text-3xl font-bold">Title</h1>
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Card Title</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600">Content</p>
      </CardContent>
    </Card>
  </div>
</div>
```

### After (New Style)
```tsx
<div className="space-y-4">
  <h1 className="text-2xl font-bold text-gray-900 mb-2">Title</h1>
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <Card className="bg-white border border-gray-200 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-gray-900">Card Title</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-xs text-gray-600">Content</p>
      </CardContent>
    </Card>
  </div>
</div>
```

## Layout Types

### 1. Standalone Pages (like pricing)
```tsx
<div className="min-h-screen bg-gray-50 p-4">
  <div className="max-w-7xl mx-auto">
    {/* Content */}
  </div>
</div>
```

### 2. Dashboard Pages (with sidebar)
```tsx
<div className="min-h-screen bg-gray-50 p-4">
  <div className="max-w-6xl mx-auto">
    {/* Content */}
  </div>
</div>
```

### 3. Compact Pages
```tsx
<div className="min-h-screen bg-gray-50 p-3">
  <div className="max-w-5xl mx-auto space-y-3">
    {/* Content */}
  </div>
</div>
``` 
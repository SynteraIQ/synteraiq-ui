# SynterAIQ Design System - Figma Integration

## 🎨 **Figma Setup Guide**

### **Step 1: Import Design Tokens**
1. Install the **Figma Tokens Plugin**
2. Import `tokens.json` from this folder
3. Sync tokens to create consistent styles

### **Step 2: Create Component Library**
Use these specifications to create Figma components that match our coded components:

## 📦 **Component Specifications**

### **Button Component**
```
Variants:
- Type: default, destructive, outline, secondary, ghost, link
- Size: sm (32px), default (36px), lg (40px)
- State: default, hover, focus, disabled, loading

Properties:
- Corner Radius: 6px
- Font: Inter Medium
- Shadow: 0 1px 3px rgba(0,0,0,0.05)
```

### **Input Component**
```
Variants:
- Size: sm (32px), default (36px), lg (44px)
- State: default, focus, error, disabled
- Type: default, filled, ghost

Properties:
- Corner Radius: 6px
- Border: 1px solid
- Font: Inter Regular
- Padding: 12px 16px
```

### **Card Component**
```
Variants:
- Type: default, outlined, elevated, interactive
- Padding: none, sm (16px), default (24px), lg (32px)

Properties:
- Corner Radius: 12px
- Background: White
- Border: 1px solid #E5E7EB
- Shadow: 0 1px 3px rgba(0,0,0,0.05)
```

### **Step Card Component**
```
Variants:
- Status: active, pending, completed, error
- Size: default

Properties:
- Corner Radius: 12px
- Border: 2px solid (color varies by status)
- Gradient Background: based on status
- Icon Container: 16x16px with 2px padding
- Step Number: 24x24px circle, white text
```

### **Activity Item Component**
```
Variants:
- Status: success, warning, error, info, neutral

Properties:
- Corner Radius: 8px
- Status Dot: 12px circle
- Padding: 12px
- Background: tinted based on status
```

## 🔄 **Sync Workflow**

### **Design → Code**
1. Create/update components in Figma
2. Export specifications using Dev Mode
3. Update React components to match
4. Sync design tokens if changed

### **Code → Design**
1. Update design tokens JSON
2. Import to Figma using Tokens plugin
3. Update component instances
4. Document any new patterns

## 🎯 **Component Naming Convention**

Use this naming structure in Figma:
```
Component / Variant / State
└── Button / Primary / Default
└── Button / Primary / Hover
└── Button / Primary / Disabled
└── Input / Default / Focus
└── Card / Elevated / Default
└── StepCard / Active / Default
```

## 📱 **Responsive Breakpoints**

Match these breakpoints in Figma frames:
- Mobile: 375px (iPhone)
- Tablet: 768px (iPad Portrait)
- Desktop: 1440px (Standard Desktop)
- Large: 1920px (Large Desktop)

## 🎨 **Color Styles Setup**

Create these color styles in Figma:
```
Primary/50 through Primary/900
Semantic/Success, Warning, Error, Info
Surface/Background, Card, Input
Text/Primary, Secondary, Disabled
```

## 📐 **Typography Styles**

Create these text styles:
```
Display/Large (30px/36px, Semibold)
Heading/Large (24px/32px, Semibold)  
Heading/Medium (20px/28px, Semibold)
Body/Large (18px/28px, Regular)
Body/Medium (16px/24px, Regular)
Body/Small (14px/20px, Regular)
Caption (12px/16px, Regular)
```

## 🔗 **Useful Figma Plugins**

1. **Figma Tokens** - Design token sync
2. **Design System Organizer** - Component management
3. **Figma to React** - Code generation
4. **Color Palette** - Color management
5. **Auto Layout** - Responsive components

## 📋 **Design Review Checklist**

Before finalizing designs:
- [ ] Colors match design tokens
- [ ] Typography uses system styles
- [ ] Spacing follows 4px grid
- [ ] Components have all required states
- [ ] Mobile/desktop variations included
- [ ] Accessibility contrast checked (4.5:1 minimum)
- [ ] Focus states designed for keyboard navigation

## 🚀 **Getting Started**

1. **Set up Figma file** with design tokens
2. **Create base components** using specifications above
3. **Build component library** with all variants
4. **Create design templates** for common layouts
5. **Share with development team** for feedback
6. **Establish sync process** for ongoing updates

## 💡 **Pro Tips**

- Use **Auto Layout** for flexible components
- Create **component properties** for easy variants
- Set up **semantic color aliases** (e.g., "Button/Primary" → "Primary/500")
- Use **local components** for project-specific elements
- Document **usage guidelines** for each component
- Create **example layouts** showing components in context

---

This integration ensures design and development stay perfectly synchronized! 🎨✨
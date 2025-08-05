# Integration Example: Adding Advanced Features to FormCreateProposal

## Quick Integration

To add the advanced autofill features to your existing `FormCreateProposal.tsx`, you have two options:

### Option 1: Replace Existing AutoFill Section

Find the existing autofill button/section and replace it with:

```tsx
import { AdvancedFormSection } from './components/AdvancedFormSection';

// In your form component, replace the autofill section with:
<AdvancedFormSection
  attachments={formData.attachments || []}
  autofillContext={`${formData.description} ${formData.business_case || ''}`}
  updateFormData={updateFormData}
  isFormDisabled={isLoading}
/>
```

### Option 2: Add as Additional Option

Keep the existing autofill and add the advanced version as an alternative:

```tsx
import { AdvancedFormSection } from './components/AdvancedFormSection';
import { env } from '@/config/env';

// In your form, add a toggle or show both:
{env.ENABLE_ADVANCED_AGENTS ? (
  <AdvancedFormSection
    attachments={formData.attachments || []}
    autofillContext={`${formData.description} ${formData.business_case || ''}`}
    updateFormData={updateFormData}
    isFormDisabled={isLoading}
  />
) : (
  // Your existing autofill button
  <Button onClick={handleSmartAutoFill}>
    Auto-Fill
  </Button>
)}
```

## Adding Agent Status to Dashboard

In your main layout or dashboard:

```tsx
import { AgentStatusWidget } from '@/app/capex-proposal/components/AgentStatusWidget';

// Add to sidebar or header:
<div className="mb-4">
  <AgentStatusWidget showDetails={false} />
</div>
```

## Using the Enhanced Hook Directly

If you want more control, use the hook directly:

```tsx
import { useAdvancedAutoFill } from './useAdvancedAutoFill.hook';

// In your component:
const {
  handleEnhancedAutoFill,
  isStreaming,
  streamingProgress,
  currentStep,
  confidence
} = useAdvancedAutoFill(
  attachments,
  description,
  updateFormData
);

// Custom UI with the hook:
<div>
  {isStreaming && (
    <div>
      <p>Processing: {currentStep}</p>
      <progress value={streamingProgress} max={1} />
    </div>
  )}
  
  <Button onClick={handleEnhancedAutoFill}>
    Smart AutoFill
  </Button>
  
  {confidence > 0 && (
    <p>Confidence: {(confidence * 100).toFixed(1)}%</p>
  )}
</div>
```

## Minimal Changes Approach

For the absolute minimal integration, just enhance the existing hook:

```tsx
// In FormCreateProposal.tsx, change:
import { useHandleSmartAutoFill } from './useHandleSmartAutoFill.hook';

// To:
import { useAdvancedAutoFill } from './useAdvancedAutoFill.hook';

// Then use it the same way:
const { handleSmartAutoFill, isLoadingAutoFill } = useAdvancedAutoFill(
  attachments,
  autofillContext,
  updateFormData
);
```

This gives you agent-powered autofill without changing any UI!

## Testing Your Integration

1. Set environment variables in `.env.local`:
```bash
NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS=true
NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL=true
```

2. Start the backend on port 5002

3. Test the autofill functionality

4. Check browser console for any errors

5. Verify form fields are populated correctly

## Gradual Rollout

Start with feature flags disabled, then enable one by one:

```bash
# Start conservative
NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS=false

# Then enable agents only
NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS=true
NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL=false

# Finally enable all features
NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS=true
NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL=true
NEXT_PUBLIC_ENABLE_AGENT_MONITORING=true
```

This allows you to test and verify each feature independently!
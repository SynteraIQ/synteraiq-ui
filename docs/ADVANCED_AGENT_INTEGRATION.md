# 🚀 Advanced Agent Integration Guide

## Quick Start

The advanced agent features have been integrated into the existing CapEx proposal system. Here's how to enable and use them:

## 1. Installation

The required dependencies have been added to `apps/admin/package.json`:

```bash
cd apps/admin
npm install
```

## 2. Environment Configuration

Add these environment variables to enable advanced features:

```bash
# .env.local or your environment
NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS=true
NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL=true
NEXT_PUBLIC_ENABLE_AGENT_MONITORING=true
NEXT_PUBLIC_ENABLE_CUSTOM_WORKFLOWS=true
```

## 3. Backend Configuration

Ensure your API URL points to the synteraiq-engine with agent endpoints:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5002
```

## 4. Integration Points

### Enhanced AutoFill Hook

Replace the existing `useHandleSmartAutoFill` usage:

```typescript
// Before (Legacy)
import { useHandleSmartAutoFill } from './useHandleSmartAutoFill.hook';

// After (Enhanced)
import { useAdvancedAutoFill } from './useAdvancedAutoFill.hook';

const {
  handleEnhancedAutoFill,
  isStreaming,
  streamingProgress,
  confidence
} = useAdvancedAutoFill(attachments, autofillContext, updateFormData);
```

### Advanced Form Component

Add to your proposal form:

```tsx
import { AdvancedFormSection } from './components/AdvancedFormSection';

// In your form component
<AdvancedFormSection
  attachments={attachments}
  autofillContext={autofillContext}
  updateFormData={updateFormData}
  isFormDisabled={isLoading}
/>
```

### Agent Status Widget

Add to sidebar or dashboard:

```tsx
import { AgentStatusWidget } from './components/AgentStatusWidget';

// In your layout
<AgentStatusWidget showDetails={true} />
```

## 5. Feature Flags

Features are controlled by environment variables and gracefully degrade:

- **No agent system**: Falls back to legacy autofill
- **Agents but no streaming**: Uses standard agent processing
- **Full features**: Real-time streaming with agent monitoring

## 6. Backward Compatibility

All existing functionality remains unchanged:
- Legacy autofill endpoints still work
- Existing form patterns are preserved
- No breaking changes to current workflows

## 7. Advanced Features

### Real-time Streaming
- Live progress updates during form processing
- Incremental form field population
- Confidence scores and step-by-step feedback

### Agent Monitoring
- System health indicators
- Agent status tracking
- Performance metrics

### Custom Workflows
- Agent composition
- Parallel vs sequential execution
- Advanced processing pipelines

## 8. Troubleshooting

### Agents Not Available
- Check that synteraiq-engine is running on port 5002
- Verify agent endpoints are accessible: `GET /api/v2/capex/health`
- Check browser console for API errors

### Streaming Not Working
- Ensure EventSource is supported in browser
- Check network connectivity
- Verify streaming endpoints are available

### Performance Issues
- Agents add ~500ms to processing time
- Streaming may be slower on poor connections
- Consider disabling for mobile users

## 9. Testing

Test the integration:

```bash
# Start the backend
cd synteraiq-engine
python -m uvicorn apps.api.main:app --host 0.0.0.0 --port 5002

# Start the frontend
cd synteraiq-ui
npm run dev:admin
```

Visit http://localhost:3000/capex-proposal and test:
1. Standard autofill (legacy mode)
2. Agent-powered autofill (enhanced mode)
3. Real-time streaming (if enabled)
4. Agent status monitoring

## 10. Production Deployment

### Environment Variables
Set appropriate feature flags based on your deployment tier:

```bash
# Production
NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS=true
NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL=true
NEXT_PUBLIC_ENABLE_AGENT_MONITORING=true

# Staging
NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS=true
NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL=false
NEXT_PUBLIC_ENABLE_AGENT_MONITORING=true

# Development
NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS=false
```

### Performance Monitoring
Monitor these metrics:
- Agent response times
- Streaming connection stability
- Fallback to legacy system rate
- User adoption of advanced features

## 11. Migration Strategy

### Phase 1: Silent Integration ✅
- Features available but disabled by default
- No impact on existing users
- Enable for beta testing

### Phase 2: Opt-in Features
- Enable agent features for specific users
- A/B test against legacy system
- Gather user feedback

### Phase 3: Default Enabled
- Enable advanced features by default
- Keep legacy as fallback
- Monitor performance and adoption

### Phase 4: Full Migration
- Replace legacy system entirely
- Remove old autofill endpoints
- Full agent-powered experience

## 12. Support

### Files Created
- `lib/advanced-agent-service.ts` - Service adapter
- `app/capex-proposal/useAdvancedAutoFill.hook.ts` - Enhanced hook
- `app/capex-proposal/components/AdvancedFormSection.tsx` - UI component
- `app/capex-proposal/components/AgentStatusWidget.tsx` - Monitoring widget

### API Endpoints
- `GET /api/v2/capex/health` - System health
- `GET /api/v2/capex/agents/status` - Agent status
- `POST /api/v2/capex/auto-fill` - Basic autofill
- `POST /api/v3/capex/stream-autofill` - Streaming autofill
- `GET /api/v3/capex/agents/metrics` - Performance metrics

### Need Help?
- Check the backend implementation: `/documentation/ADVANCED_FEATURES_SUMMARY.md`
- Review API documentation: `http://localhost:5002/docs`
- Test endpoints with Postman collection in `/postman/`

---

🎯 **Goal**: Seamless integration of cutting-edge agent capabilities while maintaining full backward compatibility with the existing CapEx proposal system.
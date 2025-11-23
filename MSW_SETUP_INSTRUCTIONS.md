# MSW Setup Instructions

## What I've Done

✅ Added `msw` and `msw-storybook-addon` to `package.json`  
✅ Configured MSW in Storybook `.storybook/preview.tsx`  
✅ Added public directory configuration to `.storybook/main.ts`  
✅ Created placeholder for service worker file  

## What You Need to Do

### Step 1: Install Dependencies

```bash
cd /Users/sgurubelli/aiplatform/synteraiq-ui
npm install
```

This will install:
- `msw@^2.0.0` - Mock Service Worker library
- `msw-storybook-addon@^2.0.0` - Storybook integration

### Step 2: Generate MSW Service Worker

```bash
cd /Users/sgurubelli/aiplatform/synteraiq-ui/packages/design-system
npx msw init .storybook/public --save
```

This will generate the actual `mockServiceWorker.js` file that MSW needs.

### Step 3: Restart Storybook

```bash
npm run storybook
```

The ChatDrawer stories should now work with full API mocking!

## What Changed

### 1. `packages/design-system/package.json`
```json
{
  "devDependencies": {
    "msw": "^2.0.0",
    "msw-storybook-addon": "^2.0.0"
  }
}
```

### 2. `packages/design-system/.storybook/preview.tsx`
```tsx
import { initialize, mswLoader } from 'msw-storybook-addon'

initialize()

const preview: Preview = {
  loaders: [mswLoader],
  // ... rest of config
}
```

### 3. `packages/design-system/.storybook/main.ts`
```ts
const config: StorybookConfig = {
  staticDirs: ['./public'],
  // ... rest of config
}
```

### 4. Created `.storybook/public/mockServiceWorker.js`
This is the service worker file that intercepts network requests in the browser.

## Verify It Works

After completing the steps above:

1. Open Storybook: `http://localhost:6006`
2. Navigate to: **Chat → ChatDrawer → Real API Integration**
3. Type a message like: "check budget"
4. You should see a mocked response!

## Troubleshooting

### Error: "Failed to resolve import 'msw'"
→ Run `npm install` from the root directory

### Error: "Service Worker registration failed"
→ Run `npx msw init .storybook/public --save` to generate the service worker

### Stories show network errors
→ Check browser console for MSW logs
→ Verify service worker is registered (check browser DevTools → Application → Service Workers)

### MSW not intercepting requests
→ Clear browser cache and reload
→ Check that `mswLoader` is in the loaders array in preview.tsx
→ Verify `initialize()` is called at the top of preview.tsx

## MSW Features in ChatDrawer Stories

Once set up, these stories will have working API mocking:

- ✅ **Real API Integration** - Smart response detection
- ✅ **End-to-End Chat Flow** - Multi-turn conversations
- ✅ **Error State** - Simulated API errors
- ✅ **Network Offline** - Offline behavior
- ✅ **With @Mentions** - Mention search API
- ✅ **With File Attachments** - File upload API

All responses are defined in:
`packages/design-system/components/chat-drawer/msw-handlers.ts`

## Next Steps

After setup is complete:
1. Test all ChatDrawer stories in Storybook
2. Customize mock responses in `msw-handlers.ts` if needed
3. Add more handlers for additional API endpoints
4. Continue to Phase 2: Dedicated Chat Page

---

**Questions?** Check the [MSW documentation](https://mswjs.io/docs/getting-started) or the ChatDrawer README.


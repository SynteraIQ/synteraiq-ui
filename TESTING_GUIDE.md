# ChatDrawer Testing Guide

## 🎯 What Was Built

### Phase 1: ChatDrawer Component System ✅
- Full ChatDrawer component with slide-in animation
- 3 suggestion modes (empty-only, with-followups, none)
- Contextual suggestions system
- Comprehensive Storybook stories
- Responsive design

### Phase 2: CapEx Integration ✅
- Integrated into CapEx Proposals page
- Floating action button
- Context-aware suggestions
- Full conversational experience

## 🧪 How to Test

### Test 1: Storybook (Component Testing)

```bash
cd /Users/sgurubelli/aiplatform/synteraiq-ui/packages/design-system
npm run storybook
```

**Stories to test:**
1. **Chat/ChatDrawer** → **🌟 Suggestions: Empty + Follow-ups (Version 2 - DEFAULT)**
   - Click to open drawer
   - See empty state with 4 suggestions
   - Click a suggestion
   - See follow-up suggestions after bot response

2. **Chat/ChatDrawer** → **📋 Suggestions: Empty State Only (Version 1)**
   - Same as above but NO follow-ups

3. **Chat/ChatDrawer** → **🔀 Compare All Suggestion Modes**
   - Open all three modes side-by-side
   - Compare behaviors

### Test 2: Live App (Integration Testing)

```bash
cd /Users/sgurubelli/aiplatform/synteraiq-ui
npm run dev
```

**Steps:**
1. Navigate to: `http://localhost:3000/{org}/playbooks/{playbook}/proposals`
2. Look for purple floating button in bottom-right
3. Click the button (MessageSquare icon)
4. ChatDrawer slides in from right
5. See CapEx Proposals suggestions
6. Test interactions:
   - Click suggestions
   - Type messages
   - See follow-ups
   - Close with X or ESC

## ✅ Success Checklist

### Visual
- [ ] Purple floating button visible in bottom-right
- [ ] Button has smooth hover animation (scale 1.1)
- [ ] ChatDrawer slides in from right smoothly
- [ ] Drawer width is ~400px
- [ ] Header shows "AI Assistant" with close button
- [ ] Empty state shows welcome message + 4 suggestions
- [ ] Follow-up pills appear after bot responses

### Interaction
- [ ] Click floating button → drawer opens
- [ ] Click X button → drawer closes
- [ ] Press ESC → drawer closes
- [ ] Click suggestion → sends message
- [ ] Type message → can send with Enter
- [ ] Shift+Enter → new line (not send)

### Content
- [ ] Empty state shows 4 CapEx-specific suggestions:
  - "Show me all pending proposals"
  - "What's the approval process for proposals?"
  - "Help me create a new proposal"
  - "Analyze budget allocation across proposals"
- [ ] Follow-up suggestions appear after responses (up to 3)
- [ ] Suggestions are purple-themed

### Responsive
- [ ] Works on desktop (1920px)
- [ ] Works on tablet (768px)
- [ ] Works on mobile (375px)
- [ ] Drawer becomes full-width on mobile

## 🐛 Common Issues & Fixes

### Issue: Two floating buttons appear
**Cause**: IQPanel has its own built-in button
**Fix**: The new button is positioned at `right-6`, IQPanel's at different position

### Issue: ChatDrawer doesn't open
**Cause**: State not updating
**Fix**: Check React DevTools for `isChatDrawerOpen` state

### Issue: No suggestions appear
**Cause**: ChatProvider not initialized or context missing
**Fix**: Ensure `CAPEX_PROPOSALS_CONTEXT` is imported correctly

### Issue: Build/Import errors
**Cause**: Missing dependencies or wrong import paths
**Fix**: 
```bash
cd /Users/sgurubelli/aiplatform/synteraiq-ui
npm install
```

## 📸 Expected Visuals

### 1. Floating Button
```
┌────────────────────────────────┐
│                                │
│    CapEx Proposals Page        │
│                                │
│    [Proposal List Here]        │
│                                │
│                           (○)  │ ← Purple button
└────────────────────────────────┘
```

### 2. ChatDrawer Open
```
┌──────────────────┬─────────────┐
│                  │ ✨ AI Asst. │
│   Page Content   │─────────────│
│                  │ Welcome!    │
│   [Proposals]    │             │
│                  │ Try asking: │
│                  │ • Show...   │
│                  │ • What's... │
│                  │ • Help me...│
│                  │ • Analyze...│
│                  │─────────────│
│                  │ [Input]  📤 │
└──────────────────┴─────────────┘
```

### 3. With Follow-ups
```
┌──────────────────┬─────────────┐
│                  │ 👤 User     │
│   Page Content   │ Show all... │
│                  │─────────────│
│                  │ 🤖 AI       │
│                  │ Here are... │
│                  │             │
│                  │ Follow-up:  │
│                  │ (Details)(More)│
│                  │─────────────│
│                  │ [Input]  📤 │
└──────────────────┴─────────────┘
```

## 🎨 Design Tokens

### Colors
- Primary: Purple 600-700 (`#9333ea` → `#7e22ce`)
- Text: Gray 900 (`#111827`)
- Muted: Gray 500 (`#6b7280`)
- Background: White (`#ffffff`)
- Border: Gray 200 (`#e5e7eb`)

### Spacing
- Button: `p-4` (16px)
- Drawer padding: `p-4` (16px)
- Suggestion gap: `gap-2` (8px)

### Animation
- Duration: 200-300ms
- Easing: Spring/ease-out
- Hover scale: 1.1

## 🚀 Next Steps After Testing

Once testing is complete:

1. **Gather Feedback**
   - User experience
   - Suggestion quality
   - Performance

2. **Connect Real API**
   - Wire up to backend
   - Enable actual responses
   - Add loading states

3. **Add More Contexts**
   - Dashboard page
   - Projects page
   - Approvals page

4. **Phase 2: Dedicated Chat Page**
   - Full ChatGPT-like interface
   - Session management
   - Chat history

## 📊 Performance Expectations

- **Initial load**: < 100ms (lazy loaded)
- **Animation**: Smooth 60fps
- **Response time**: Depends on API
- **Memory**: < 10MB additional

## 🔗 Related Documentation

- `/CAPEX_CHAT_INTEGRATION.md` - Integration details
- `/SUGGESTION_MODES_IMPLEMENTATION.md` - Suggestion system
- `/packages/design-system/components/chat-drawer/README.md` - Component docs

---

**Happy Testing! 🎉**


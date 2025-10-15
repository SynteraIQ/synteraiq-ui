# 🧪 Feature Flags UI - Live Testing Guide

## ✅ Pre-flight Check
- ✅ Backend running on port 8000
- 🔄 Frontend starting on port 3000...

## 📍 Step-by-Step Testing

### Step 1: Access the Feature Flags Page

1. **Open your browser** to: `http://localhost:3000`

2. **Login** if you're not already logged in

3. **Navigate to Feature Flags** - You have 2 options:

   **Option A - Via Sidebar:**
   - Look at the left sidebar
   - Scroll down to the bottom
   - Click **"Feature Flags"** with the 🚩 Flag icon

   **Option B - Direct URL:**
   - Go to: `http://localhost:3000/{your-account-slug}/admin/feature-flags`
   - Replace `{your-account-slug}` with your actual account slug

---

### Step 2: Verify the Page Layout

You should see:

```
┌─────────────────────────────────────────────────────────┐
│  Feature Flags                    [15/20 Enabled] [🔄 Clear Cache]  │
├─────────────────────────────────────────────────────────┤
│  ℹ️  Changes take effect immediately but may take       │
│     up to 5 minutes to propagate due to caching.       │
├─────────────────────────────────────────────────────────┤
│  🔍 [Search feature flags...]                           │
├─────────────────────────────────────────────────────────┤
│  [All] [🔔 Notifications] [🧠 AI] [⚡ IQ] [🔄 Workflows] [🛡️ Security] [⚙️ Advanced] │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Feature Flag Cards Grid (3 columns)                   │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  📊 Change History (Audit Log)                          │
└─────────────────────────────────────────────────────────┘
```

**✅ Checklist:**
- [ ] Page loads without errors
- [ ] Header shows "Feature Flags" title
- [ ] Badge shows enabled count (e.g., "15/20 Enabled")
- [ ] "Clear Cache" button visible
- [ ] Info alert is displayed
- [ ] Search bar is visible
- [ ] 7 category tabs are displayed
- [ ] Feature flag cards are displayed in a grid

---

### Step 3: Test Basic Navigation

#### A) Test Category Tabs
1. Click **"Notifications"** tab
   - Should show only 3 flags: Email, Slack, SMS
   - All should have blue badges

2. Click **"AI Features"** tab
   - Should show 4 flags: RAG Query, AI Autofill, AI Insights, Vector Search
   - All should have purple badges

3. Click **"IQ Modules"** tab
   - Should show 3 flags: Knowledge IQ, CapEx IQ, Field IQ
   - All should have green badges

4. Click **"All"** tab
   - Should show all flags grouped by category
   - Each category should have a section header

**✅ Checklist:**
- [ ] Tab switching works smoothly
- [ ] Cards filter correctly by category
- [ ] Category badge counts are accurate
- [ ] Colors match categories

#### B) Test Search
1. In the search bar, type: **"email"**
   - Should show only "Email Notifications" card
   - Should happen instantly (no delay)

2. Clear search and type: **"ai"**
   - Should show AI-related flags

3. Clear the search
   - All flags should reappear

**✅ Checklist:**
- [ ] Search filters in real-time
- [ ] Results match the search query
- [ ] Clearing search restores all flags

---

### Step 4: Test Toggling a Feature Flag

#### Test 1: Disable Email Notifications

1. **Find the "Email Notifications" card**
   - Click the "Notifications" tab or search for "email"
   - Look for a card with:
     - Title: "Email Notifications"
     - Description: "Send email notifications for OTP, welcome emails, and alerts"
     - Blue "notifications" badge
     - Toggle switch on the right

2. **Note the current state**
   - Is it showing "● Enabled" (green) or "○ Disabled" (gray)?
   - Is the switch ON or OFF?

3. **Click the toggle switch to DISABLE it** (if currently enabled)
   - A dialog should pop up immediately

4. **Verify the confirmation dialog:**
   ```
   ┌─────────────────────────────────────────────┐
   │  Disable Feature Flag?                   [X]│
   ├─────────────────────────────────────────────┤
   │  You are about to disable                   │
   │  enable_email_notifications.                │
   │  This change will take effect immediately   │
   │  (within 5 minutes due to caching).         │
   │                                             │
   │  Reason (optional)                          │
   │  ┌─────────────────────────────────────┐   │
   │  │ Testing the feature flag UI         │   │
   │  │                                     │   │
   │  └─────────────────────────────────────┘   │
   │                                             │
   │              [Cancel]  [Confirm Disable]    │
   └─────────────────────────────────────────────┘
   ```

5. **In the "Reason" field, type:**
   ```
   Testing the feature flag UI from the admin page
   ```

6. **Click "Confirm Disable"**

7. **Observe the changes:**
   - Toast notification appears: "Feature flag disabled" ✅
   - Card updates:
     - Switch moves to OFF position
     - Status changes to "○ Disabled" (gray)
   - Audit log at the bottom should show a new entry

**✅ Checklist:**
- [ ] Dialog appears when clicking toggle
- [ ] Dialog shows correct action (Enable/Disable)
- [ ] Flag name is displayed in dialog
- [ ] Reason field is editable
- [ ] "Confirm" button works
- [ ] Toast notification appears
- [ ] Card visually updates
- [ ] Switch position changes
- [ ] Status text changes color and text

---

### Step 5: Verify Backend Integration

Now let's verify that the backend actually received the change:

Open a **new terminal** and run:

```bash
curl -s -X POST http://localhost:8000/api/v1/core/otp/send \
  -H "Content-Type: application/json" \
  -d '{"email": "test-ui@example.com", "user_name": "UI Test", "otp_type": "email_verification"}' \
  | python3 -m json.tool
```

**Expected response:**
```json
{
    "success": true,
    "message": "OTP generated (email notifications disabled by feature flag)",
    "expires_in_minutes": 15,
    "otp_type": "email_verification",
    "note": "Email sending skipped due to feature flag"
}
```

**✅ Checklist:**
- [ ] API responds successfully
- [ ] Response includes `"note": "Email sending skipped due to feature flag"`
- [ ] This confirms the flag is actually working!

---

### Step 6: Test Re-enabling the Flag

1. **Go back to the UI**

2. **Click the toggle switch again to ENABLE it**
   - Dialog appears: "Enable Feature Flag?"

3. **Add reason:**
   ```
   Re-enabling after successful UI test
   ```

4. **Click "Confirm Enable"**

5. **Observe:**
   - Toast: "Feature flag enabled" ✅
   - Card updates to "● Enabled" (green)
   - New entry in audit log

6. **Test the backend again:**
   ```bash
   curl -s -X POST http://localhost:8000/api/v1/core/otp/send \
     -H "Content-Type: application/json" \
     -d '{"email": "test-ui2@example.com", "user_name": "UI Test 2", "otp_type": "email_verification"}' \
     | python3 -m json.tool
   ```

   This time it should attempt to send the email (check the response doesn't have the "skipped" note).

**✅ Checklist:**
- [ ] Re-enabling works
- [ ] Card updates correctly
- [ ] Backend reflects the change
- [ ] Audit log shows both enable and disable actions

---

### Step 7: Test the Audit Log

Scroll to the bottom of the page to see the **"Change History"** section.

**You should see entries like:**

```
┌────────────────────────────────────────────────────┐
│  📊 Change History                                 │
│  Showing last 2 changes                            │
├────────────────────────────────────────────────────┤
│  ✅  enable_email_notifications  [enabled]         │
│      Disabled → Enabled                            │
│      "Re-enabling after successful UI test"        │
│      2 minutes ago  by abc12345...                 │
├────────────────────────────────────────────────────┤
│  ❌  enable_email_notifications  [disabled]        │
│      Enabled → Disabled                            │
│      "Testing the feature flag UI from..."         │
│      5 minutes ago  by abc12345...                 │
└────────────────────────────────────────────────────┘
```

**✅ Checklist:**
- [ ] Audit log displays your changes
- [ ] Newest entry is at the top
- [ ] Each entry shows:
  - [ ] Flag name (formatted nicely)
  - [ ] Action badge (enabled/disabled)
  - [ ] Old value → New value
  - [ ] Your reason text (in quotes, italic)
  - [ ] Relative time ("X minutes ago")
  - [ ] User ID (truncated)
- [ ] Icons are color-coded:
  - [ ] Green (✅) for "enabled"
  - [ ] Red (❌) for "disabled"

---

### Step 8: Test Cache Invalidation

1. **Click the "Clear Cache" button** (top right, next to the badge)

2. **Observe:**
   - Button shows a spinning icon while processing
   - Toast appears: "Cache invalidated and flags refreshed"
   - Page data refreshes
   - Button returns to normal

**✅ Checklist:**
- [ ] Button shows loading state
- [ ] Toast notification appears
- [ ] Page data refreshes
- [ ] No errors occur

---

### Step 9: Test Other Features

#### Try These Additional Tests:

**A) Toggle Multiple Flags**
1. Go to "AI Features" tab
2. Toggle "RAG Query" flag
3. Toggle "AI Autofill" flag
4. Check audit log - should show both changes

**B) Test Cancellation**
1. Click any toggle switch
2. Dialog appears
3. Click "Cancel"
4. Verify nothing changes (no toast, card stays the same)

**C) Test Without Reason**
1. Toggle a flag
2. Don't fill in the reason field
3. Click confirm
4. Should still work (reason is optional)

**D) Test Responsive Design**
1. Resize browser window to mobile size (~400px width)
2. Verify:
   - Cards stack in single column
   - Search bar is full width
   - Tabs scroll or stack
   - Dialog is mobile-friendly

**E) Test Dark Mode** (if available)
1. Switch to dark mode in your UI
2. Verify:
   - All text is readable
   - Cards have proper contrast
   - Badges are visible
   - Dialog works in dark mode

---

## 🎯 Success Criteria

Your UI test is successful if:

✅ **Page loads without errors**
✅ **All 20+ feature flags are visible**
✅ **Category filtering works**
✅ **Search works in real-time**
✅ **Toggle switches work with confirmation**
✅ **Toast notifications appear**
✅ **Backend reflects changes (verified via curl)**
✅ **Audit log shows change history**
✅ **Cache invalidation works**
✅ **No console errors in browser**

---

## 🐛 Troubleshooting

### Issue: Page doesn't load
- Check browser console for errors (F12)
- Verify frontend is running: `http://localhost:3000`
- Check you're logged in

### Issue: "Feature Flags" not in sidebar
- Clear browser cache and refresh
- Check you're looking at the bottom of the sidebar
- Try direct URL: `http://localhost:3000/{slug}/admin/feature-flags`

### Issue: Toggle doesn't work
- Check browser console for errors
- Verify backend is running: `curl http://localhost:8000/health`
- Check network tab (F12) for API errors

### Issue: Changes don't persist
- Check Redis is running
- Try "Clear Cache" button
- Wait up to 5 minutes for cache to expire

### Issue: No audit log entries
- Make at least one change to a flag
- Refresh the page
- Check database: Backend logs should show the changes

---

## 📝 Report Your Results

After testing, let me know:
1. ✅ **What worked well?**
2. 🐛 **Any issues or bugs?**
3. 💡 **Any UI/UX improvements?**
4. 🎨 **How does it look?** (Beautiful? Needs tweaking?)

---

**Happy Testing! 🎉**

Remember: You're testing a production-ready admin interface that gives you full control over your application's features!


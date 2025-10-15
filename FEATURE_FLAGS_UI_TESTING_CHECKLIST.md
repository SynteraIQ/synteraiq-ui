# Feature Flags Admin UI - Testing Checklist

## Pre-requisites

- [ ] Backend server is running (`python run_api_gateway.py`)
- [ ] Database migrations are applied (`alembic upgrade head`)
- [ ] Redis is running (for caching)
- [ ] Frontend dev server is running (`npm run dev` in apps/admin)
- [ ] You're logged in as an admin user

## Access & Navigation

- [ ] Navigate to `/{account-slug}/admin/feature-flags`
- [ ] Page loads without errors
- [ ] Sidebar shows "Feature Flags" menu item with Flag icon
- [ ] Header displays "Feature Flags" title
- [ ] Badge shows correct count (e.g., "15/20 Enabled")

## UI Components

### Header Section
- [ ] Title is visible and properly styled
- [ ] Description text is readable
- [ ] Enabled/Total badge is displayed
- [ ] "Clear Cache" button is visible and enabled

### Info Alert
- [ ] Blue info alert is displayed
- [ ] Info icon is visible
- [ ] Text explains caching behavior (5 minutes)

### Search & Filter
- [ ] Search bar is visible
- [ ] Search icon appears inside input (left side)
- [ ] Placeholder text: "Search feature flags..."

### Category Tabs
- [ ] 7 tabs are visible: All, Notifications, AI Features, IQ Modules, Workflows, Security, Advanced
- [ ] Each tab shows icon and count badge
- [ ] Active tab is highlighted
- [ ] Tab switching works smoothly

## Feature Flag Cards

### Card Display
- [ ] Cards are displayed in a grid (3 columns on desktop)
- [ ] Each card has a shadow and hover effect
- [ ] Flag name is displayed (without "enable_" prefix, formatted nicely)
- [ ] Description is visible and readable
- [ ] Category badge is displayed with appropriate color
- [ ] Status indicator shows "● Enabled" or "○ Disabled"
- [ ] Toggle switch is visible and positioned on the right

### Card Categories & Colors
- [ ] **Notifications**: Blue badge
- [ ] **AI Features**: Purple badge
- [ ] **IQ Modules**: Green badge
- [ ] **Workflows**: Yellow badge
- [ ] **Security**: Red badge
- [ ] **Advanced**: Gray badge

## Functionality Testing

### Toggle Feature Flag

#### Enable a Flag
- [ ] Click switch to enable a disabled flag
- [ ] Confirmation dialog appears
- [ ] Dialog shows correct action: "Enable Feature Flag?"
- [ ] Flag name is bold in the dialog
- [ ] "Reason" textarea is available (optional)
- [ ] "Cancel" button works (closes dialog, no change)
- [ ] "Confirm Enable" button is visible
- [ ] Click "Confirm Enable"
- [ ] Toast notification appears: "Feature flag enabled"
- [ ] Card updates to show "Enabled" status
- [ ] Switch toggles to ON position
- [ ] Status indicator changes to "● Enabled" (green)

#### Disable a Flag
- [ ] Click switch to disable an enabled flag
- [ ] Confirmation dialog appears
- [ ] Dialog shows "Disable Feature Flag?"
- [ ] Add a reason: "Testing disable functionality"
- [ ] Click "Confirm Disable"
- [ ] Toast notification: "Feature flag disabled"
- [ ] Card updates to "Disabled" status
- [ ] Switch toggles to OFF position
- [ ] Status indicator changes to "○ Disabled" (gray)

#### Toggle with Reason
- [ ] Toggle a flag
- [ ] Add reason: "Testing audit log with detailed reason"
- [ ] Confirm the change
- [ ] Verify reason appears in audit log (check later)

### Search Functionality
- [ ] Type "email" in search bar
- [ ] Only email-related flags appear
- [ ] Cards filter in real-time (no delay)
- [ ] Count updates in tabs and badge
- [ ] Clear search
- [ ] All flags reappear

### Category Filtering
- [ ] Click "Notifications" tab
- [ ] Only notification flags appear (Email, Slack, SMS)
- [ ] Card count matches tab badge
- [ ] Click "AI Features" tab
- [ ] Only AI flags appear (RAG, Autofill, Insights, Vector Search)
- [ ] Click "All" tab
- [ ] All categories are displayed grouped together
- [ ] Each category has a section header with icon

### Cache Management
- [ ] Click "Clear Cache" button
- [ ] Button shows loading spinner
- [ ] Toast notification: "Cache invalidated and flags refreshed"
- [ ] Page data refreshes
- [ ] Button returns to normal state

## Audit Log

### Display
- [ ] Audit log card is visible at bottom
- [ ] Title: "Change History" with Activity icon
- [ ] Shows "Showing last X changes"
- [ ] Log entries are displayed in reverse chronological order (newest first)

### Audit Entry Content
- [ ] Each entry shows:
  - [ ] Flag name (formatted nicely)
  - [ ] Action badge (enabled/disabled/created/deleted)
  - [ ] Old value → New value (if applicable)
  - [ ] Change reason (in quotes, italic) if provided
  - [ ] Timestamp in relative format ("2 minutes ago")
  - [ ] User ID (if available, truncated)

### Audit Entry Styling
- [ ] **Created/Enabled**: Green icon and background
- [ ] **Disabled/Deleted**: Red icon and background
- [ ] **Updated**: Blue icon and background
- [ ] Icons match actions (Plus, Check, X, Trash)
- [ ] Each entry has a bottom border
- [ ] Scrollable area for long lists

## Responsive Design

### Desktop (1920px)
- [ ] 3-column grid for cards
- [ ] Full sidebar visible
- [ ] All tab labels fully visible
- [ ] No horizontal scrolling

### Tablet (768px)
- [ ] 2-column grid for cards
- [ ] Sidebar collapsible
- [ ] Tab labels abbreviated or wrapped
- [ ] Search bar full width

### Mobile (375px)
- [ ] 1-column grid for cards
- [ ] Sidebar hidden by default (hamburger menu)
- [ ] Tabs stack or scroll horizontally
- [ ] Touch-friendly toggle switches
- [ ] Dialog takes full screen

## Dark Mode

- [ ] Switch to dark mode
- [ ] Cards adapt to dark theme
- [ ] Text remains readable
- [ ] Badges adjust colors appropriately
- [ ] Borders and shadows are visible
- [ ] Switch back to light mode
- [ ] Everything looks correct in light mode

## Error Handling

### Network Error
- [ ] Stop the backend server
- [ ] Try to toggle a flag
- [ ] Error toast appears: "Failed to update feature flag"
- [ ] Card remains in original state
- [ ] Page doesn't crash

### Invalid Flag
- [ ] (Requires backend modification to test)
- [ ] Submit an invalid flag name via API
- [ ] Error is handled gracefully
- [ ] User sees meaningful error message

## Performance

### Load Time
- [ ] Page loads in < 2 seconds
- [ ] Skeleton loaders appear during loading
- [ ] No layout shift when data loads

### Toggle Speed
- [ ] Toggle action completes in < 1 second
- [ ] UI is responsive during update
- [ ] No race conditions with multiple toggles

### Search Performance
- [ ] Search filters instantly (no lag)
- [ ] Smooth scrolling
- [ ] No frame drops

## Accessibility

- [ ] Tab navigation works
- [ ] Focus indicators are visible
- [ ] ARIA labels are present
- [ ] Screen reader compatibility (if available)
- [ ] Keyboard shortcuts work (if implemented)

## Integration Testing

### End-to-End Flow
1. [ ] Disable "Email Notifications" flag
2. [ ] Add reason: "Testing email sending"
3. [ ] Confirm change
4. [ ] Verify in audit log
5. [ ] Test OTP endpoint (should skip email)
   ```bash
   curl -X POST http://localhost:8000/api/v1/core/otp/send \
     -H "Content-Type: application/json" \
     -d '{"email": "test@example.com", "user_name": "Test", "otp_type": "email_verification"}'
   ```
6. [ ] Verify response has "note": "Email sending skipped"
7. [ ] Enable "Email Notifications" flag
8. [ ] Clear cache
9. [ ] Test OTP endpoint again
10. [ ] Verify email would be sent (check logs)

### Audit Trail Verification
1. [ ] Make 3-5 flag changes with reasons
2. [ ] Check audit log displays all changes
3. [ ] Verify order is correct (newest first)
4. [ ] Verify reasons are displayed
5. [ ] Verify timestamps are relative

## Browser Compatibility

- [ ] **Chrome**: All features work
- [ ] **Firefox**: All features work
- [ ] **Safari**: All features work
- [ ] **Edge**: All features work

## Known Issues / Edge Cases

- [ ] Very long flag descriptions wrap properly
- [ ] Very long reasons in audit log wrap properly
- [ ] Empty audit log shows helpful message
- [ ] No flags scenario (if applicable)
- [ ] Simultaneous toggles by multiple admins
- [ ] Cache expiry behavior (wait 5 minutes, verify cache refresh)

## Final Checks

- [ ] No console errors in browser
- [ ] No warnings in browser console
- [ ] No backend errors in logs
- [ ] All API calls return 200 status
- [ ] React Query dev tools show correct cache state
- [ ] Data persistence: refresh page, verify flag states remain

## Sign-off

- **Tester Name**: ___________________
- **Date**: ___________________
- **Build Version**: ___________________
- **Notes**: 
  ```
  
  
  
  ```

## Bugs Found

| # | Description | Severity | Status |
|---|-------------|----------|--------|
| 1 |             |          |        |
| 2 |             |          |        |
| 3 |             |          |        |

---

**Test Result**: ☐ Pass  ☐ Fail  ☐ Pass with Minor Issues

**Overall Notes**:
```


```


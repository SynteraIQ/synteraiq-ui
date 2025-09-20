# SynteraIQ Admin - QA Test Cases

## Test Environment Setup
- **Base URL:** `http://localhost:3000`
- **Test Account Slug:** `beezops` (or your configured account)
- **Browser:** Chrome, Firefox, Safari, Edge
- **Screen Resolutions:** Desktop (1920x1080), Tablet (768x1024), Mobile (375x667)

---

## 1. ACCOUNT MODULE TEST CASES

### 1.1 Account Landing Page
**URL:** `/{slug}`

#### TC-ACC-001: Landing Page Access Control
- **Objective:** Verify role-based access to ProductIQs
- **Test Steps:**
  1. Login with different user roles (Admin, SME, Operator)
  2. Navigate to account landing page
  3. Verify only accessible ProductIQs are displayed
  4. Check auto-redirect for users with specific permissions (e.g., `capex.project.upload` → AOP page)
- **Expected Results:**
  - Users see only ProductIQs they have access to
  - Auto-redirect works for specific permissions
  - No error messages or broken states

#### TC-ACC-002: ProductIQ Navigation
- **Objective:** Test navigation to different ProductIQs
- **Test Steps:**
  1. Click on each available ProductIQ card
  2. Verify correct navigation to respective modules
  3. Test back navigation from each module
- **Expected Results:**
  - Correct navigation to Finance, Knowledge, Workspace modules
  - Back button returns to landing page
  - No broken links or 404 errors

#### TC-ACC-003: Responsive Design
- **Objective:** Verify responsive behavior across devices
- **Test Steps:**
  1. Test on desktop, tablet, and mobile viewports
  2. Check card layout and spacing
  3. Verify text readability and icon scaling
- **Expected Results:**
  - Cards adapt to screen size appropriately
  - Text remains readable at all breakpoints
  - No horizontal scrolling on mobile

### 1.2 Account Navigation & Breadcrumbs
**URL:** All account pages

#### TC-ACC-004: Smart Navigation
- **Objective:** Test breadcrumb navigation system
- **Test Steps:**
  1. Navigate through nested pages (Account → Finance → CapEx → Projects)
  2. Click on breadcrumb items to navigate back
  3. Test browser back/forward buttons
  4. Verify breadcrumb labels (no "IQ" suffix)
- **Expected Results:**
  - Breadcrumbs show correct hierarchy
  - Clickable breadcrumb navigation works
  - Account slug displays properly (no duplication)
  - Clean labels without "IQ" suffix

#### TC-ACC-005: Workspace Context Bar
- **Objective:** Test workspace/department context display
- **Test Steps:**
  1. Login with user having multiple workspaces
  2. Navigate to any page with HeaderWithContext
  3. Verify context bar appears below breadcrumbs
  4. Test workspace switcher dropdown
  5. Test department switcher dropdown
  6. Switch between workspaces and verify persistence
- **Expected Results:**
  - Context bar shows with blue workspace, amber department colors
  - Switchers only appear when user has multiple options
  - Single workspace/department shows as static labels
  - Selection persists across page navigation

---

## 2. WORKSPACE MODULE TEST CASES

### 2.1 Workspace List View
**URL:** `/{slug}/workspaces`

#### TC-WS-001: Workspace List Display
- **Objective:** Verify workspace list functionality
- **Test Steps:**
  1. Navigate to workspaces page
  2. Verify list loads with pagination
  3. Test search functionality
  4. Check workspace details display
  5. Verify "Create Workspace" button visibility based on permissions
- **Expected Results:**
  - Workspaces load correctly with pagination
  - Search filters results in real-time
  - Only users with create permissions see "Create Workspace" button
  - Clean UI without greeting message

#### TC-WS-002: Workspace CRUD Operations
- **Objective:** Test workspace creation, editing, and management
- **Test Steps:**
  1. Click "Create Workspace" button
  2. Fill in workspace details (name, description, domain)
  3. Submit form and verify creation
  4. Edit existing workspace
  5. Test workspace activation/deactivation
  6. Verify workspace deletion (if permitted)
- **Expected Results:**
  - Form validation works correctly
  - Success/error messages display appropriately
  - Changes reflect immediately in list
  - Proper permission checks for each operation

#### TC-WS-003: Workspace Search and Filtering
- **Objective:** Test search and filter functionality
- **Test Steps:**
  1. Use search bar to find specific workspaces
  2. Test partial name matches
  3. Test case-insensitive search
  4. Clear search and verify all results return
  5. Test pagination with search results
- **Expected Results:**
  - Search returns relevant results
  - Pagination works with filtered results
  - Clear search restores full list
  - No performance issues with large datasets

### 2.2 Workspace Creation & Editing
**URL:** `/{slug}/workspaces` (Create/Edit views)

#### TC-WS-004: Create Workspace Form
- **Objective:** Test workspace creation form
- **Test Steps:**
  1. Access create workspace form
  2. Test required field validation
  3. Test invalid input handling
  4. Submit valid workspace data
  5. Verify form reset after successful creation
- **Expected Results:**
  - Required fields show validation errors
  - Invalid inputs (special characters, length) handled properly
  - Successful creation shows confirmation
  - Form resets to empty state

#### TC-WS-005: Edit Workspace Form
- **Objective:** Test workspace editing functionality
- **Test Steps:**
  1. Select workspace to edit
  2. Verify form pre-populates with existing data
  3. Modify workspace details
  4. Test cancel operation
  5. Submit changes and verify updates
- **Expected Results:**
  - Form loads with current workspace data
  - Changes save correctly
  - Cancel operation discards changes
  - Updated data reflects in workspace list

### 2.3 Workspace Context Integration
**URL:** All pages with workspace context

#### TC-WS-006: Workspace Context Switching
- **Objective:** Test workspace context functionality
- **Test Steps:**
  1. Navigate to pages with workspace context bar
  2. Switch between available workspaces
  3. Verify context persists across navigation
  4. Test localStorage persistence
  5. Test with single workspace (no switcher)
- **Expected Results:**
  - Workspace switching works smoothly
  - Context persists across page reloads
  - Single workspace shows as static label
  - No switcher when user has only one workspace

---

## 3. GOVERNANCE MODULE TEST CASES

### 3.1 Users Management
**URL:** `/{slug}/account/governance/users`

#### TC-GOV-001: User List Display
- **Objective:** Test user list and management interface
- **Test Steps:**
  1. Navigate to users management page
  2. Verify user list loads with pagination
  3. Test user search functionality
  4. Check user role display
  5. Verify action buttons based on permissions
- **Expected Results:**
  - Users load with correct pagination
  - Search filters by name, email, role
  - Role information displays correctly
  - Action buttons respect user permissions

#### TC-GOV-002: User Invitation
- **Objective:** Test user invitation process
- **Test Steps:**
  1. Click "Invite User" button
  2. Fill invitation form (email, name, role)
  3. Select workspace and department assignments
  4. Submit invitation
  5. Verify invitation status
- **Expected Results:**
  - Form validation prevents invalid emails
  - Role selection works correctly
  - Workspace/department assignment functions
  - Invitation sends successfully

#### TC-GOV-003: User Role Management
- **Objective:** Test user role assignment and updates
- **Test Steps:**
  1. Select user to edit roles
  2. Modify role assignments
  3. Test multiple role selection
  4. Save changes and verify updates
  5. Test role-based permission changes
- **Expected Results:**
  - Role changes save correctly
  - Multiple roles can be assigned
  - Permission changes take effect immediately
  - UI updates reflect new roles

### 3.2 Departments Management
**URL:** `/{slug}/account/governance/departments`

#### TC-GOV-004: Department List & CRUD
- **Objective:** Test department management functionality
- **Test Steps:**
  1. Navigate to departments page
  2. Verify department list loads
  3. Create new department
  4. Edit existing department
  5. Test department activation/deactivation
  6. Verify department hierarchy (if applicable)
- **Expected Results:**
  - Department list displays correctly
  - CRUD operations work properly
  - Form validation prevents invalid data
  - Hierarchy relationships maintain integrity

#### TC-GOV-005: Department Assignment
- **Objective:** Test user-department assignments
- **Test Steps:**
  1. Assign users to departments
  2. Test bulk assignment operations
  3. Remove users from departments
  4. Verify assignment in user profiles
  5. Test department-based access control
- **Expected Results:**
  - User assignments save correctly
  - Bulk operations complete successfully
  - Assignment removal works properly
  - Access control respects department assignments

### 3.3 Roles & Permissions
**URL:** `/{slug}/account/governance/roles`

#### TC-GOV-006: Role Management
- **Objective:** Test role creation and permission assignment
- **Test Steps:**
  1. Navigate to roles management
  2. Create custom role
  3. Assign permissions to role
  4. Test permission inheritance
  5. Modify existing role permissions
  6. Delete role and verify user updates
- **Expected Results:**
  - Custom roles create successfully
  - Permission assignment works correctly
  - Changes reflect in user access
  - Role deletion updates affected users

#### TC-GOV-007: Permission Matrix
- **Objective:** Test permission system functionality
- **Test Steps:**
  1. Verify permission categories display
  2. Test permission selection interface
  3. Check permission conflicts resolution
  4. Test inherited vs direct permissions
  5. Verify permission audit trail
- **Expected Results:**
  - Permission interface is intuitive
  - Conflicts resolve appropriately
  - Inheritance rules work correctly
  - Audit trail tracks changes

---

## 4. CROSS-MODULE INTEGRATION TESTS

### 4.1 Navigation Integration
**URL:** All modules

#### TC-INT-001: Inter-Module Navigation
- **Objective:** Test navigation between Account, Workspace, and Governance
- **Test Steps:**
  1. Navigate from Account to Workspace module
  2. Navigate from Workspace to Governance
  3. Use breadcrumbs to navigate back
  4. Test deep linking to specific pages
  5. Verify state preservation across modules
- **Expected Results:**
  - Smooth navigation between modules
  - Breadcrumbs work consistently
  - Deep links load correct pages
  - User context preserves across modules

### 4.2 Permission Integration
**URL:** All protected pages

#### TC-INT-002: Cross-Module Permissions
- **Objective:** Test permission enforcement across modules
- **Test Steps:**
  1. Login with limited permissions
  2. Attempt to access restricted pages
  3. Verify appropriate error/redirect handling
  4. Test permission changes take effect
  5. Verify consistent permission UI
- **Expected Results:**
  - Access control works consistently
  - Appropriate error messages show
  - Permission changes apply immediately
  - UI reflects user permissions correctly

---

## 5. PERFORMANCE & USABILITY TESTS

### 5.1 Performance Tests

#### TC-PERF-001: Page Load Performance
- **Test Steps:**
  1. Measure initial page load times
  2. Test with large datasets (1000+ users, workspaces)
  3. Verify pagination performance
  4. Test search responsiveness
- **Expected Results:**
  - Pages load within 3 seconds
  - Pagination handles large datasets smoothly
  - Search returns results within 1 second

#### TC-PERF-002: API Response Times
- **Test Steps:**
  1. Monitor API response times during CRUD operations
  2. Test concurrent user operations
  3. Verify loading states display appropriately
- **Expected Results:**
  - API responses within 2 seconds
  - Loading states prevent user confusion
  - No timeout errors under normal load

### 5.2 Usability Tests

#### TC-UX-001: User Experience Flow
- **Test Steps:**
  1. Complete full user journey (invite → onboard → assign roles)
  2. Test workspace creation and user assignment
  3. Verify intuitive navigation patterns
  4. Test error recovery scenarios
- **Expected Results:**
  - Logical flow without confusion
  - Clear error messages and recovery options
  - Consistent UI patterns across modules

---

## 6. BROWSER & DEVICE COMPATIBILITY

### 6.1 Browser Testing
- **Browsers:** Chrome, Firefox, Safari, Edge
- **Test All Features:** Account, Workspace, Governance modules
- **Verify:** UI consistency, functionality, performance

### 6.2 Responsive Testing
- **Devices:** Desktop, Tablet, Mobile
- **Test Areas:**
  - Layout adaptation
  - Touch interactions (mobile/tablet)
  - Navigation usability
  - Form interactions

---

## 7. REGRESSION TEST CHECKLIST

Before each release, verify:
- [ ] Role-based landing page access works
- [ ] Workspace context bar displays correctly
- [ ] All CRUD operations function properly
- [ ] Search and filtering work across modules
- [ ] Permission enforcement is consistent
- [ ] Navigation and breadcrumbs work correctly
- [ ] Forms validate and save properly
- [ ] Error handling displays appropriate messages
- [ ] Responsive design works on all devices
- [ ] API integrations function correctly

---

## TEST DATA REQUIREMENTS

### Users
- Admin user with all permissions
- SME user with limited permissions
- Operator user with minimal permissions
- Users with single/multiple workspace access

### Workspaces
- Active and inactive workspaces
- Workspaces with multiple departments
- Workspaces with different domain configurations

### Departments
- Various department hierarchies
- Active and inactive departments
- Departments with user assignments

This comprehensive test suite covers all major functionality areas and should provide thorough coverage for QA testing.
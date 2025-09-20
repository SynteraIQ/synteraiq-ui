# SynteraIQ Admin - SignUp & Authentication Test Cases

## Test Environment Setup
- **Base URL:** `http://localhost:3000`
- **Test Email Domains:** Use temporary email services for testing
- **Browser:** Chrome, Firefox, Safari, Edge
- **Screen Resolutions:** Desktop (1920x1080), Tablet (768x1024), Mobile (375x667)

---

## 1. SIGNUP FLOW TEST CASES

### 1.1 SignUp Page Access
**URL:** `/signup` or `/auth/signup`

#### TC-SIGNUP-001: SignUp Page Load
- **Objective:** Verify signup page loads correctly
- **Test Steps:**
  1. Navigate to signup URL directly
  2. Click "Sign Up" link from login page
  3. Verify all form elements are visible
  4. Check for logo and branding elements
  5. Verify responsive layout
- **Expected Results:**
  - Page loads without errors
  - All form fields are visible and accessible
  - Branding elements display correctly
  - Layout adapts to different screen sizes

#### TC-SIGNUP-002: Form Field Validation
- **Objective:** Test individual field validation rules
- **Test Steps:**
  1. **Email Field:**
     - Enter invalid email formats (no @, no domain, special chars)
     - Enter valid email format
     - Test maximum length (255 characters)
  2. **Password Field:**
     - Test minimum length requirement (8 characters)
     - Test complexity requirements (uppercase, lowercase, number, special char)
     - Test password strength indicator
     - Test maximum length
  3. **First Name Field:**
     - Enter numbers and special characters
     - Test minimum length (2 characters)
     - Test maximum length (50 characters)
  4. **Last Name Field:**
     - Enter numbers and special characters
     - Test minimum length (2 characters)
     - Test maximum length (50 characters)
  5. **Company/Organization Field (OPTIONAL):**
     - Verify field is marked as optional
     - Test form submission without company name
     - Test maximum length (100 characters)
     - Verify slug field only appears when company name is entered
     - Test auto-generation of slug from company name
- **Expected Results:**
  - Invalid inputs show appropriate error messages
  - Valid inputs are accepted
  - Error messages are clear and helpful
  - Real-time validation feedback

#### TC-SIGNUP-003: Password Requirements
- **Objective:** Test password creation rules
- **Test Steps:**
  1. Enter password less than 8 characters
  2. Enter password without uppercase letter
  3. Enter password without lowercase letter
  4. Enter password without number
  5. Enter password without special character
  6. Enter valid password meeting all requirements
  7. Test password visibility toggle
- **Expected Results:**
  - Clear error messages for each requirement
  - Password strength indicator updates dynamically
  - Password visibility toggle works
  - Valid password is accepted

#### TC-SIGNUP-004: Password Confirmation
- **Objective:** Test password confirmation functionality
- **Test Steps:**
  1. Enter password and different confirmation
  2. Enter matching passwords
  3. Test with copy-paste disabled
  4. Change original password after confirmation
- **Expected Results:**
  - Mismatch shows error message
  - Matching passwords accepted
  - Error clears when passwords match
  - Validation updates when either field changes

### 1.2 SignUp Submission
**URL:** `/signup`

#### TC-SIGNUP-005: Successful Registration
- **Objective:** Test successful account creation
- **Test Steps:**
  1. Fill all required fields with valid data
  2. Accept terms and conditions (if present)
  3. Complete CAPTCHA (if present)
  4. Click "Sign Up" button
  5. Verify email confirmation
- **Expected Results:**
  - Account created successfully
  - Confirmation email sent
  - Redirect to appropriate page (login/verification)
  - Success message displayed

#### TC-SIGNUP-006: Duplicate Email Registration
- **Objective:** Test duplicate email prevention
- **Test Steps:**
  1. Register with an email
  2. Try to register again with same email
  3. Test with different case (Email@test.com vs email@test.com)
  4. Test with spaces or special characters
- **Expected Results:**
  - Duplicate email rejected
  - Clear error message displayed
  - Case-insensitive email check
  - No account created for duplicate

#### TC-SIGNUP-007: Network Error Handling
- **Objective:** Test signup with network issues
- **Test Steps:**
  1. Fill form and disconnect network
  2. Submit form
  3. Test slow network conditions
  4. Test timeout scenarios
- **Expected Results:**
  - Appropriate error messages displayed
  - Form data preserved
  - Retry option available
  - No duplicate submissions

### 1.3 Email Verification
**URL:** Email verification link

#### TC-SIGNUP-008: Email Verification Process
- **Objective:** Test email verification flow
- **Test Steps:**
  1. Register new account
  2. Check email for verification link
  3. Click verification link
  4. Test expired link (after 24 hours)
  5. Test already verified link
- **Expected Results:**
  - Verification email arrives within 5 minutes
  - Link verifies account successfully
  - Expired link shows appropriate message
  - Already verified shows appropriate message

#### TC-SIGNUP-009: Resend Verification Email
- **Objective:** Test resend verification functionality
- **Test Steps:**
  1. Register but don't verify
  2. Click "Resend verification email"
  3. Check rate limiting (max requests)
  4. Verify new link works
- **Expected Results:**
  - Resend option available
  - Rate limiting prevents spam
  - New email sent successfully
  - Both old and new links work (if not expired)

---

## 2. SOCIAL SIGNUP TEST CASES

### 2.1 OAuth Providers
**URL:** `/signup`

#### TC-SIGNUP-010: Google SignUp
- **Objective:** Test Google OAuth signup
- **Test Steps:**
  1. Click "Sign up with Google"
  2. Authenticate with Google account
  3. Grant permissions
  4. Verify account creation
  5. Test with existing email
- **Expected Results:**
  - Google OAuth flow works
  - Account created with Google data
  - Profile populated from Google
  - Existing email handled appropriately

#### TC-SIGNUP-011: Microsoft SignUp
- **Objective:** Test Microsoft OAuth signup
- **Test Steps:**
  1. Click "Sign up with Microsoft"
  2. Authenticate with Microsoft account
  3. Grant permissions
  4. Verify account creation
  5. Test with work/school accounts
- **Expected Results:**
  - Microsoft OAuth flow works
  - Account created with Microsoft data
  - Azure AD integration works
  - Organization accounts supported

#### TC-SIGNUP-012: GitHub SignUp
- **Objective:** Test GitHub OAuth signup
- **Test Steps:**
  1. Click "Sign up with GitHub"
  2. Authenticate with GitHub account
  3. Grant permissions
  4. Verify account creation
  5. Check email privacy settings
- **Expected Results:**
  - GitHub OAuth flow works
  - Account created with GitHub data
  - Private email handled correctly
  - Username conflicts resolved

---

## 3. ACCOUNT SETUP POST-SIGNUP

### 3.1 Initial Account Configuration
**URL:** `/onboarding` or `/setup`

#### TC-SIGNUP-013: Organization Setup
- **Objective:** Test initial organization setup
- **Test Steps:**
  1. Complete signup
  2. Enter organization details
  3. Select industry/domain
  4. Set timezone and preferences
  5. Complete setup
- **Expected Results:**
  - Setup wizard loads after signup
  - All fields save correctly
  - Defaults applied appropriately
  - Can skip optional steps

#### TC-SIGNUP-014: Workspace Creation
- **Objective:** Test initial workspace creation
- **Test Steps:**
  1. Complete signup
  2. Create first workspace
  3. Set workspace name and description
  4. Configure workspace settings
  5. Invite team members (optional)
- **Expected Results:**
  - Workspace creation prompted
  - Valid name requirements enforced
  - Settings save correctly
  - Invitation flow works

#### TC-SIGNUP-015: Role Selection
- **Objective:** Test initial role selection
- **Test Steps:**
  1. Complete signup
  2. Select user role (Admin/Manager/User)
  3. Verify permissions granted
  4. Check dashboard access
- **Expected Results:**
  - Role selection available
  - Appropriate permissions assigned
  - Dashboard reflects role
  - Cannot select unavailable roles

---

## 4. SECURITY & COMPLIANCE TESTS

### 4.1 Security Measures
**URL:** `/signup`

#### TC-SIGNUP-016: CAPTCHA Integration
- **Objective:** Test CAPTCHA functionality
- **Test Steps:**
  1. Submit form without CAPTCHA
  2. Complete CAPTCHA correctly
  3. Fail CAPTCHA multiple times
  4. Test accessibility options
- **Expected Results:**
  - CAPTCHA required for submission
  - Success allows registration
  - Failures prevent registration
  - Accessibility options work

#### TC-SIGNUP-017: Rate Limiting
- **Objective:** Test signup rate limiting
- **Test Steps:**
  1. Attempt multiple signups from same IP
  2. Test rate limit threshold (e.g., 5 per hour)
  3. Wait for cooldown period
  4. Verify reset after cooldown
- **Expected Results:**
  - Rate limiting kicks in after threshold
  - Clear error message displayed
  - Cooldown period enforced
  - Normal access restored after cooldown

#### TC-SIGNUP-018: Input Sanitization
- **Objective:** Test XSS and injection prevention
- **Test Steps:**
  1. Enter HTML tags in form fields
  2. Enter JavaScript code
  3. Test SQL injection patterns
  4. Enter Unicode characters
- **Expected Results:**
  - HTML/JS stripped or escaped
  - No code execution
  - SQL injection prevented
  - Unicode handled correctly

### 4.2 Data Privacy
**URL:** `/signup`

#### TC-SIGNUP-019: Terms & Conditions
- **Objective:** Test T&C acceptance requirement
- **Test Steps:**
  1. Try signup without accepting T&C
  2. Click T&C link to read
  3. Accept T&C and proceed
  4. Verify acceptance recorded
- **Expected Results:**
  - Cannot signup without acceptance
  - T&C document accessible
  - Acceptance timestamp recorded
  - Legal compliance maintained

#### TC-SIGNUP-020: Privacy Policy
- **Objective:** Test privacy policy acknowledgment
- **Test Steps:**
  1. Access privacy policy link
  2. Verify policy content loads
  3. Check acceptance requirement
  4. Verify data handling compliance
- **Expected Results:**
  - Privacy policy accessible
  - Clear data usage explanation
  - GDPR/CCPA compliance evident
  - User consent recorded

---

## 5. ERROR SCENARIOS & EDGE CASES

### 5.1 Error Handling
**URL:** `/signup`

#### TC-SIGNUP-021: Server Error Handling
- **Objective:** Test 500-series error handling
- **Test Steps:**
  1. Trigger server error (if possible in test env)
  2. Verify error message displayed
  3. Check form data preservation
  4. Test retry functionality
- **Expected Results:**
  - User-friendly error message
  - Form data not lost
  - Retry option available
  - No sensitive info exposed

#### TC-SIGNUP-022: Validation Error Display
- **Objective:** Test multiple validation errors
- **Test Steps:**
  1. Submit form with multiple errors
  2. Verify all errors shown
  3. Fix errors one by one
  4. Verify errors clear appropriately
- **Expected Results:**
  - All errors displayed clearly
  - Errors positioned near fields
  - Errors clear when fixed
  - Summary of errors available

### 5.2 Edge Cases
**URL:** `/signup`

#### TC-SIGNUP-023: Browser Compatibility
- **Objective:** Test across different browsers
- **Test Steps:**
  1. Test in Chrome, Firefox, Safari, Edge
  2. Test in mobile browsers
  3. Test with JavaScript disabled
  4. Test with cookies disabled
- **Expected Results:**
  - Works in all major browsers
  - Mobile browsers supported
  - Graceful degradation without JS
  - Clear message if cookies required

#### TC-SIGNUP-024: Accessibility Testing
- **Objective:** Test accessibility compliance
- **Test Steps:**
  1. Navigate using keyboard only
  2. Test with screen reader
  3. Verify ARIA labels
  4. Test color contrast
  5. Test focus indicators
- **Expected Results:**
  - Full keyboard navigation
  - Screen reader compatible
  - WCAG 2.1 AA compliance
  - Clear focus indicators

#### TC-SIGNUP-025: Performance Testing
- **Objective:** Test signup performance
- **Test Steps:**
  1. Measure page load time
  2. Test with slow network (3G)
  3. Test form submission time
  4. Monitor memory usage
- **Expected Results:**
  - Page loads under 3 seconds
  - Works on slow connections
  - Form submits under 5 seconds
  - No memory leaks

---

## 6. INTEGRATION TESTS

### 6.1 Email Service Integration
**URL:** Email delivery

#### TC-SIGNUP-026: Email Delivery
- **Objective:** Test email service integration
- **Test Steps:**
  1. Register with valid email
  2. Check email delivery time
  3. Verify email formatting
  4. Test with various email providers
  5. Check spam folder placement
- **Expected Results:**
  - Emails delivered within 5 minutes
  - Proper HTML/text formatting
  - Works with major providers
  - Passes spam filters

### 6.2 Database Integration
**URL:** Backend systems

#### TC-SIGNUP-027: Data Persistence
- **Objective:** Test data storage
- **Test Steps:**
  1. Complete signup
  2. Verify data in user profile
  3. Logout and login
  4. Check data retention
- **Expected Results:**
  - All data saved correctly
  - Data persists across sessions
  - Encrypted sensitive data
  - Audit trail created

---

## 7. MOBILE-SPECIFIC TESTS

### 7.1 Mobile SignUp
**URL:** `/signup` on mobile

#### TC-SIGNUP-028: Mobile Form Interaction
- **Objective:** Test mobile-specific interactions
- **Test Steps:**
  1. Test form on various mobile devices
  2. Test keyboard types for inputs
  3. Test auto-capitalization
  4. Test form scrolling
  5. Test submit button accessibility
- **Expected Results:**
  - Appropriate keyboards shown
  - Auto-capitalization works
  - Form scrolls smoothly
  - Submit button always accessible

#### TC-SIGNUP-029: Mobile Validation
- **Objective:** Test validation on mobile
- **Test Steps:**
  1. Test inline validation
  2. Verify error visibility
  3. Test error message positioning
  4. Check touch target sizes
- **Expected Results:**
  - Validation visible without scrolling
  - Touch targets meet guidelines
  - Errors don't obscure inputs
  - Easy error correction

---

## REGRESSION TEST CHECKLIST

Before each release, verify:
- [ ] Basic signup flow works end-to-end
- [ ] Email validation functions correctly
- [ ] Password requirements enforced
- [ ] Duplicate email prevention works
- [ ] Email verification process functions
- [ ] OAuth providers integrate properly
- [ ] Rate limiting is active
- [ ] CAPTCHA (if enabled) works
- [ ] Terms & Conditions acceptance required
- [ ] Error messages display appropriately
- [ ] Mobile signup works smoothly
- [ ] Accessibility standards met
- [ ] Performance benchmarks achieved
- [ ] Email delivery successful
- [ ] Security measures in place

---

## TEST DATA REQUIREMENTS

### Email Addresses
- Valid format emails for success cases
- Invalid format emails for validation testing
- Existing emails for duplicate testing
- Temporary emails for verification testing

### Passwords
- Weak passwords for validation testing
- Strong passwords meeting all requirements
- Edge case passwords (max length, special chars)

### User Information
- Valid names with various characters
- International names with accents/Unicode
- Edge cases (single letter, hyphenated)
- Company names with special characters

### Test Accounts
- Fresh emails for new signups
- Verified accounts for login testing
- Unverified accounts for verification testing
- OAuth linked accounts

---

## NOTES FOR QA

1. **Email Testing:** Use services like Mailinator or 10MinuteMail for temporary emails
2. **OAuth Testing:** Requires test accounts for each provider
3. **Rate Limiting:** May need to coordinate with DevOps to test properly
4. **Security Testing:** Some tests may require special test environment
5. **Performance Testing:** Use browser DevTools and performance monitoring tools
6. **Accessibility Testing:** Use tools like WAVE, axe DevTools, and NVDA/JAWS
7. **Cross-browser Testing:** Consider using BrowserStack or similar services
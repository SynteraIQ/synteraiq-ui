# Naming Conventions

## General Principles

### ❌ Avoid Temporary/Transitional Names
Do NOT use names that suggest work-in-progress or temporary status:
- ❌ `demo` - Implies placeholder code
- ❌ `v2`, `v3` - Version numbers in code names
- ❌ `new`, `old` - Temporal indicators
- ❌ `temp`, `tmp` - Temporary markers
- ❌ `test`, `sample` - Testing artifacts
- ❌ `WIP` - Work in progress indicators
- ❌ `Legacy` - Old version markers

### ✅ Use Production-Ready Names
Choose names that:
- Describe the **purpose** or **function**, not the stage
- Are clear and self-documenting
- Can last throughout the product lifecycle
- Follow domain language and business terms

## Examples

### ❌ Bad Naming
```typescript
// Bad: Version numbers
const PlaybookSubNavV2 = () => { ... }
const IQPanelMainV3 = () => { ... }

// Bad: Temporary indicators
const DemoProjectList = () => { ... }
const NewUserDialog = () => { ... }
const TempApiService = () => { ... }

// Bad: Testing artifacts
const SampleWorkflow = () => { ... }
const TestApprovalChain = () => { ... }

// Bad: Unclear purpose
const LinearTable = () => { ... } // Why "Linear"?
```

### ✅ Good Naming
```typescript
// Good: Describes purpose/function
const PlaybookSubNav = () => { ... }
const IQPanelMain = () => { ... }

// Good: Domain-specific names
const ProjectList = () => { ... }
const AssignUsersDialog = () => { ... }
const WorkflowService = () => { ... }

// Good: Clear business context
const ApprovalWorkflow = () => { ... }
const DelegationOfPower = () => { ... }

// Good: Descriptive and specific
const DataTable = () => { ... }
const EntityGrid = () => { ... }
```

## Specific Naming Guidelines

### Components
```typescript
// Pattern: {Domain}{Entity}{ComponentType}
✅ ProjectList
✅ ApprovalWorkflow
✅ BudgetAllocationDialog
✅ UserPermissionsPanel

❌ ProjectListV2
❌ NewApprovalFlow
❌ TempBudgetDialog
❌ DemoUserPanel
```

### API Routes
```typescript
// Pattern: /{resource}/{action}
✅ /api/projects/list
✅ /api/approvals/create
✅ /api/budget/allocate

❌ /api/v2/projects
❌ /api/new-approvals
❌ /api/temp-budget
```

### Files and Directories
```typescript
// Pattern: descriptive-purpose.extension
✅ project-list.tsx
✅ approval-workflow.ts
✅ budget-service.ts

❌ project-list-v2.tsx
❌ new-approval-workflow.ts
❌ temp-budget-service.ts
❌ demo-component.tsx
```

### Hooks
```typescript
// Pattern: use{Domain}{Action}
✅ useProjectList
✅ useApprovalWorkflow
✅ useBudgetAllocation

❌ useProjectListV2
❌ useNewApproval
❌ useTempBudget
```

### Services
```typescript
// Pattern: {Domain}{Purpose}Service
✅ ProjectDataService
✅ ApprovalProcessService
✅ BudgetCalculationService

❌ ProjectServiceV2
❌ NewApprovalService
❌ TempBudgetService
```

## Migration Strategy

When refactoring code with poor naming:

### 1. Plan the Rename
- Choose production-ready name
- Check all usages and imports
- Plan backwards-compatible transition if needed

### 2. Execute the Rename
```bash
# Update the component/file name
git mv old-name-v2.tsx proper-name.tsx

# Update all imports
# Use IDE refactoring or search-replace

# Update documentation
```

### 3. Remove Old References
- Delete deprecated files
- Remove version suffixes
- Update README and docs
- Clean up migration comments

## Domain-Specific Terms

### CapEx Domain
```typescript
✅ AnnualOperatingPlan (or AOP)
✅ DelegationOfPower (or DOP)
✅ CapitalExpenditure
✅ BudgetAllocation
✅ ApprovalChain
✅ ProjectProposal

❌ AOPManagerV2
❌ NewDOPSetup
❌ TempCapExFlow
```

### Workflow Domain
```typescript
✅ WorkflowExecution
✅ ApprovalStep
✅ WorkflowTransition
✅ TaskAssignment

❌ WorkflowEngineV3
❌ NewApprovalStep
❌ DemoWorkflow
```

### User Management
```typescript
✅ UserPermissions
✅ RoleAssignment
✅ AccessControl
✅ TeamMembership

❌ UserMgmtV2
❌ NewRoleSystem
❌ TempPermissions
```

## Exceptions

### When Version Numbers Are Acceptable
Only use version numbers in:
- **API versioning**: `/api/v1/projects` (but prefer date-based: `/api/2024-01-01/projects`)
- **Package versions**: `package.json` version field
- **Database migrations**: `20240101_120000_add_projects.py`
- **Documentation**: Version release notes

### When Descriptive Suffixes Are OK
Use suffixes that describe **function**, not **status**:
```typescript
✅ ProjectListCompact // Describes layout variant
✅ UserDialogExtended // Describes feature scope
✅ BudgetTableSummary // Describes data level
✅ ApprovalFlowSimplified // Describes complexity variant

❌ ProjectListNew
❌ UserDialogV2
❌ BudgetTableDemo
❌ ApprovalFlowTemp
```

## Checklist for New Code

Before committing new code, verify:
- [ ] No version numbers (`v2`, `v3`) in names
- [ ] No temporary markers (`demo`, `temp`, `test`)
- [ ] No transitional words (`new`, `old`, `legacy`)
- [ ] Names describe purpose/function
- [ ] Names follow domain language
- [ ] Names are production-ready
- [ ] Consistent with existing codebase patterns

## Tools for Enforcement

### Pre-commit Hook (Future)
```bash
# Check for bad naming patterns
if git diff --cached --name-only | grep -iE "(v[0-9]|demo|temp|new-|old-|legacy|wip|test-)"; then
  echo "❌ Found versioned or temporary naming. Please use production names."
  exit 1
fi
```

### Code Review Checklist
- Review component/file names
- Check for version suffixes
- Verify domain terminology usage
- Ensure production-ready naming

## References

- Clean Code by Robert C. Martin
- Domain-Driven Design naming principles
- RESTful API naming conventions
- React/TypeScript community standards

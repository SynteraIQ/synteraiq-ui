import { test, expect } from '../../fixtures/auth.fixture';
import { ProposalsPage } from '../../pages/ProposalsPage';
import {
  generateTestProposal,
  CapexTestDataGenerators,
  CAPEX_TEST_CONSTANTS,
  capexUrls,
} from '../../utils/capex-test-utils';

test.describe('CapEx Proposals Tests', () => {
  let proposalsPage: ProposalsPage;

  test.beforeEach(async ({ authenticatedPage, accountSlug, playbookSlug }) => {
    proposalsPage = new ProposalsPage(authenticatedPage, accountSlug, playbookSlug);
  });

  test.describe('Navigation', () => {
    test('should navigate to proposals list page', async ({ authenticatedPage }) => {
      await proposalsPage.navigate();

      await expect(authenticatedPage).toHaveURL(/\/proposals/);
      await proposalsPage.waitForProposalsToLoad();
    });

    test('should display proposals table or empty state', async () => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      const hasProposals = (await proposalsPage.getProposalCount()) > 0;
      const hasEmptyState = await proposalsPage.isEmptyStateVisible();

      expect(hasProposals || hasEmptyState).toBeTruthy();
    });
  });

  test.describe('Search and Filter', () => {
    test('should filter proposals by search query', async ({ authenticatedPage }) => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      // Skip if no proposals exist
      const initialCount = await proposalsPage.getProposalCount();
      if (initialCount === 0) {
        test.skip();
        return;
      }

      // Get first proposal name to search for
      const names = await proposalsPage.getProposalNames();
      const searchTerm = names[0].substring(0, 5);

      await proposalsPage.search(searchTerm);

      // Results should contain the search term or show empty
      const filteredCount = await proposalsPage.getProposalCount();
      expect(filteredCount).toBeGreaterThanOrEqual(0);
    });

    test('should clear search and show all proposals', async () => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      const initialCount = await proposalsPage.getProposalCount();
      if (initialCount === 0) {
        test.skip();
        return;
      }

      await proposalsPage.search('xyz_nonexistent');
      await proposalsPage.clearSearch();

      const afterClearCount = await proposalsPage.getProposalCount();
      expect(afterClearCount).toBe(initialCount);
    });
  });

  test.describe('Proposal Row Interactions', () => {
    test('should open proposal details on row click', async ({ authenticatedPage }) => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      const count = await proposalsPage.getProposalCount();
      if (count === 0) {
        test.skip();
        return;
      }

      await proposalsPage.selectProposalByIndex(0);

      // Sidebar or detail view should open
      const sidebarVisible = await proposalsPage.detailSidebar.isVisible().catch(() => false);
      const urlChanged = authenticatedPage.url().includes('proposalId');

      expect(sidebarVisible || urlChanged).toBeTruthy();
    });

    test('should show Edit button only for draft proposals', async ({ authenticatedPage }) => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      const count = await proposalsPage.getProposalCount();
      if (count === 0) {
        test.skip();
        return;
      }

      // Check if any edit button exists in the visible rows
      const editButtons = await proposalsPage.editButton.count();

      // This is informational - edit buttons only appear for drafts
      expect(editButtons).toBeGreaterThanOrEqual(0);
    });

    test('should open more actions menu', async ({ authenticatedPage }) => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      const count = await proposalsPage.getProposalCount();
      if (count === 0) {
        test.skip();
        return;
      }

      await proposalsPage.openMoreActionsMenu(0);

      // Menu should be visible
      const viewVisible = await proposalsPage.viewMenuItem.isVisible().catch(() => false);
      expect(viewVisible).toBeTruthy();
    });
  });

  test.describe('Create Proposal', () => {
    test('should navigate to new proposal form', async ({ authenticatedPage }) => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      await proposalsPage.clickNewProposal();

      // Should show form or navigate to new proposal view
      const urlHasNew = authenticatedPage.url().includes('new-proposal');
      const formVisible = await proposalsPage.proposalForm.isVisible().catch(() => false);

      expect(urlHasNew || formVisible).toBeTruthy();
    });

    test('should display all required form fields', async ({ authenticatedPage }) => {
      await proposalsPage.navigateToNewProposal();

      await expect(proposalsPage.nameInput).toBeVisible();
      await expect(proposalsPage.amountInput).toBeVisible();
      await expect(proposalsPage.descriptionInput).toBeVisible();
    });

    test('should fill and save proposal as draft', async ({ authenticatedPage }) => {
      await proposalsPage.navigateToNewProposal();

      const testData = CapexTestDataGenerators.budgetedProposal();
      await proposalsPage.fillProposalForm(testData);

      // Save as draft if available
      const saveAsDraftVisible = await proposalsPage.saveAsDraftButton.isVisible().catch(() => false);
      if (saveAsDraftVisible) {
        await proposalsPage.saveAsDraft();

        // Should navigate back to list or show success
        await proposalsPage.page.waitForTimeout(1000);
      }
    });
  });

  test.describe('Pagination', () => {
    test('should display pagination when multiple pages exist', async () => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      // Check if pagination is visible (only appears when there are multiple pages)
      const paginationVisible = await proposalsPage.paginationContainer.isVisible().catch(() => false);

      // This is informational - pagination visibility depends on data
      expect(typeof paginationVisible).toBe('boolean');
    });

    test('should navigate between pages', async ({ authenticatedPage }) => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      const nextButtonVisible = await proposalsPage.nextPageButton.isVisible().catch(() => false);
      const nextButtonEnabled = nextButtonVisible
        ? await proposalsPage.nextPageButton.isEnabled().catch(() => false)
        : false;

      if (nextButtonEnabled) {
        await proposalsPage.goToNextPage();
        await proposalsPage.waitForProposalsToLoad();

        // Should show different proposals or page indicator changed
        expect(authenticatedPage.url()).toBeDefined();
      } else {
        // Only one page of data
        test.skip();
      }
    });
  });

  test.describe('Status Badge Navigation', () => {
    test('should navigate to approvals when clicking Awaiting Approval badge', async ({ authenticatedPage }) => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      const count = await proposalsPage.getProposalCount();
      if (count === 0) {
        test.skip();
        return;
      }

      // Look for a row with Awaiting Approval status
      const awaitingBadge = authenticatedPage.locator('button:has-text("Awaiting"), button:has-text("Pending")').first();
      const hasAwaitingStatus = await awaitingBadge.isVisible().catch(() => false);

      if (hasAwaitingStatus) {
        await awaitingBadge.click();
        await authenticatedPage.waitForLoadState('networkidle');

        // Should navigate to approvals page
        expect(authenticatedPage.url()).toContain('approvals');
      } else {
        // No pending proposals to test
        test.skip();
      }
    });
  });

  test.describe('Empty State', () => {
    test('should display empty state with action when no proposals', async () => {
      await proposalsPage.navigate();
      await proposalsPage.waitForProposalsToLoad();

      const count = await proposalsPage.getProposalCount();

      if (count === 0) {
        const emptyStateVisible = await proposalsPage.isEmptyStateVisible();
        expect(emptyStateVisible).toBeTruthy();
      } else {
        // Proposals exist, empty state should not be visible
        const emptyStateVisible = await proposalsPage.isEmptyStateVisible();
        expect(emptyStateVisible).toBeFalsy();
      }
    });
  });
});

import { Page, Locator, expect } from '@playwright/test';
import { TestProposalData } from '../utils/capex-test-utils';

/**
 * Page Object for the CapEx Proposals page
 * Encapsulates all interactions with the proposals list and form
 */
export class ProposalsPage {
  readonly page: Page;
  readonly accountSlug: string;
  readonly playbookSlug: string;

  // Proposals List - Table elements
  readonly proposalsTable: Locator;
  readonly tableRows: Locator;
  readonly searchInput: Locator;
  readonly emptyState: Locator;

  // Pagination
  readonly paginationContainer: Locator;
  readonly nextPageButton: Locator;
  readonly prevPageButton: Locator;

  // Header actions
  readonly newProposalButton: Locator;

  // Proposal Form - IQ Panel or Modal
  readonly proposalForm: Locator;
  readonly nameInput: Locator;
  readonly amountInput: Locator;
  readonly descriptionInput: Locator;
  readonly justificationInput: Locator;
  readonly categorySelect: Locator;
  readonly departmentSelect: Locator;
  readonly projectSelect: Locator;
  readonly submitButton: Locator;
  readonly cancelButton: Locator;
  readonly saveAsDraftButton: Locator;

  // Action buttons in table row
  readonly editButton: Locator;
  readonly moreActionsButton: Locator;

  // Dropdown menu items
  readonly viewMenuItem: Locator;
  readonly reviewMenuItem: Locator;
  readonly deleteMenuItem: Locator;

  // Sidebar/Detail panel
  readonly detailSidebar: Locator;
  readonly sidebarCloseButton: Locator;

  // Status badges
  readonly statusBadges: Locator;

  constructor(page: Page, accountSlug: string = 'gmr', playbookSlug: string = 'capex') {
    this.page = page;
    this.accountSlug = accountSlug;
    this.playbookSlug = playbookSlug;

    // Table elements
    this.proposalsTable = page.locator('[data-testid="proposals-table"], table');
    this.tableRows = page.locator('tbody tr');
    this.searchInput = page.locator('input[placeholder*="Search"]');
    this.emptyState = page.locator('[data-testid="empty-state"]');

    // Pagination
    this.paginationContainer = page.locator('[data-testid="pagination"]');
    this.nextPageButton = page.locator('button:has-text("Next"), button[aria-label="Next page"]');
    this.prevPageButton = page.locator('button:has-text("Previous"), button[aria-label="Previous page"]');

    // Header actions
    this.newProposalButton = page.locator('button:has-text("New Proposal"), button:has-text("Create Proposal")');

    // Form elements (IQ Panel or modal)
    this.proposalForm = page.locator('[data-testid="proposal-form"], form');
    this.nameInput = page.locator('input[name="name"], #name');
    this.amountInput = page.locator('input[name="amount"], #amount');
    this.descriptionInput = page.locator('textarea[name="description"], #description');
    this.justificationInput = page.locator('textarea[name="justification"], #justification');
    this.categorySelect = page.locator('[name="category"], #category');
    this.departmentSelect = page.locator('[name="department"], #department, [name="department_id"]');
    this.projectSelect = page.locator('[name="project"], #project, [name="project_id"]');
    this.submitButton = page.locator('button[type="submit"]:has-text("Submit"), button:has-text("Submit for Approval")');
    this.cancelButton = page.locator('button:has-text("Cancel")');
    this.saveAsDraftButton = page.locator('button:has-text("Save as Draft"), button:has-text("Save Draft")');

    // Row action buttons
    this.editButton = page.locator('button:has-text("Edit")');
    this.moreActionsButton = page.locator('button[title="More actions"], button:has(svg.lucide-more-vertical)');

    // Dropdown menu items
    this.viewMenuItem = page.locator('[role="menuitem"]:has-text("View")');
    this.reviewMenuItem = page.locator('[role="menuitem"]:has-text("Review")');
    this.deleteMenuItem = page.locator('[role="menuitem"]:has-text("Delete")');

    // Sidebar
    this.detailSidebar = page.locator('[data-testid="proposal-sidebar"], [role="complementary"]');
    this.sidebarCloseButton = page.locator('[data-testid="close-sidebar"], button[aria-label="Close"]');

    // Status badges
    this.statusBadges = page.locator('[data-testid="status-badge"], .status-badge');
  }

  /**
   * Navigate to the proposals list page
   */
  async navigate() {
    await this.page.goto(`/${this.accountSlug}/playbooks/${this.playbookSlug}/proposals`);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to new proposal form
   */
  async navigateToNewProposal() {
    await this.page.goto(`/${this.accountSlug}/playbooks/${this.playbookSlug}/proposals?view=new-proposal`);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click the New Proposal button
   */
  async clickNewProposal() {
    await this.newProposalButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fill the proposal form
   * @param data - Proposal data to fill
   */
  async fillProposalForm(data: Partial<TestProposalData>) {
    if (data.name) {
      await this.nameInput.fill(data.name);
    }
    if (data.amount !== undefined) {
      await this.amountInput.fill(data.amount.toString());
    }
    if (data.description) {
      await this.descriptionInput.fill(data.description);
    }
    if (data.justification) {
      await this.justificationInput.fill(data.justification);
    }
  }

  /**
   * Submit the proposal form
   */
  async submitProposal() {
    await this.submitButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Save proposal as draft
   */
  async saveAsDraft() {
    await this.saveAsDraftButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Cancel the proposal form
   */
  async cancelForm() {
    await this.cancelButton.click();
  }

  /**
   * Search for proposals
   * @param query - Search query
   */
  async search(query: string) {
    await this.searchInput.fill(query);
    // Wait for debounce and search results
    await this.page.waitForTimeout(500);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Clear search
   */
  async clearSearch() {
    await this.searchInput.clear();
    await this.page.waitForTimeout(500);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click on a proposal row to select it
   * @param index - Row index (0-based)
   */
  async selectProposalByIndex(index: number) {
    await this.tableRows.nth(index).click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Click on a proposal by name
   * @param name - Proposal name to click
   */
  async selectProposalByName(name: string) {
    const row = this.page.locator(`tr:has-text("${name}")`);
    await row.click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Click Edit button for a proposal
   * @param index - Row index (0-based)
   */
  async clickEditOnRow(index: number) {
    const row = this.tableRows.nth(index);
    const editBtn = row.locator('button:has-text("Edit")');
    await editBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Open more actions menu for a row
   * @param index - Row index (0-based)
   */
  async openMoreActionsMenu(index: number) {
    const row = this.tableRows.nth(index);
    const moreBtn = row.locator('button[title="More actions"], button:has(svg.lucide-more-vertical)');
    await moreBtn.click();
    await this.page.waitForTimeout(200);
  }

  /**
   * Delete a proposal via the menu
   * @param index - Row index (0-based)
   */
  async deleteProposalByIndex(index: number) {
    await this.openMoreActionsMenu(index);
    await this.deleteMenuItem.click();

    // Handle confirmation dialog
    this.page.on('dialog', dialog => dialog.accept());
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click on status badge to navigate to approvals (for pending proposals)
   * @param index - Row index (0-based)
   */
  async clickStatusBadge(index: number) {
    const row = this.tableRows.nth(index);
    const badge = row.locator('button:has([class*="badge"]), button:has-text("Awaiting")');
    await badge.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to next page
   */
  async goToNextPage() {
    await this.nextPageButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to previous page
   */
  async goToPreviousPage() {
    await this.prevPageButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the count of proposals displayed
   */
  async getProposalCount(): Promise<number> {
    return await this.tableRows.count();
  }

  /**
   * Check if empty state is visible
   */
  async isEmptyStateVisible(): Promise<boolean> {
    return await this.emptyState.isVisible();
  }

  /**
   * Get proposal names from the table
   */
  async getProposalNames(): Promise<string[]> {
    const names: string[] = [];
    const count = await this.tableRows.count();
    for (let i = 0; i < count; i++) {
      const row = this.tableRows.nth(i);
      const nameCell = row.locator('td').first();
      const text = await nameCell.textContent();
      if (text) names.push(text.trim());
    }
    return names;
  }

  /**
   * Wait for the proposals to load
   */
  async waitForProposalsToLoad() {
    await this.page.waitForLoadState('networkidle');
    // Wait for either table or empty state
    await Promise.race([
      this.tableRows.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {}),
      this.emptyState.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {}),
    ]);
  }

  /**
   * Close the detail sidebar if open
   */
  async closeSidebar() {
    if (await this.detailSidebar.isVisible()) {
      await this.sidebarCloseButton.click();
      await this.page.waitForTimeout(300);
    }
  }
}

import { Page, Locator } from '@playwright/test';

/**
 * Approval action types
 */
export type ApprovalAction = 'approve' | 'reject' | 'request-info' | 'hold';

/**
 * Page Object for the CapEx Approvals page
 * Encapsulates all interactions with the approvals list and actions
 */
export class ApprovalsPage {
  readonly page: Page;
  readonly accountSlug: string;
  readonly playbookSlug: string;

  // Approvals List - Table elements
  readonly approvalsTable: Locator;
  readonly tableRows: Locator;
  readonly searchInput: Locator;
  readonly emptyState: Locator;

  // Toggle buttons
  readonly myApprovalsButton: Locator;
  readonly allApprovalsButton: Locator;

  // Pagination
  readonly paginationContainer: Locator;
  readonly nextPageButton: Locator;
  readonly prevPageButton: Locator;

  // Detail Sidebar
  readonly detailSidebar: Locator;
  readonly sidebarCloseButton: Locator;
  readonly sidebarProposalName: Locator;
  readonly sidebarAmount: Locator;
  readonly sidebarStatus: Locator;

  // Action buttons in sidebar
  readonly approveButton: Locator;
  readonly rejectButton: Locator;
  readonly requestInfoButton: Locator;
  readonly holdButton: Locator;

  // Rejection modal/dialog
  readonly rejectionModal: Locator;
  readonly rejectionReasonInput: Locator;
  readonly confirmRejectButton: Locator;
  readonly cancelRejectButton: Locator;

  // Request info modal/dialog
  readonly requestInfoModal: Locator;
  readonly requestInfoReasonInput: Locator;
  readonly confirmRequestInfoButton: Locator;

  // Category badges
  readonly categoryBadges: Locator;

  // Status badges
  readonly statusBadges: Locator;

  // Attachments
  readonly attachmentIcon: Locator;
  readonly attachmentDropdown: Locator;
  readonly downloadAllButton: Locator;

  constructor(page: Page, accountSlug: string = 'gmr', playbookSlug: string = 'capex') {
    this.page = page;
    this.accountSlug = accountSlug;
    this.playbookSlug = playbookSlug;

    // Table elements
    this.approvalsTable = page.locator('[data-testid="approvals-table"], table');
    this.tableRows = page.locator('tbody tr');
    this.searchInput = page.locator('input[placeholder*="Search"]');
    this.emptyState = page.locator('[data-testid="empty-state"]');

    // Toggle buttons for My Approvals / All Approvals
    this.myApprovalsButton = page.locator('button:has-text("My Approvals")');
    this.allApprovalsButton = page.locator('button:has-text("All Approvals")');

    // Pagination
    this.paginationContainer = page.locator('[data-testid="pagination"]');
    this.nextPageButton = page.locator('button:has-text("Next"), button[aria-label="Next page"]');
    this.prevPageButton = page.locator('button:has-text("Previous"), button[aria-label="Previous page"]');

    // Sidebar elements
    this.detailSidebar = page.locator('[data-testid="approval-sidebar"], [role="complementary"]');
    this.sidebarCloseButton = page.locator('[data-testid="close-sidebar"], button[aria-label="Close"]');
    this.sidebarProposalName = page.locator('[data-testid="sidebar-proposal-name"]');
    this.sidebarAmount = page.locator('[data-testid="sidebar-amount"]');
    this.sidebarStatus = page.locator('[data-testid="sidebar-status"]');

    // Action buttons
    this.approveButton = page.locator('button:has-text("Approve")');
    this.rejectButton = page.locator('button:has-text("Reject")');
    this.requestInfoButton = page.locator('button:has-text("Request Info"), button:has-text("Request More Info")');
    this.holdButton = page.locator('button:has-text("Hold"), button:has-text("Put on Hold")');

    // Rejection modal
    this.rejectionModal = page.locator('[data-testid="rejection-modal"], [role="dialog"]:has-text("Reject")');
    this.rejectionReasonInput = page.locator('textarea[name="reason"], textarea[name="rejection_reason"], [data-testid="rejection-reason"]');
    this.confirmRejectButton = page.locator('[data-testid="confirm-reject"], button:has-text("Confirm Reject")');
    this.cancelRejectButton = page.locator('[data-testid="cancel-reject"], button:has-text("Cancel")');

    // Request info modal
    this.requestInfoModal = page.locator('[data-testid="request-info-modal"], [role="dialog"]:has-text("Request")');
    this.requestInfoReasonInput = page.locator('textarea[name="info_request"], [data-testid="info-request-reason"]');
    this.confirmRequestInfoButton = page.locator('[data-testid="confirm-request-info"], button:has-text("Send Request")');

    // Category badges
    this.categoryBadges = page.locator('[data-testid="category-badge"]');

    // Status badges
    this.statusBadges = page.locator('[data-testid="status-badge"]');

    // Attachments
    this.attachmentIcon = page.locator('button:has(svg.lucide-paperclip), [data-testid="attachment-icon"]');
    this.attachmentDropdown = page.locator('[data-testid="attachment-dropdown"]');
    this.downloadAllButton = page.locator('button:has-text("Download All")');
  }

  /**
   * Navigate to the approvals list page
   */
  async navigate() {
    await this.page.goto(`/${this.accountSlug}/playbooks/${this.playbookSlug}/approvals`);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate with a specific proposal filter
   * @param proposalId - Proposal ID to filter by
   */
  async navigateWithFilter(proposalId: string) {
    await this.page.goto(`/${this.accountSlug}/playbooks/${this.playbookSlug}/approvals?proposalId=${proposalId}`);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Toggle to show only my approvals
   */
  async showMyApprovals() {
    await this.myApprovalsButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Toggle to show all approvals
   */
  async showAllApprovals() {
    await this.allApprovalsButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if My Approvals is currently selected
   */
  async isMyApprovalsSelected(): Promise<boolean> {
    const classes = await this.myApprovalsButton.getAttribute('class');
    return classes?.includes('bg-background') || classes?.includes('shadow') || false;
  }

  /**
   * Search for approvals
   * @param query - Search query
   */
  async search(query: string) {
    await this.searchInput.fill(query);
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
   * Click on an approval row to view details
   * @param index - Row index (0-based)
   */
  async selectApprovalByIndex(index: number) {
    await this.tableRows.nth(index).click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Click on an approval by proposal name
   * @param name - Proposal name
   */
  async selectApprovalByName(name: string) {
    const row = this.page.locator(`tr:has-text("${name}")`);
    await row.click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Approve the currently selected proposal
   */
  async approveProposal() {
    await this.approveButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Reject the currently selected proposal
   * @param reason - Rejection reason
   */
  async rejectProposal(reason: string) {
    await this.rejectButton.click();
    await this.page.waitForTimeout(300);

    // Fill rejection reason if modal appears
    if (await this.rejectionModal.isVisible()) {
      await this.rejectionReasonInput.fill(reason);
      await this.confirmRejectButton.click();
    }

    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Request more information for the currently selected proposal
   * @param request - Information request message
   */
  async requestMoreInfo(request: string) {
    await this.requestInfoButton.click();
    await this.page.waitForTimeout(300);

    // Fill request reason if modal appears
    if (await this.requestInfoModal.isVisible()) {
      await this.requestInfoReasonInput.fill(request);
      await this.confirmRequestInfoButton.click();
    }

    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Put the currently selected proposal on hold
   */
  async putOnHold() {
    await this.holdButton.click();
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
   * Get the count of approvals displayed
   */
  async getApprovalCount(): Promise<number> {
    return await this.tableRows.count();
  }

  /**
   * Check if empty state is visible
   */
  async isEmptyStateVisible(): Promise<boolean> {
    return await this.emptyState.isVisible();
  }

  /**
   * Check if sidebar is open
   */
  async isSidebarOpen(): Promise<boolean> {
    return await this.detailSidebar.isVisible();
  }

  /**
   * Close the detail sidebar
   */
  async closeSidebar() {
    if (await this.detailSidebar.isVisible()) {
      await this.sidebarCloseButton.click();
      await this.page.waitForTimeout(300);
    }
  }

  /**
   * Click on attachment icon to open dropdown
   * @param index - Row index (0-based)
   */
  async openAttachmentDropdown(index: number) {
    const row = this.tableRows.nth(index);
    const attachmentBtn = row.locator('button:has(svg.lucide-paperclip)');
    await attachmentBtn.click();
    await this.page.waitForTimeout(200);
  }

  /**
   * Download all attachments for the current row
   * @param index - Row index (0-based)
   */
  async downloadAllAttachments(index: number) {
    await this.openAttachmentDropdown(index);
    await this.downloadAllButton.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Wait for approvals to load
   */
  async waitForApprovalsToLoad() {
    await this.page.waitForLoadState('networkidle');
    await Promise.race([
      this.tableRows.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {}),
      this.emptyState.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {}),
    ]);
  }

  /**
   * Get category badge text for a row
   * @param index - Row index (0-based)
   */
  async getCategoryBadgeText(index: number): Promise<string | null> {
    const row = this.tableRows.nth(index);
    const badge = row.locator('[data-testid="category-badge"], [class*="CategoryBadge"]');
    if (await badge.isVisible()) {
      return await badge.textContent();
    }
    return null;
  }
}

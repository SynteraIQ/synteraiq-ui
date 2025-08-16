// Utility functions for proposal management

export interface ProposalCategory {
  id: string;
  name: string;
  requiresBusinessCase: boolean;
  approvalLevels: number;
  maxAmount?: number;
}

export const PROPOSAL_CATEGORIES: ProposalCategory[] = [
  {
    id: 'it-infrastructure',
    name: 'IT Infrastructure',
    requiresBusinessCase: true,
    approvalLevels: 3,
    maxAmount: 5000000,
  },
  {
    id: 'equipment',
    name: 'Equipment & Machinery',
    requiresBusinessCase: true,
    approvalLevels: 2,
    maxAmount: 2000000,
  },
  {
    id: 'facility',
    name: 'Facility Improvement',
    requiresBusinessCase: false,
    approvalLevels: 2,
    maxAmount: 1000000,
  },
  {
    id: 'software',
    name: 'Software Licenses',
    requiresBusinessCase: false,
    approvalLevels: 1,
    maxAmount: 500000,
  },
];

// Format currency for display
export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Calculate ROI
export function calculateROI(
  initialInvestment: number,
  annualReturn: number,
  years: number
): {
  roi: number;
  paybackPeriod: number;
  npv: number;
} {
  const roi = ((annualReturn * years - initialInvestment) / initialInvestment) * 100;
  const paybackPeriod = initialInvestment / annualReturn;
  
  // Simple NPV calculation with 10% discount rate
  const discountRate = 0.1;
  let npv = -initialInvestment;
  for (let i = 1; i <= years; i++) {
    npv += annualReturn / Math.pow(1 + discountRate, i);
  }

  return {
    roi: Math.round(roi * 100) / 100,
    paybackPeriod: Math.round(paybackPeriod * 10) / 10,
    npv: Math.round(npv),
  };
}

// Get approval requirements based on amount and category
export function getApprovalRequirements(
  amount: number,
  categoryId: string
): {
  levels: string[];
  estimatedDays: number;
  requiresBoard: boolean;
} {
  const category = PROPOSAL_CATEGORIES.find(c => c.id === categoryId);
  
  const levels: string[] = [];
  let estimatedDays = 3;
  let requiresBoard = false;

  // Amount-based approval levels
  if (amount < 50000) {
    levels.push('Department Manager');
    estimatedDays = 3;
  } else if (amount < 250000) {
    levels.push('Department Manager', 'Finance Director');
    estimatedDays = 5;
  } else if (amount < 1000000) {
    levels.push('Department Manager', 'Finance Director', 'CFO');
    estimatedDays = 7;
  } else {
    levels.push('Department Manager', 'Finance Director', 'CFO', 'CEO');
    estimatedDays = 10;
    if (amount > 5000000) {
      levels.push('Board of Directors');
      requiresBoard = true;
      estimatedDays = 15;
    }
  }

  // Add category-specific requirements
  if (category?.requiresBusinessCase) {
    estimatedDays += 2;
  }

  return {
    levels,
    estimatedDays,
    requiresBoard,
  };
}

// Validate proposal data
export function validateProposal(proposal: any): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!proposal.title || proposal.title.trim().length < 3) {
    errors.push('Title must be at least 3 characters');
  }

  if (!proposal.amount || proposal.amount <= 0) {
    errors.push('Amount must be greater than 0');
  }

  if (!proposal.category) {
    errors.push('Category is required');
  }

  if (!proposal.justification || proposal.justification.trim().length < 10) {
    errors.push('Business justification must be at least 10 characters');
  }

  // Category-specific validation
  if (proposal.category) {
    const category = PROPOSAL_CATEGORIES.find(c => c.id === proposal.category);
    if (category?.maxAmount && proposal.amount > category.maxAmount) {
      errors.push(`Amount exceeds category limit of ${formatCurrency(category.maxAmount)}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Generate proposal reference number
export function generateProposalReference(
  category: string,
  date: Date = new Date()
): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const categoryPrefix = category.substring(0, 3).toUpperCase();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  
  return `CAP-${categoryPrefix}-${year}${month}-${random}`;
}

// Parse file size for display
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Check if file type is allowed
export function isAllowedFileType(fileName: string): boolean {
  const allowedExtensions = [
    '.pdf', '.doc', '.docx', '.xls', '.xlsx', 
    '.ppt', '.pptx', '.png', '.jpg', '.jpeg'
  ];
  
  const extension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
  return allowedExtensions.includes(extension);
}
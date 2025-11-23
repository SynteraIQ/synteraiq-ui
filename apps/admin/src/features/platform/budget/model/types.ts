export interface BudgetParams {
  fiscal_year?: string;
  department?: string;
  budget_type?: 'capex' | 'opex' | 'all';
  workspace_id?: string;
}

export interface BudgetAmount {
  amount: number;
  display: string;
}

export interface BudgetBreakdown {
  requested: BudgetAmount;
  approved: BudgetAmount;
}

export interface Budget {
  total_budget: number;
  total_budget_display: string;
  allocated_budget: number;
  allocated_budget_display: string;
  available_budget: number;
  available_budget_display: string;
}

export interface BudgetOverview {
  budget: Budget;
  breakdown: BudgetBreakdown;
}

export interface FiscalYear {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
}
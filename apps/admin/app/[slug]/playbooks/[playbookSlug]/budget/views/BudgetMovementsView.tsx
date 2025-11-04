'use client';

import React, { useState, useMemo } from 'react';
import {
  Select,
} from '@synteraiq/design-system';
import { useFetchBudgetMovements } from '@/src/features/shared/budget/api/use-fetch-budget-movements';
import { AlertCircle, Plus, Lock, Unlock, ArrowRight, ArrowLeftRight, ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import type { BudgetMovement, BudgetMovementType } from '@/src/features/shared/budget/model/budget-types';

export function BudgetMovementsView() {
  // Get current fiscal year (default to current year)
  const currentYear = new Date().getFullYear();
  const [fiscalYear, setFiscalYear] = useState<string>(currentYear.toString());
  const [selectedMovementType, setSelectedMovementType] = useState<string>('all');
  const [selectedProposal, setSelectedProposal] = useState<string>('all');
  const [expandedMovements, setExpandedMovements] = useState<Set<string>>(new Set());

  // Fetch budget movements
  const { data: movementsData, isLoading } = useFetchBudgetMovements({
    fiscal_year: fiscalYear,
    movement_type: selectedMovementType !== 'all' ? (selectedMovementType as BudgetMovementType) : undefined,
    proposal_id: selectedProposal !== 'all' ? selectedProposal : undefined,
  });

  // Get unique proposals for filter
  const proposals = useMemo(() => {
    if (!movementsData?.movements) return [];
    const proposalMap = new Map<string, string>();
    movementsData.movements.forEach(m => {
      if (m.proposal_id && m.proposal_no) {
        proposalMap.set(m.proposal_id, m.proposal_no);
      }
    });
    return Array.from(proposalMap.entries()).map(([id, number]) => ({
      value: id,
      label: number,
    }));
  }, [movementsData]);

  // Fiscal year options (current year ± 2)
  const fiscalYearOptions = [
    { value: (currentYear - 2).toString(), label: `FY ${currentYear - 2}` },
    { value: (currentYear - 1).toString(), label: `FY ${currentYear - 1}` },
    { value: currentYear.toString(), label: `FY ${currentYear}` },
    { value: (currentYear + 1).toString(), label: `FY ${currentYear + 1}` },
    { value: (currentYear + 2).toString(), label: `FY ${currentYear + 2}` },
  ];

  const movementTypeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'create', label: 'Create' },
    { value: 'reserve', label: 'Reserve' },
    { value: 'release', label: 'Release' },
    { value: 'allocate', label: 'Allocate' },
    { value: 'transfer_out', label: 'Transfer Out' },
    { value: 'transfer_in', label: 'Transfer In' },
  ];

  const formatCurrency = (amount: number) => {
    return `₹${(amount / 100000).toFixed(1)}L`;
  };

  const formatDateTime = (dateString: string) => {
    // Backend already provides formatted display version
    return dateString;
  };

  const getMovementTypeConfig = (type: BudgetMovementType) => {
    const configs: Record<string, {
      label: string;
      color: string;
      bgColor: string;
      icon: JSX.Element;
    }> = {
      create: {
        label: 'Budget Created',
        color: '#10b981',
        bgColor: '#10b98115',
        icon: <Plus className="h-3.5 w-3.5" />,
      },
      reserve: {
        label: 'Reserved',
        color: '#f59e0b',
        bgColor: '#f59e0b15',
        icon: <Lock className="h-3.5 w-3.5" />,
      },
      release: {
        label: 'Released',
        color: '#8b5cf6',
        bgColor: '#8b5cf615',
        icon: <Unlock className="h-3.5 w-3.5" />,
      },
      allocate: {
        label: 'Allocated',
        color: '#3b82f6',
        bgColor: '#3b82f615',
        icon: <ArrowRight className="h-3.5 w-3.5" />,
      },
      transfer_out: {
        label: 'Transfer Out',
        color: '#ef4444',
        bgColor: '#ef444415',
        icon: <ArrowLeft className="h-3.5 w-3.5" />,
      },
      transfer_in: {
        label: 'Transfer In',
        color: '#06b6d4',
        bgColor: '#06b6d415',
        icon: <ArrowLeftRight className="h-3.5 w-3.5" />,
      },
    };

    // Return config for the type, or a default config if type not found
    return configs[type] || {
      label: type,
      color: '#64748b',
      bgColor: '#64748b15',
      icon: <ArrowRight className="h-3.5 w-3.5" />,
    };
  };

  const toggleMovement = (movementId: string) => {
    const newExpanded = new Set(expandedMovements);
    if (newExpanded.has(movementId)) {
      newExpanded.delete(movementId);
    } else {
      newExpanded.add(movementId);
    }
    setExpandedMovements(newExpanded);
  };

  const isExpanded = (movementId: string) => expandedMovements.has(movementId);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-0.5">
          Budget Movements
        </h2>
        <p className="text-xs text-muted-foreground">
          Complete audit trail of all budget changes and transactions
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
            Fiscal Year
          </label>
          <Select
            value={fiscalYear}
            onValueChange={setFiscalYear}
            options={fiscalYearOptions}
            className="h-9 text-sm"
          />
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
            Movement Type
          </label>
          <Select
            value={selectedMovementType}
            onValueChange={setSelectedMovementType}
            options={movementTypeOptions}
            className="h-9 text-sm"
          />
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
            Proposal
          </label>
          <Select
            value={selectedProposal}
            onValueChange={setSelectedProposal}
            options={[
              { value: 'all', label: 'All Proposals' },
              ...proposals,
            ]}
            className="h-9 text-sm"
          />
        </div>
      </div>

      {/* Timeline */}
      <div>
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-sm text-muted-foreground">Loading movements...</p>
          </div>
        ) : !movementsData?.movements || movementsData.movements.length === 0 ? (
          <div className="text-center py-12 border border-border rounded-lg">
            <AlertCircle className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No movements found for the selected filters</p>
          </div>
        ) : (
          <div className="relative">
            {/* Vertical timeline line */}
            <div className="absolute left-[15px] top-0 bottom-0 w-px bg-border" />

            {/* Movement items */}
            <div className="space-y-4">
              {movementsData.movements.map((movement, index) => {
                const config = getMovementTypeConfig(movement.movement_type);
                const expanded = isExpanded(movement.id);

                return (
                  <div key={movement.id} className="relative pl-10">
                    {/* Timeline dot */}
                    <div
                      className="absolute left-0 w-8 h-8 rounded-full border-2 border-background flex items-center justify-center"
                      style={{ backgroundColor: config.bgColor }}
                    >
                      <span style={{ color: config.color }}>
                        {config.icon}
                      </span>
                    </div>

                    {/* Movement card */}
                    <div
                      className="border rounded-lg bg-card hover:bg-muted/20 transition-colors cursor-pointer"
                      onClick={() => toggleMovement(movement.id)}
                    >
                      <div className="p-4">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2 flex-1">
                            <span
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium"
                              style={{
                                backgroundColor: config.bgColor,
                                color: config.color,
                              }}
                            >
                              {config.icon}
                              {config.label}
                            </span>
                            {movement.proposal_no && (
                              <span className="text-xs text-muted-foreground">
                                · Proposal {movement.proposal_no}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold" style={{ color: config.color }}>
                              {formatCurrency(movement.amount)}
                            </span>
                            {expanded ? (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </div>

                        {/* Entity info */}
                        <div className="mb-2">
                          {movement.from_entity_name && (
                            <p className="text-sm font-medium text-foreground">
                              {movement.from_entity_name}
                            </p>
                          )}
                          {movement.to_entity_name && (
                            <p className="text-xs text-muted-foreground">
                              → {movement.to_entity_name}
                            </p>
                          )}
                        </div>

                        {/* Reason (if present) */}
                        {movement.reason && (
                          <p className="text-xs text-muted-foreground mb-2">
                            {movement.reason}
                          </p>
                        )}

                        {/* Footer */}
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{movement.performed_by_name || 'Unknown'}</span>
                          <span>{movement.performed_at_display}</span>
                        </div>

                        {/* Expanded state details */}
                        {expanded && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <div className="grid grid-cols-2 gap-4">
                              {/* Before State */}
                              <div>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                                  Before
                                </h4>
                                <div className="space-y-1.5 text-xs">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Allocated:</span>
                                    <span className="font-medium text-green-600">
                                      {movement.before_allocated_display || '₹0'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Reserved:</span>
                                    <span className="font-medium text-amber-600">
                                      {movement.before_reserved ? formatCurrency(movement.before_reserved) : '₹0'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Available:</span>
                                    <span className="font-medium">
                                      {movement.before_available_display || '₹0'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* After State */}
                              <div>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                                  After
                                </h4>
                                <div className="space-y-1.5 text-xs">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Allocated:</span>
                                    <span className="font-medium text-green-600">
                                      {movement.after_allocated_display || '₹0'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Reserved:</span>
                                    <span className="font-medium text-amber-600">
                                      {movement.after_reserved ? formatCurrency(movement.after_reserved) : '₹0'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Available:</span>
                                    <span className="font-medium">
                                      {movement.after_available_display || '₹0'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

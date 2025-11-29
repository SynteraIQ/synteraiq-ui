'use client';

import React, { useState } from 'react';
import {
  LinearTable,
  type LinearTableColumn,
} from '@synteraiq/design-system';
import { useParams } from 'next/navigation';
import { useFetchBudgetMovements } from '@/src/features/platform/budget/api/use-fetch-budget-movements';
import { useFetchAOPProjectMetadata } from '@/src/features/playbooks/capex/projects/api/useFetchAOPProjectMetadata';
import { Plus, Lock, Unlock, ArrowRight, ArrowLeftRight, ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import type { BudgetMovement, BudgetMovementType } from '@/src/features/platform/budget/model/budget-types';

export function BudgetMovementsView() {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const [expandedMovements, setExpandedMovements] = useState<Set<string>>(new Set());

  // Fetch fiscal year from backend metadata (single source of truth)
  const { data: aopMetadata } = useFetchAOPProjectMetadata({ playbookSlug });
  // Dynamic fallback: Indian fiscal year ends in March
  const now = new Date();
  const fallbackFY = now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear();
  const currentYear = aopMetadata?.current_fiscal_year || fallbackFY;

  // Fetch budget movements - filters removed, use AI chat for filtering
  const { data: movementsData, isLoading } = useFetchBudgetMovements({
    fiscal_year: currentYear.toString(),
  });


  const getMovementTypeConfig = (type: BudgetMovementType) => {
    const configs: Record<string, {
      label: string;
      color: string;
      bgColor: string;
      icon: React.ReactElement;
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

  const movements = movementsData?.movements || [];

  const columns: LinearTableColumn<BudgetMovement>[] = [
    {
      key: 'expand',
      label: '',
      render: (movement: BudgetMovement) => {
        const expanded = isExpanded(movement.id);
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleMovement(movement.id);
            }}
            className="p-1 hover:bg-muted rounded transition-colors"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        );
      },
    },
    {
      key: 'movement_type',
      label: 'Type',
      render: (movement: BudgetMovement) => {
        const config = getMovementTypeConfig(movement.movement_type);
        return (
          <span
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap"
            style={{
              backgroundColor: config.bgColor,
              color: config.color,
            }}
          >
            {config.icon}
            {config.label}
          </span>
        );
      },
    },
    {
      key: 'entity',
      label: 'Entity',
      render: (movement: BudgetMovement) => (
        <div>
          {movement.from_entity_name && (
            <div className="text-sm font-medium">{movement.from_entity_name}</div>
          )}
          {movement.to_entity_name && (
            <div className="text-xs text-muted-foreground">→ {movement.to_entity_name}</div>
          )}
        </div>
      ),
    },
    {
      key: 'proposal',
      label: 'Proposal',
      render: (movement: BudgetMovement) => (
        <div className="text-sm">
          {movement.proposal_no || '—'}
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (movement: BudgetMovement) => {
        const config = getMovementTypeConfig(movement.movement_type);
        return (
          <div className="font-semibold" style={{ color: config.color }}>
            {movement.amount_display}
          </div>
        );
      },
    },
    {
      key: 'performed',
      label: 'Performed',
      render: (movement: BudgetMovement) => (
        <div>
          <div className="text-sm font-medium">{movement.performed_by_name || 'Unknown'}</div>
          <div className="text-xs text-muted-foreground">{movement.performed_at_display}</div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <LinearTable
        data={movements}
        columns={columns}
        itemName="movement"
        getItemId={(movement) => movement.id}
        renderRowExpanded={(movement) => {
          const expanded = isExpanded(movement.id);
          if (!expanded) return null;

          return (
            <div className="px-6 py-4 bg-muted/20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Before State */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-3">
                    Before
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Allocated:</span>
                      <span className="font-medium text-green-600">
                        {movement.before_allocated_display || '₹0'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Reserved:</span>
                      <span className="font-medium text-amber-600">
                        {movement.before_reserved_display || '₹0'}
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
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-3">
                    After
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Allocated:</span>
                      <span className="font-medium text-green-600">
                        {movement.after_allocated_display || '₹0'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Reserved:</span>
                      <span className="font-medium text-amber-600">
                        {movement.after_reserved_display || '₹0'}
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

                {/* Reason (if present) */}
                {movement.reason && (
                  <div className="col-span-full">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                      Reason
                    </h4>
                    <p className="text-sm text-foreground">{movement.reason}</p>
                  </div>
                )}
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}

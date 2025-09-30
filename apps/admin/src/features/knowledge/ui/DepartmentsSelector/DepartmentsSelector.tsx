'use client';

import React, { useState } from 'react';
import { Badge, Button, Card, Label, Popover, PopoverContent, PopoverTrigger, cn } from '@synteraiq/design-system';
import { Building, Check, ChevronsUpDown, Loader2, Users, X } from 'lucide-react';
import { useFetchDepartments } from '@/src/features/auth/api/useFetchDepartments';
import type { KnowledgeDocument } from '../../model/types';

interface DepartmentsSelectorProps {
  document: KnowledgeDocument;
  onUpdate: (departmentId: string | undefined) => void;
  isUpdating?: boolean;
}

export function DepartmentsSelector({ document, onUpdate, isUpdating = false }: DepartmentsSelectorProps) {
  const [open, setOpen] = useState(false);

  // Fetch departments
  const { data: departmentsResponse, isLoading: isLoadingDepartments } = useFetchDepartments();
  const departments = departmentsResponse?.data?.items || [];

  const handleDepartmentSelect = (departmentId: string) => {
    onUpdate(departmentId);
    setOpen(false);
  };

  const handleClearDepartment = () => {
    onUpdate(undefined);
  };

  const selectedDepartment = departments.find(d => d.id === document.department_id);

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Building className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold">Department Assignment</h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <Label className="text-xs">
            Assign this document to a department
          </Label>

          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className={cn(
                  "w-full justify-between h-9 px-3",
                  "hover:bg-accent/50 transition-colors",
                  open && "ring-2 ring-primary/20",
                  isLoadingDepartments || isUpdating ? "cursor-not-allowed opacity-50" : ""
                )}
                disabled={isLoadingDepartments || isUpdating}
              >
                <div className="flex flex-1 items-center gap-2">
                  {selectedDepartment ? (
                    <>
                      <Building className="h-3.5 w-3.5 text-primary" />
                      <span className="text-sm font-medium">{selectedDepartment.name}</span>
                    </>
                  ) : (
                    <span className="text-muted-foreground text-sm font-normal">
                      {isLoadingDepartments ? "Loading departments..." : "Select a department"}
                    </span>
                  )}
                </div>
                <ChevronsUpDown className={cn(
                  "ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                  open && "rotate-180"
                )} />
              </Button>
            </PopoverTrigger>

            <PopoverContent className="w-full min-w-[340px] p-0 shadow-lg border-border/50" align="start">
              <div className="p-2 max-h-[300px] overflow-y-auto">
                {departments.length === 0 ? (
                  <div className="px-2 py-8 text-center">
                    <Building className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                    <p className="text-xs text-muted-foreground font-medium">
                      No departments available
                    </p>
                  </div>
                ) : (
                  departments.map((department) => {
                    const isSelected = document.department_id === department.id;

                    return (
                      <div
                        key={department.id}
                        className={cn(
                          "flex items-start space-x-3 rounded-md px-3 py-2.5 mb-1",
                          "transition-all cursor-pointer",
                          "hover:bg-accent/50",
                          isSelected && "bg-primary/5"
                        )}
                        onClick={() => handleDepartmentSelect(department.id)}
                      >
                        <div className="mt-0.5 w-4 h-4 flex items-center justify-center">
                          {isSelected && (
                            <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                              <Check className="h-2.5 w-2.5 text-primary-foreground" />
                            </div>
                          )}
                          {!isSelected && (
                            <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </div>

                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-foreground">
                              {department.name}
                            </span>
                          </div>

                          {department.description && (
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {department.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {selectedDepartment && (
          <div className="p-3 rounded-md bg-muted/30 border border-border/50">
            <div className="flex items-start gap-2">
              <Building className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{selectedDepartment.name}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearDepartment}
                    disabled={isUpdating}
                    className="h-6 px-2 text-xs hover:bg-destructive/10 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
                {selectedDepartment.description && (
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {selectedDepartment.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {isUpdating && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Updating department...</span>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Assigning a department helps organize documents and control access based on departmental permissions.
      </p>
    </Card>
  );
}
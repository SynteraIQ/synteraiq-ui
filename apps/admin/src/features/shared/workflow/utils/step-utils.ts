import { WorkflowStatus, WorkflowStep } from "@/src/features/shared/workflow/model/types";

/**
 * Extracts assignment type from the new backend format (polymorphic assignment)
 */
const extractAssignmentType = (step: any): string | undefined => {
    return step.context?.config?.data?.assignment?.type;
};

/**
 * Extracts resolved assignees (user IDs) from the step context
 */
const extractResolvedAssignees = (step: any): string[] => {
    return step.context?.resolved_assignees || [];
};

/**
 * Maps user IDs to user names using the users_map
 */
const mapUserIdsToNames = (userIds: string[], usersMap: Record<string, any> = {}): string[] => {
    return userIds
        .map(id => usersMap[id]?.name)
        .filter(name => name !== undefined);
};

/**
 * Builds a formatted workflow step with assignment information
 */
const enrichStepWithAssignment = (step: any, usersMap: Record<string, any> = {}): WorkflowStep => {
    const assignmentType = extractAssignmentType(step);
    const resolvedUserIds = extractResolvedAssignees(step);
    const assignedToNames = mapUserIdsToNames(resolvedUserIds, usersMap);

    // Build the assigned_to string based on assignment type
    let assignedTo: string | undefined;
    if (assignmentType === 'user' && assignedToNames.length > 0) {
        assignedTo = assignedToNames.join(', ');
    } else if (assignmentType === 'business_role') {
        const roleName = step.context?.config?.data?.assignment?.role_name;
        if (assignedToNames.length > 0) {
            assignedTo = `${roleName} (${assignedToNames.join(', ')})`;
        } else {
            assignedTo = roleName || 'Business Role (Unassigned)';
        }
    } else if (assignmentType === 'role') {
        const roleName = step.context?.config?.data?.assignment?.role_name;
        if (assignedToNames.length > 0) {
            assignedTo = `${roleName} (${assignedToNames.join(', ')})`;
        } else {
            assignedTo = roleName || 'Role (Unassigned)';
        }
    } else if (assignmentType === 'dynamic') {
        assignedTo = assignedToNames.length > 0 
            ? assignedToNames.join(', ') 
            : 'Dynamic Assignment';
    }

    return {
        ...step,
        assigned_to: assignedTo,
        assigned_to_id: resolvedUserIds[0], // For backward compatibility
    };
};

export const buildFormattedWorkflowSteps = (
    steps: WorkflowStep[] = [], 
    status?: "draft" | string,
    usersMap?: Record<string, any>
): WorkflowStep[] => {
    if (status === "draft") {
        return [{
            step_id: 'awaiting_submission',
            step_name: 'Awaiting Submission',
            status: WorkflowStatus.PENDING,
            metadata: {
                comments: 'Proposal needs to be submitted to start the approval workflow'
            }
        }];
    }

    // Enrich steps with assignment information
    return steps.map(step => enrichStepWithAssignment(step, usersMap));
};


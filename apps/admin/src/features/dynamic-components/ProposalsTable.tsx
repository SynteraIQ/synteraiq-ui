"use client";

import React from "react";
import {
    ProposalsTable as DesignSystemProposalsTable,
    type ProposalsTableProps,
} from "@synteraiq/design-system";

export function ProposalsTable(props: ProposalsTableProps) {
    return <DesignSystemProposalsTable {...props} />;
}

export type { ProposalsTableProps } from "@synteraiq/design-system";


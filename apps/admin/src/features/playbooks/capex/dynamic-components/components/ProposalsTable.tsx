"use client";

import React from "react";
import { ProposalsTable as FeatureProposalsTable } from "./ProposalsTable/ProposalsTable";
import type { ProposalsTableProps } from "./ProposalsTable/ProposalsTable.types";

export function ProposalsTable(props: ProposalsTableProps) {
    return <FeatureProposalsTable {...props} />;
}

export type { ProposalsTableProps } from "./ProposalsTable/ProposalsTable.types";


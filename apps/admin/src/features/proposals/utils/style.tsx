import { Check, X, CircleDot, Minus, Clock, ThumbsUpIcon } from "lucide-react";
import { JSX } from "react";
import { ProposalStatus } from "@/src/features/proposals/model/types";

interface Style {
    icon: JSX.Element;
    color: string;
    textColor: string;
    bg: string;
}

export const getProposalStyle = (status: ProposalStatus): Style => {
    switch (status) {
        case ProposalStatus.APPROVED:
            return {
                icon: <ThumbsUpIcon strokeWidth={3} />,
                color: "emerald-500",
                textColor: "text-white",
                bg: "bg-emerald-500",
            };

        case ProposalStatus.REJECTED:
            return {
                icon: <X strokeWidth={3} />,
                color: "red-500",
                textColor: "text-white",
                bg: "bg-red-500",
            };

        case ProposalStatus.PENDING_APPROVAL:
            return {
                icon: <CircleDot strokeWidth={2} />,
                color: "blue-400",
                textColor: "text-white",
                bg: "bg-blue-500",
            };

        case ProposalStatus.SKIPPED:
            return {
                icon: <Minus strokeWidth={2} />,
                color: "slate-400",
                textColor: "text-white",
                bg: "bg-slate-400",
            };

        default: // pending or any unknown status

            return {
                icon: <Clock strokeWidth={2} />,
                color: "amber-500",
                textColor: "text-white",
                bg: "bg-amber-500",
            };
    }
};


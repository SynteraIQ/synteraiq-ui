import { Check, X, CircleDot, Minus, Clock, ThumbsUpIcon, Plus, Pause } from "lucide-react";
import { ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";
import { LucideIcon } from "lucide-react";

interface Style {
    Icon?: LucideIcon;
    color: string;
    text: string;
    bg: string;
}

const selectStyle = (status: ProposalStatus): Style => {
    switch (status) {
        case ProposalStatus.APPROVED:
            return {
                Icon: ThumbsUpIcon,
                color: "emerald-500",
                text: "text-white",
                bg: "bg-emerald-500",
            };
        case ProposalStatus.REJECTED:
            return {
                Icon: X,
                color: "red-500",
                text: "text-white",
                bg: "bg-red-500",
            };
        case ProposalStatus.PENDING_APPROVAL:
            return {
                Icon: CircleDot,
                color: "blue-400",
                text: "text-white",
                bg: "bg-blue-500",
            };
        case ProposalStatus.SKIPPED:
            return {
                Icon: Minus,
                color: "slate-400",
                text: "text-white",
                bg: "bg-slate-400",
            };
        case ProposalStatus.IN_PROGRESS:
            return {
                Icon: CircleDot,
                color: "blue-400",
                text: "text-white",
                bg: "bg-blue-500",
            };
        case ProposalStatus.ON_HOLD:
            return {
                Icon: Pause,
                color: "amber-500",
                text: "text-white",
                bg: "bg-amber-500",
            };
        case ProposalStatus.DRAFT:
            return {
                Icon: CircleDot,
                color: "gray-800",
                text: "text-white",
                bg: "bg-gray-500",
            };
        case ProposalStatus.SUBMITTED:
            return {
                Icon: CircleDot,
                color: "blue-400",
                text: "text-blue-800",
                bg: "bg-blue-100",
            };
        case ProposalStatus.CANCELLED:
            return {
                Icon: Minus,
                color: "gray-400",
                text: "text-gray-800",
                bg: "bg-gray-100",
            };
        case ProposalStatus.IN_REVIEW:
            return {
                Icon: CircleDot,
                color: "purple-500",
                text: "text-purple-800",
                bg: "bg-purple-100",
            };
        case ProposalStatus.EXPIRED:
            return {
                Icon: X,
                color: "orange-500",
                text: "text-orange-800",
                bg: "bg-orange-100",
            };
        case ProposalStatus.ADDITION:
            return {
                Icon: Plus,
                color: "teal-500",
                text: "text-teal-800",
                bg: "bg-teal-100",
            };
        case ProposalStatus.WORK_IN_PROGRESS:
            return {
                Icon: CircleDot,
                color: "amber-500",
                text: "text-amber-800",
                bg: "bg-amber-100",
            };
        case ProposalStatus.PROVISIONAL:
            return {
                Icon: CircleDot,
                color: "sky-500",
                text: "text-sky-800",
                bg: "bg-sky-100",
            };
        case ProposalStatus.PROJECT_FOR_FY26:
            return {
                Icon: CircleDot,
                color: "violet-500",
                text: "text-violet-800",
                bg: "bg-violet-100",
            };
        case ProposalStatus.DELAYED:
            return {
                Icon: Clock,
                color: "rose-500",
                text: "text-rose-800",
                bg: "bg-rose-100",
            };
        default:
            return {
                Icon: Clock,
                color: "amber-500",
                text: "text-white",
                bg: "bg-amber-500",
            };
    }

}


export const getProposalStyle = (status: ProposalStatus): Style & { style: string } => {
    let style = selectStyle(status);

    // Add style property which is a combination of bg and text
    return {
        ...style,
        style: `${style.bg} ${style.text}`
    };
};
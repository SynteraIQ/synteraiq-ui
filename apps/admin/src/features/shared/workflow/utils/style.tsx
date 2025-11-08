import { Check, X, CircleDot, Minus, Clock, ThumbsUpIcon } from "lucide-react";
import { WorkflowStatus } from "../model/types";
import { JSX } from "react";

interface Style {
    icon: JSX.Element;
    color: string;
    textColor: string;
    bg: string;
}


export const getWorkflowStyle = (status: WorkflowStatus): Style => {
    switch (status) {
        case WorkflowStatus.COMPLETED:
            return {
                icon: <ThumbsUpIcon strokeWidth={3} />,
                color: "emerald-500",
                textColor: "text-white",
                bg: "bg-emerald-500",
            };

        case WorkflowStatus.FAILED:
            return {
                icon: <X strokeWidth={3} />,
                color: "red-500",
                textColor: "text-white",
                bg: "bg-red-500",
            };

        case WorkflowStatus.PENDING:
            return {
                icon: <Clock strokeWidth={2} />,
                color: "amber-500",
                textColor: "text-white",
                bg: "bg-amber-500",
            };

        case WorkflowStatus.SKIPPED:
            return {
                icon: <Minus strokeWidth={2} />,
                color: "slate-400",
                textColor: "text-white",
                bg: "bg-slate-400",
            };

        default: // pending or any unknown status
            return {
                icon: <CircleDot strokeWidth={2} />,
                color: "blue-400",
                textColor: "text-white",
                bg: "bg-blue-500",
            };
    }
};


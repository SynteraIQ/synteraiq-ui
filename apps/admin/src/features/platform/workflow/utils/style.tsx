import { Check, X, CircleDot, Minus, Clock, ThumbsUpIcon, Pause } from "lucide-react";
import { WorkflowStatus, WorkflowStatusStyle } from "../model/types";
import { JSX } from "react";

interface Style {
    icon: JSX.Element;
    color: string;
    textColor: string;
    bg: string;
    dot?: string;
    border?: string;
    ring?: string;
}


const applyOverride = (style: Style, override?: WorkflowStatusStyle): Style => {
    if (!override) return style;

    return {
        ...style,
        color: override.color ?? style.color,
        textColor: override.text ?? style.textColor,
        bg: override.bg ?? style.bg,
        dot: override.dot ?? style.dot ?? style.bg,
        border: override.border ?? style.border,
        ring: override.ring ?? style.ring,
    };
};

const normalizeStatus = (status: string): string => {
    const normalized = status?.toLowerCase() ?? WorkflowStatus.PENDING;

    switch (normalized) {
        case 'approved':
        case 'success':
            return WorkflowStatus.COMPLETED;
        case 'rejected':
        case 'error':
        case 'cancelled':
        case 'expired':
            return WorkflowStatus.FAILED;
        case 'not_started':
            return WorkflowStatus.PENDING;
        default:
            return normalized;
    }
};

export const getWorkflowStyle = (status: string, override?: WorkflowStatusStyle): Style => {
    const normalizedStatus = normalizeStatus(status);

    let baseStyle: Style;

    switch (normalizedStatus) {
        case WorkflowStatus.COMPLETED:
            baseStyle = {
                icon: <ThumbsUpIcon strokeWidth={3} />,
                color: "emerald-500",
                textColor: "text-white",
                bg: "bg-emerald-500",
            };
            break;

        case WorkflowStatus.FAILED:
            baseStyle = {
                icon: <X strokeWidth={3} />,
                color: "rose-500",
                textColor: "text-white",
                bg: "bg-rose-500",
            };
            break;

        case WorkflowStatus.RUNNING:
            baseStyle = {
                icon: <CircleDot strokeWidth={2} />,
                color: "sky-500",
                textColor: "text-white",
                bg: "bg-sky-500",
            };
            break;

        case WorkflowStatus.PENDING:
            baseStyle = {
                icon: <Clock strokeWidth={2} />,
                color: "sky-500",
                textColor: "text-white",
                bg: "bg-sky-500",
            };
            break;

        case WorkflowStatus.SKIPPED:
            baseStyle = {
                icon: <Minus strokeWidth={2} />,
                color: "slate-400",
                textColor: "text-white",
                bg: "bg-slate-400",
            };
            break;

        case WorkflowStatus.ON_HOLD:
        case WorkflowStatus.PAUSED:
            baseStyle = {
                icon: <Pause strokeWidth={2} />,
                color: "amber-500",
                textColor: "text-white",
                bg: "bg-amber-500",
            };
            break;

        case WorkflowStatus.WAITING:
            baseStyle = {
                icon: <Clock strokeWidth={2} />,
                color: "blue-500",
                textColor: "text-white",
                bg: "bg-blue-500",
            };
            break;

        default: // any unknown status
            baseStyle = {
                icon: <CircleDot strokeWidth={2} />,
                color: "slate-400",
                textColor: "text-white",
                bg: "bg-slate-400",
            };
            break;
    }

    return applyOverride(baseStyle, override);
};


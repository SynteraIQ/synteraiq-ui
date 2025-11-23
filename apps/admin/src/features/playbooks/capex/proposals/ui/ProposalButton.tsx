import { Button } from "@synteraiq/design-system";
import { cn } from "@synteraiq/design-system/utils";
import { getProposalStyle } from "@/src/features/playbooks/capex/proposals/utils/style";
import { ProposalStatus } from "../model/types";
import React, { ComponentPropsWithoutRef } from "react";


interface ProposalButtonProps extends Omit<ComponentPropsWithoutRef<typeof Button>, 'status'> {
    status: ProposalStatus;
    children?: React.ReactNode;
    className?: string;
    useIcon?: boolean;
    iconClasses?: string;
}

export const ProposalButton = ({ status, children, className, useIcon, iconClasses, ...props }: ProposalButtonProps) => {
    const style = getProposalStyle(status);
    const hasChildren = !!children
    return (
        <Button {...props} className={cn(className, style.bg, style.text)}>
            {useIcon && style.Icon && <style.Icon className={cn(hasChildren && "w-3.5 h-3.5 mr-1.5", iconClasses)} />}
            {children}
        </Button>
    );
};
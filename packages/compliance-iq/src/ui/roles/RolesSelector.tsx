import { beautifyText, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import { Building2 } from "lucide-react";

interface RolesSelectorProps {
    roles: string[];
    value: string;
    onChange: (value: string) => void;
}
export const RolesSelector = ({ roles, value, onChange }: RolesSelectorProps) => {
    return (
        <div>
            <Label htmlFor="role" className="text-xs flex items-center mb-1.5">
                <Building2 className="h-3 w-3 mr-1" />
                Role *
            </Label>

            <Select
                value={value}
                onValueChange={onChange}
            >
                <SelectTrigger id="role" className="h-fit">
                    <SelectValue placeholder="Select a role" />
                </SelectTrigger>

                <SelectContent>
                    {roles.length === 0 ? (
                        <div className="px-2 py-4 text-xs text-muted-foreground text-center">
                            No roles available
                        </div>
                    ) : (
                        roles.map((role) => (
                            <SelectItem
                                key={role}
                                value={role}
                                className="py-2"
                            >
                                {beautifyText(role)}
                            </SelectItem>
                        ))
                    )}
                </SelectContent>
            </Select>
        </div>
    );
};
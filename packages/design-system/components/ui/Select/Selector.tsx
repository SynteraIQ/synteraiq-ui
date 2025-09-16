import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";

interface SelectorProps {
    options: { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
    label: string;
    placeholder?: string;
    emptyMessage?: string;
    disabled?: boolean;
    icon?: React.ReactNode;
}
export const Selector = ({ options, value, onChange, label, placeholder, emptyMessage, disabled, icon }: SelectorProps) => {
    return (
        <div>
            <Label htmlFor="role" className="text-xs flex items-center mb-1.5">
                {icon}
                {label}
            </Label>

            <Select
                value={value}
                onValueChange={onChange}
                disabled={disabled}
            >
                <SelectTrigger id="role" className="h-fit">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>

                <SelectContent>
                    {options.length === 0 ? (
                        <div className="px-2 py-4 text-xs text-muted-foreground text-center">
                            {emptyMessage || 'No options available'}
                        </div>
                    ) : (
                        options.map((option) => (
                            <SelectItem
                                key={option.value}
                                value={option.value}
                                className="py-2"
                            >
                                {option.label}
                            </SelectItem>
                        ))
                    )}
                </SelectContent>
            </Select>
        </div>
    );
};
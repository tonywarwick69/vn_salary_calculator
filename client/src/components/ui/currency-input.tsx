import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: number;
  onValueChange: (value: number) => void;
  label?: string;
}

export const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ className, value, onValueChange, ...props }, ref) => {
    // Format number to string with commas
    const formatValue = (val: number) => {
      if (val === 0 && !props.placeholder) return "0";
      if (val === 0 && props.placeholder) return "";
      return new Intl.NumberFormat('vi-VN').format(val);
    };

    const [displayValue, setDisplayValue] = React.useState(formatValue(value));

    // Update display value when prop value changes externally
    React.useEffect(() => {
      setDisplayValue(formatValue(value));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      // Remove non-digit characters
      const numericValue = parseInt(inputValue.replace(/\D/g, "") || "0", 10);
      
      onValueChange(numericValue);
      setDisplayValue(new Intl.NumberFormat('vi-VN').format(numericValue));
    };

    return (
      <div className="relative">
        <Input
          {...props}
          ref={ref}
          type="text"
          value={displayValue}
          onChange={handleChange}
          className={cn("pr-12 font-mono", className)}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-muted-foreground text-sm font-medium">
          VND
        </div>
      </div>
    );
  }
);
CurrencyInput.displayName = "CurrencyInput";

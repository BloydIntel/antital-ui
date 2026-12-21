"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";

export interface SelectFieldOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  label: string;
  value: string;
  options: SelectFieldOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
  className?: string;
  selectClassName?: string;
  labelClassName?: string;
}

export function SelectField({
  label,
  value,
  options,
  placeholder,
  required = true,
  disabled = false,
  onChange,
  className = "",
  selectClassName = "",
  labelClassName = "text-sm font-medium text-[#252525]",
}: SelectFieldProps) {
  const selectId = useId();

  return (
    <div className={className}>
      <label htmlFor={selectId} className={labelClassName}>
        {label}
        {required && <span className="text-[#D4001A]">*</span>}
      </label>
      <div className="relative mt-2">
        <select
          id={selectId}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={`h-11 w-full appearance-none rounded-lg border border-[#E2E8F0] bg-white px-3.5 pr-10 text-sm text-[#252525] outline-none focus:border-[#30534C] disabled:opacity-100 ${selectClassName}`}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
      </div>
    </div>
  );
}

"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface AdminHeaderFilterOption {
  value: string;
  label: string;
}

interface AdminHeaderFilterProps {
  value: string;
  placeholder: string;
  options: AdminHeaderFilterOption[];
  onChange: (value: string) => void;
  className?: string;
}

export function AdminHeaderFilter({
  value,
  placeholder,
  options,
  onChange,
  className,
}: AdminHeaderFilterProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={placeholder}
        className={`w-fit min-w-[150px] rounded-lg border-[#EAEAEA] bg-white px-3 text-[14px] !h-[42px] ${className ?? ""}`}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="z-50 rounded-md border border-[#EAEAEA] bg-white">
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="cursor-pointer text-[13px]"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

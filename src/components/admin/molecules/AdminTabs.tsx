"use client";

export interface AdminTabOption {
  value: string;
  label: string;
}

interface AdminTabsProps {
  options: AdminTabOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function AdminTabs({ options, value, onChange, className = "" }: AdminTabsProps) {
  return (
    <div className={`flex items-center gap-6 overflow-x-auto border-b border-[#EAEAEA] scrollbar-hide ${className}`}>
      {options.map((option) => {
        const isActive = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`admin-table relative shrink-0 whitespace-nowrap px-4 py-4 transition-colors ${
              isActive
                ? "font-medium text-[#7BA147]"
                : "text-[#858585] hover:text-[#11110F]"
            }`}
          >
            {option.label}
            {isActive && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#A7B832]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

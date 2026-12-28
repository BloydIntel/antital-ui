"use client";

import { Upload } from "lucide-react";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { AdminHeaderFilter, type AdminHeaderFilterOption } from "./AdminHeaderFilter";

export type AdminHeaderActionOption = AdminHeaderFilterOption;

interface AdminHeaderActionsProps {
  filterValue: string;
  filterPlaceholder: string;
  filterOptions: AdminHeaderActionOption[];
  onFilterChange: (value: string) => void;
  onExport: () => void;
}

export function AdminHeaderActions({
  filterValue,
  filterPlaceholder,
  filterOptions,
  onFilterChange,
  onExport,
}: AdminHeaderActionsProps) {
  return (
    <div className="flex items-center gap-3">
        <AdminHeaderFilter
          value={filterValue}
          placeholder={filterPlaceholder}
          options={filterOptions}
          onChange={onFilterChange}
        />

      <OnboardingButton
        label="Export"
        icon={<Upload className="h-4 w-4 text-white" />}
        onClick={onExport}
        className="my-0 h-[42px] max-w-[200px] text-[14px] lg:w-fit"
      />
    </div>
  );
}

"use client";

import { FileText, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface InvestmentMemoViewDialogProps {
  open: boolean;
  companyName: string;
  reviewer: string;
  onClose: () => void;
}

const mockMemo = {
  title: "Techhub Solutions — legal review memo",
  reviewSummary:
    "Thorough legal and corporate compliance due diligence performed on Techhub Solutions. The evaluation covered corporate structure, cap table integrity, intellectual property (IP) assignments, pending or historical litigation, and material commercial agreements.",
  keyFinding:
    "Corporate governance documents are properly structured and in good standing. All core software code and proprietary technologies are legally assigned to the corporate entity via signed Proprietary Information and Inventions Agreements (PIIA) from all founders and early engineers.",
  identifiedRisks:
    "1. Standard employment contracts for two overseas contractors require formal updating to align with local data privacy and IP protection standards.\n2. Minor gap in trademark filings for secondary product sub-brands in international jurisdictions.",
  supportingEvidence:
    "1. Certificate of Incorporation, Memorandum, and Articles of Association.\n2. Fully executed capitalization table and historical stock option ledger.\n3. IP assignment logs and standard customer/vendor template agreements.",
  recommendation: "Proceed",
  rationale:
    "The core legal framework is clean, with no material litigation or existential liabilities identified. The minor contractor and trademark items are administrative and can be resolved as a condition precedent prior to SEC filing and final capital deployment.",
};

export function InvestmentMemoViewDialog({
  open,
  onClose,
}: InvestmentMemoViewDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="investment-memo-view-title"
    >
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[940px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
              <FileText className="h-5 w-5" />
            </span>
            <div className="flex min-w-0 items-center gap-2">
              <h2
                id="investment-memo-view-title"
                className="truncate text-lg font-medium tracking-tight"
              >
                {mockMemo.title}
              </h2>
              <Badge
                variant="outline"
                className="shrink-0 border-[#BCE8B7] px-2 py-0.5 text-xs text-[#36A72E]"
              >
                Complete
              </Badge>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Investment Memo View"
            onClick={onClose}
            className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto px-6 py-6">
          <div className="space-y-5 text-sm">
            <MemoSection
              label="Memo Title"
              value="Techhub Solutions — financial review memo"
            />
            <MemoSection label="Review Summary" value={mockMemo.reviewSummary} />
            <MemoSection label="Key Finding" value={mockMemo.keyFinding} />
            <MemoSection label="Identified Risks" value={mockMemo.identifiedRisks} />
            <MemoSection
              label="Supporting Evidence"
              value={mockMemo.supportingEvidence}
            />
            <div className="border-t border-[#EEEEEE] pt-4">
              <MemoSection
                label="Reviewer Recommendation"
                value={mockMemo.recommendation}
              />
              <div className="mt-5">
                <MemoSection
                  label="Decision Rationale"
                  value={mockMemo.rationale}
                />
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#858585]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8ECEC] text-[10px] font-medium text-[#5D5D5D]">
                TA
              </span>
              <span>Added by Temi Adisa · Just Now</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 border-t border-[#ECECEC] px-6 py-5">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-12 w-full text-sm font-normal"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function MemoSection({ label, value }: { label: string; value: string }) {
  return (
    <section>
      <h3 className="text-sm font-medium text-[#252525]">
        {label} <span className="text-[#D11313]">*</span>
      </h3>
      <p className="mt-2 whitespace-pre-line rounded-xl border border-[#E7E7E7] bg-white px-4 py-4 leading-6 text-[#5D5D5D]">
        {value}
      </p>
    </section>
  );
}

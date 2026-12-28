"use client";

import { FileText, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface InvestmentMemoViewDialogProps {
  open: boolean;
  companyName: string;
  reviewer: string;
  memoTitle?: string;
  onClose: () => void;
}

export function InvestmentMemoViewDialog({
  open,
  memoTitle,
  onClose,
}: InvestmentMemoViewDialogProps) {
  if (!open) return null;
  const title = memoTitle ?? "Investment memo";
  const unavailable = "No persisted memo data is available.";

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
                {title}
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
            <MemoSection label="Memo Title" value={title} />
            <MemoSection label="Review Summary" value={unavailable} />
            <MemoSection label="Key Finding" value={unavailable} />
            <MemoSection label="Identified Risks" value={unavailable} />
            <MemoSection
              label="Supporting Evidence"
              value={unavailable}
            />
            <div className="border-t border-[#EEEEEE] pt-4">
              <MemoSection
                label="Reviewer Recommendation"
                value={unavailable}
              />
              <div className="mt-5">
                <MemoSection
                  label="Decision Rationale"
                  value={unavailable}
                />
              </div>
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

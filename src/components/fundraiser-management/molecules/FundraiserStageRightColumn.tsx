import type { ReactNode } from "react";
import { FileText, MessageSquareText } from "lucide-react";

import {
  FundraiserDetailCard,
  FundraiserStatusBadge,
} from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export interface InvestmentMemoListItem {
  id: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction: () => void;
}

export interface ReviewNoteEntry {
  id: string;
  author: string;
  role?: string;
  timestamp: string;
  body: string;
}

export function FundraiserStageInvestmentMemo({
  title = "",
  status = "Pending",
  reviewer,
  actionLabel = "View",
  onAction,
  items,
  cardClassName,
}: {
  title?: string;
  status?: string;
  reviewer?: string;
  actionLabel?: string;
  onAction?: () => void;
  items?: InvestmentMemoListItem[];
  cardClassName?: string;
}) {
  if (items && items.length > 0) {
    return (
      <FundraiserDetailCard
        title="Investment Memo"
        action={
          <span className="text-sm text-[#858585]">
            {items.length} submitted
          </span>
        }
        className={cardClassName ?? "border-[#DCE5F0]"}
      >
        <div className="divide-y divide-[#EEEEEE]">
          {items.map((memo) => (
            <div
              key={memo.id}
              className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-[14px] font-medium text-[#252525]">
                    {memo.title}
                  </p>
                  {memo.subtitle && (
                    <p className="text-[14px] text-[#858585]">
                      {memo.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <OnboardingButton
                variant="plain"
                label={memo.actionLabel ?? "View"}
                onClick={memo.onAction}
                className="my-0 !h-[33px] max-w-[101px] border-[#EAEAEA] text-[14px]"
              />
            </div>
          ))}
        </div>
      </FundraiserDetailCard>
    );
  }

  return (
    <FundraiserDetailCard
      title="Investment Memo"
      action={
        <span className="rounded border border-[#D9C9F8] px-2 py-1 text-xs text-[#8A5CD1]">
          Internal
        </span>
      }
      className={cardClassName}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_110px_100px_100px] items-center gap-3 text-xs text-[#252525]">
        <span>Document</span>
        <span>Status</span>
        <span>Reviewer</span>
        <span>Action</span>
      </div>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_110px_100px_100px] items-center gap-3 border-t border-[#EEEEEE] pt-4">
        <span className="text-sm">{title}</span>
        <FundraiserStatusBadge status={status} variant="stage" />
        <span className="text-sm text-[#858585]">{reviewer || "—"}</span>
        <Button
          type="button"
          onClick={onAction}
          className={
            actionLabel === "View"
              ? "border border-[#A8A8A8] bg-transparent text-[#11110F] shadow-none hover:bg-[#B9C65B] hover:text-[#11110F]"
              : "bg-[#365F57] text-white"
          }
        >
          {actionLabel}
        </Button>
      </div>
    </FundraiserDetailCard>
  );
}

export function FundraiserStageReviewNotes({
  title = "Review Notes",
  value,
  onChange,
  onSave,
  disabled = false,
  entries,
  placeholder = "Add notes for this screening...",
  buttonVariant = "default",
}: {
  title?: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  disabled?: boolean;
  entries?: ReviewNoteEntry[];
  placeholder?: string;
  buttonVariant?: "default" | "onboarding";
}) {
  const hasEntries = Boolean(entries && entries.length > 0);

  return (
    <FundraiserDetailCard title={title}>
      {hasEntries && (
        <div className="mb-4 space-y-3">
          {entries!.map((entry) => (
            <div
              key={entry.id}
              className="rounded-sm border border-[#EEEEEE] p-4"
            >
              <div className="flex flex-col items-start gap-2 text-[14px] text-[#858585] md:flex-row md:items-center md:justify-between">
                <span>
                  {entry.role
                    ? `${entry.author} (${entry.role})`
                    : entry.author}
                </span>
                <span>{entry.timestamp}</span>
              </div>
              <p className="mt-2 text-[16px] font-medium text-[#252525]">
                {entry.body}
              </p>
            </div>
          ))}
        </div>
      )}

      <Textarea
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={
          hasEntries
            ? "min-h-[96px] resize-none rounded-sm bg-[#F8F9FA] p-4 text-[14px]"
            : "min-h-[105px] resize-none bg-[#FBFBFB]"
        }
      />
      <div className="mt-3 flex justify-end">
        {buttonVariant === "onboarding" ? (
          <OnboardingButton
            variant="plain"
            label="Save Note"
            disabled={disabled}
            onClick={onSave}
            className="my-0 !h-9 !w-fit !px-4 !py-1.5 !text-xs !font-normal"
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={onSave}
          >
            <MessageSquareText className="h-4 w-4" />
            Save Note
          </Button>
        )}
      </div>
    </FundraiserDetailCard>
  );
}

export interface FundraiserStageAuditEvent {
  id: string | number;
  title: string;
  actor: string;
  timestamp: string;
  detail?: ReactNode;
}

export function FundraiserStageAuditTrail({
  events,
  maxHeight = "max-h-[520px]",
}: {
  events: FundraiserStageAuditEvent[];
  maxHeight?: string;
}) {
  return (
    <FundraiserDetailCard title="Audit Trail">
      <div className={`${maxHeight} overflow-y-auto pr-2`}>
        {events.length ? (
          <div className="relative space-y-5 pl-6 before:absolute before:bottom-1 before:left-[5px] before:top-1 before:w-px before:bg-[#E6EEF0]">
            {events.map((event) => (
              <div key={event.id} className="relative">
                <span className="absolute -left-[25px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#E1E6E6] ring-1 ring-[#E1E6E6]" />
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="mt-1 text-xs text-[#858585]">
                      By {event.actor}
                    </p>
                  </div>
                  <span className="text-xs text-[#858585]">
                    {event.timestamp}
                  </span>
                </div>
                {event.detail && (
                  <p className="mt-2 rounded-lg border border-[#E7E7E7] bg-[#FBFBFB] p-3 text-xs text-[#858585]">
                    {event.detail}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#858585]">No audit activity yet.</p>
        )}
      </div>
    </FundraiserDetailCard>
  );
}

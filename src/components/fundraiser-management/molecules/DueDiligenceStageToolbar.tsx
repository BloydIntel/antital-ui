import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DueDiligenceStageToolbarProps {
  reviewer: string;
  reviewers: string[];
  onReviewerChange: (reviewer: string) => void;
  onChangeReviewer?: () => void;
  onPreviousStage?: () => void;
  onNextStage?: () => void;
  previousStageDisabled?: boolean;
  nextStageDisabled?: boolean;
  showNextStageButton?: boolean;
}

export function DueDiligenceStageToolbar({
  reviewer,
  reviewers,
  onReviewerChange,
  onChangeReviewer,
  onPreviousStage,
  previousStageDisabled = false,
  nextStageDisabled = true,
  showNextStageButton = true,
  onNextStage,
}: DueDiligenceStageToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
      <div className="flex items-center gap-3 text-sm">
        <span>Stage Reviewer</span>
        <span className="relative">
          <select
            aria-label="Stage Reviewer"
            value={reviewer}
            onChange={(event) => onReviewerChange(event.target.value)}
            className="h-10 appearance-none rounded-md border border-[#B7B7B7] bg-white px-4 pr-10 text-sm"
          >
            {reviewers.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555]" />
        </span>
        {onChangeReviewer && (
          <Button
            type="button"
            variant="outline"
            onClick={onChangeReviewer}
            className="h-10 text-sm"
          >
            Change Reviewer
          </Button>
        )}
      </div>
      {(onPreviousStage || showNextStageButton) && (
        <div className="flex gap-3">
          {onPreviousStage && (
            <Button
              type="button"
              variant="outline"
              disabled={previousStageDisabled}
              onClick={onPreviousStage}
              className="h-10 text-sm"
            >
              <ChevronLeft className="h-4 w-4" />
              View Previous Stage
            </Button>
          )}
          {showNextStageButton && (
            <Button
              type="button"
              variant="outline"
              disabled={nextStageDisabled}
              onClick={onNextStage}
              className="h-10 text-sm text-[#A2A2A2]"
            >
              View Next Stage
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

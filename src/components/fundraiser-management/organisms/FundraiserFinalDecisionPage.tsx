"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, X } from "lucide-react";

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import {
  FundraiserDetailCard,
  FundraiserStatusBadge as StatusBadge,
} from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import { FundraiserApplicationOverview } from "@/components/fundraiser-management/molecules/FundraiserApplicationOverview";
import { FundraiserStageApprovalBanner } from "@/components/fundraiser-management/molecules/FundraiserStageApprovalBanner";
import {
  FundraiserStageInvestmentMemo,
  type InvestmentMemoListItem,
} from "@/components/fundraiser-management/molecules/FundraiserStageRightColumn";
import { InvestmentMemoViewDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoViewDialog";
import {
  FinalDecisionDialog,
  type FinalDecisionMode,
  type FinalDecisionPayload,
} from "@/components/fundraiser-management/molecules/FinalDecisionDialog";
import {
  useAdminFundraiserApplication,
  useAdminFundraiserDueDiligence,
} from "@/hooks/use-admin-fundraiser-applications";
import {
  dueDiligenceStageRoute,
  formatDate,
  formatDueDiligenceStageLabel,
  readPersistedCommitteeMembers,
  readPersistedFinalDecision,
  readPersistedRegulatoryState,
  toFundraiserApplication,
  writePersistedFinalDecision,
  type FinalFundraiserDecision,
} from "@/services/adminFundraiserApplicationsService";

interface FundraiserFinalDecisionPageProps {
  applicationId: string;
}

export function FundraiserFinalDecisionPage({
  applicationId,
}: FundraiserFinalDecisionPageProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const detailQuery = useAdminFundraiserApplication(applicationId);
  const pipelineQuery = useAdminFundraiserDueDiligence(applicationId);

  const [memoViewOpen, setMemoViewOpen] = useState(false);
  const [selectedMemoTitle, setSelectedMemoTitle] = useState("Investment Memo");
  const [decisionStatus, setDecisionStatus] = useState<
    "In Review" | FinalFundraiserDecision
  >("In Review");
  const [sessionDecisionBanner, setSessionDecisionBanner] = useState<
    "approved" | "rejected" | null
  >(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [decisionDialogMode, setDecisionDialogMode] =
    useState<FinalDecisionMode | null>(null);

  useEffect(() => {
    const persistedDecision = readPersistedFinalDecision(applicationId);
    setDecisionStatus(persistedDecision ?? "In Review");
    setSessionDecisionBanner(null);
    setBannerDismissed(false);
    setFeedback(null);
  }, [applicationId]);

  const application = useMemo(
    () => (detailQuery.data ? toFundraiserApplication(detailQuery.data) : null),
    [detailQuery.data],
  );

  const committeeMembers = useMemo(
    () => readPersistedCommitteeMembers(applicationId),
    [applicationId],
  );

  const regulatoryState = useMemo(
    () => readPersistedRegulatoryState(applicationId),
    [applicationId],
  );

  if (detailQuery.isError || !application) {
    return (
      <main className="min-h-screen bg-[#F8F9F9] px-4 py-6 text-[#171717] md:px-8">
        <div
          className="mx-auto max-w-[1440px] rounded-xl border border-[#E0E7ED] bg-white p-8 text-center"
          role="alert"
        >
          <p className="text-sm text-[#D11313]">
            Unable to load the Final Decision screen.
          </p>
        </div>
      </main>
    );
  }

  const stages = pipelineQuery.data?.stages ?? [];
  const committeeStage = stages.find(
    (stage) => stage.key === "InvestmentCommittee",
  );
  const regulatoryStage = stages.find(
    (stage) => stage.key === "RegulatoryClearance",
  );
  const hasRegulatoryOutcome =
    regulatoryStage?.status === "Cleared" ||
    regulatoryStage?.status === "Not Cleared";
  const hasFinalDecision =
    decisionStatus === "Approved" || decisionStatus === "Rejected";

  const headerStatusLabel = hasFinalDecision
    ? decisionStatus
    : regulatoryStage?.status
      ? formatDueDiligenceStageLabel(regulatoryStage.status)
      : "In Review";

  const committeeStageStatusLabel = committeeStage?.status
    ? formatDueDiligenceStageLabel(committeeStage.status)
    : committeeMembers.some((member) => member.status === "Rejected")
      ? "Rejected"
      : "Approved";

  const completedStagesCount = stages.filter(
    (stage) =>
      stage.status === "Completed" ||
      stage.status === "Cleared" ||
      stage.status === "Not Cleared" ||
      stage.status === "Approved",
  ).length;

  const handleFinalDecisionConfirm = (payload: FinalDecisionPayload) => {
    const nextDecision: FinalFundraiserDecision =
      payload.outcome === "approve" ? "Approved" : "Rejected";

    writePersistedFinalDecision(applicationId, nextDecision);
    setDecisionStatus(nextDecision);
    setSessionDecisionBanner(
      payload.outcome === "approve" ? "approved" : "rejected",
    );
    setBannerDismissed(false);
    setFeedback(
      nextDecision === "Approved"
        ? "Fundraiser approved for campaign setup."
        : "Fundraiser rejection recorded.",
    );

    void queryClient.invalidateQueries({
      queryKey: ["admin-fundraiser-due-diligence", applicationId],
    });
  };

  const memos: InvestmentMemoListItem[] = [
    {
      id: "memo-financial",
      title: `${application.companyName} — financial review memo`,
      subtitle: `Business & Financial Review • ${regulatoryState.reviewer}`,
      onAction: () => {
        setSelectedMemoTitle(
          `${application.companyName} — financial review memo`,
        );
        setMemoViewOpen(true);
      },
    },
    {
      id: "memo-management",
      title: `${application.companyName} — management review memo`,
      subtitle: `Management Review • ${regulatoryState.reviewer}`,
      onAction: () => {
        setSelectedMemoTitle(
          `${application.companyName} — management review memo`,
        );
        setMemoViewOpen(true);
      },
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8F9F9] text-[#171717]">
      <div className="mx-auto max-w-[1440px] space-y-5">
        <a
          href={`/fundraiser-management/due-diligence/${applicationId}`}
          className="hidden lg:inline-flex items-center gap-2 text-sm text-[#858585] hover:text-[#064338]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Due Diligence Pipeline
        </a>

        {sessionDecisionBanner !== null && !bannerDismissed && (
          <FundraiserStageApprovalBanner
            stageName={
              sessionDecisionBanner === "approved"
                ? "Fundraiser approved."
                : "Fundraiser rejected."
            }
            nextStageLabel={
              sessionDecisionBanner === "approved"
                ? "Campaign moved to Campaign Management -> Campaign Setup."
                : "Applicant-facing rejection reason has been recorded."
            }
            variant={
              sessionDecisionBanner === "approved" ? "approved" : "rejected"
            }
            onDismiss={() => setBannerDismissed(true)}
          />
        )}

        <section className="rounded-xl border border-[#E0E7ED] bg-white px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col lg:flex-row items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#B7B7B7] text-lg font-medium text-[#525252]">
                {application.companyName
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <div>
                <div className="flex flex-wrap items-center md:gap-3">
                  <h1 className="text-2xl font-semibold text-[#252525]">
                    {application.companyName}
                  </h1>
                  <StatusBadge status={headerStatusLabel} variant="stage" />
                </div>
                <p className="mt-1 text-sm text-[#858585]">
                  {application.registrationNumber} •{" "}
                  {application.businessSector || "—"} • Submitted{" "}
                  {application.submissionDate}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <OnboardingButton
                type="button"
                variant="danger"
                label="Reject Fundraiser"
                disabled={!hasRegulatoryOutcome || hasFinalDecision}
                icon={<X className="mr-1.5 h-4 w-4" />}
                onClick={() => setDecisionDialogMode("reject")}
                className="my-0 md:w-fit"
              />
              <OnboardingButton
                type="button"
                label="Approve Fundraiser"
                disabled={!hasRegulatoryOutcome || hasFinalDecision}
                onClick={() => setDecisionDialogMode("approve")}
                className="my-0 md:w-fit bg-[#003C34]"
              />
            </div>
          </div>
        </section>

        {feedback && (
          <div
            role="status"
            className="flex items-center justify-between rounded-lg border border-[#BCE8B7] bg-[#F5FFF3] px-4 py-3 text-sm text-[#2F8A29]"
          >
            <span>{feedback}</span>
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setFeedback(null)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <FundraiserDetailCard
          title="Due Diligence Outcomes"
          action={
            <span className="text-sm text-[#45B424]">
              Stages {completedStagesCount} of {stages.length || 5}
            </span>
          }
          className="border-[#DCE5F0]"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {stages.map((stage, index) => (
              <div
                key={stage.key}
                className="flex flex-col justify-between rounded-xl border border-[#EAEAEA] p-4"
              >
                <div className="-mx-4 border-b border-[#EAEAEA] px-4 pb-4">
                  <p className="text-sm text-[#858585]">Stage {index + 1}</p>
                  <div className="mt-1 flex items-start justify-between gap-2">
                    <h2 className="text-base font-medium text-[#252525]">
                      {stage.name}
                    </h2>
                    <StatusBadge
                      status={formatDueDiligenceStageLabel(stage.status)}
                      variant="stage"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-[#858585]">
                    {[
                      stage.assignedReviewer ?? regulatoryState.reviewer,
                      stage.reviewDate
                        ? formatDate(stage.reviewDate)
                        : undefined,
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                </div>
                <OnboardingButton
                  variant="plain"
                  label="View Stage"
                  onClick={() =>
                    router.push(
                      dueDiligenceStageRoute(applicationId, stage.key),
                    )
                  }
                  className="border-[#EAEAEA]"
                />
              </div>
            ))}
          </div>
        </FundraiserDetailCard>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(340px,0.9fr)_minmax(420px,1.1fr)]">
          <FundraiserApplicationOverview
            companyName={application.companyName}
            registrationNumber={application.registrationNumber}
            businessSector={application.businessSector}
            businessSize={application.businessSize}
            fundingTarget={application.fundingTarget}
            investmentType={application.instrumentType}
            investmentRound={application.investmentRound}
            submissionDate={application.submissionDate}
            businessDescription={application.businessDescription}
          />

          <div className="space-y-5">
            <FundraiserDetailCard
              title="Investment Committee Decision"
              action={
                <StatusBadge
                  status={committeeStageStatusLabel}
                  variant="stage"
                />
              }
              className="border-[#DCE5F0]"
            >
              <div className="divide-y divide-[#EEEEEE]">
                {committeeMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <p className="text-sm text-[#252525]">
                      <span className="font-medium">{member.name}</span>
                      <span className="mx-1.5 text-[#858585]">•</span>
                      <span className="text-[#525252]">{member.role}</span>
                    </p>
                    <StatusBadge status={member.status} variant="stage" />
                  </div>
                ))}
              </div>
            </FundraiserDetailCard>

            <FundraiserStageInvestmentMemo items={memos} />
          </div>
        </div>

        <FinalDecisionDialog
          open={decisionDialogMode !== null}
          mode={decisionDialogMode ?? "approve"}
          companyName={application.companyName}
          reviewerName={regulatoryState.reviewer}
          onClose={() => setDecisionDialogMode(null)}
          onConfirm={handleFinalDecisionConfirm}
        />

        <InvestmentMemoViewDialog
          open={memoViewOpen}
          companyName={selectedMemoTitle}
          reviewer={regulatoryState.reviewer}
          onClose={() => setMemoViewOpen(false)}
        />
      </div>
    </main>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { ChangeReviewerDialog } from "@/components/fundraiser-management/molecules/ChangeReviewerDialog";
import { DueDiligenceStageToolbar } from "@/components/fundraiser-management/molecules/DueDiligenceStageToolbar";
import {
  FundraiserDetailCard,
  FundraiserStatusBadge as StatusBadge,
} from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import { FundraiserStageApprovalBanner } from "@/components/fundraiser-management/molecules/FundraiserStageApprovalBanner";
import {
  FundraiserStageAuditTrail,
  type FundraiserStageAuditEvent,
} from "@/components/fundraiser-management/molecules/FundraiserStageRightColumn";
import { useAdminFundraiserApplication } from "@/hooks/use-admin-fundraiser-applications";
import {
  COMMITTEE_REVIEWERS,
  dueDiligenceStageRoute,
  finalDecisionRoute,
  formatDate,
  markMockRegulatoryStageCleared,
  markMockRegulatoryStageNotCleared,
  readPersistedRegulatoryState,
  toFundraiserApplication,
  writePersistedRegulatoryState,
  type RegulatoryDocumentItem,
  type RegulatoryStageOutcome,
} from "@/services/adminFundraiserApplicationsService";
import {
  RegulatoryUploadPayload,
  UploadRegulatoryDocumentDialog,
} from "../molecules/UploadRegulatoryDocumentDialog";
import {
  RecordRegulatoryDecisionDialog,
  type RegulatoryDecisionPayload,
} from "../molecules/RecordRegulatoryDecisionDialog";

interface FundraiserRegulatoryClearancePageProps {
  applicationId: string;
}

function RegulatorySkeleton() {
  return (
    <main className="min-h-screen bg-[#F8F9F9] px-4 py-6 text-[#171717] md:px-8">
      <div className="mx-auto max-w-[1440px] space-y-5">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    </main>
  );
}

export function FundraiserRegulatoryClearancePage({
  applicationId,
}: FundraiserRegulatoryClearancePageProps) {
  const router = useRouter();
  const detailQuery = useAdminFundraiserApplication(applicationId);

  const [reviewer, setReviewer] = useState(COMMITTEE_REVIEWERS[0]);
  const [changeReviewerOpen, setChangeReviewerOpen] = useState(false);
  const [documents, setDocuments] = useState<RegulatoryDocumentItem[]>([]);
  const [cleared, setCleared] = useState(false);
  const [clearedAt, setClearedAt] = useState<string | undefined>(undefined);
  const [decisionOutcome, setDecisionOutcome] =
    useState<RegulatoryStageOutcome | null>(null);
  const [finalDecision, setFinalDecision] = useState<
    "Approved" | "Rejected" | null
  >(null);
  const [auditTrail, setAuditTrail] = useState<FundraiserStageAuditEvent[]>([]);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [decisionDialogOpen, setDecisionDialogOpen] = useState(false);
  const [sessionOutcomeBanner, setSessionOutcomeBanner] =
    useState<RegulatoryStageOutcome | null>(null);

  useEffect(() => {
    const persisted = readPersistedRegulatoryState(applicationId);
    setReviewer(persisted.reviewer);
    setDocuments(persisted.documents);
    setCleared(persisted.cleared);
    setClearedAt(persisted.clearedAt);
    setDecisionOutcome(persisted.decisionOutcome);
    setFinalDecision(persisted.finalDecision);
    setAuditTrail(persisted.auditTrail);
    setSessionOutcomeBanner(null);
    setBannerDismissed(false);
    setHydrated(true);
  }, [applicationId]);

  useEffect(() => {
    if (!hydrated) return;
    writePersistedRegulatoryState(applicationId, {
      reviewer,
      documents,
      cleared,
      clearedAt,
      decisionOutcome,
      finalDecision,
      auditTrail,
    });
  }, [
    applicationId,
    auditTrail,
    cleared,
    clearedAt,
    decisionOutcome,
    documents,
    finalDecision,
    hydrated,
    reviewer,
  ]);

  const application = useMemo(
    () => (detailQuery.data ? toFundraiserApplication(detailQuery.data) : null),
    [detailQuery.data],
  );

  const evidenceOptions = documents
    .filter((doc) => doc.submissionStatus === "Submitted")
    .map((doc) => ({
      id: doc.id,
      label: doc.fileName
        ? `${doc.documentType} (${doc.fileName})`
        : doc.documentType,
      fileName: doc.fileName ?? doc.documentType,
    }));

  const appendAudit = (title: string, detail?: string) => {
    setAuditTrail((prev) => [
      {
        id: `reg-${Date.now()}`,
        title,
        actor: `${reviewer} (Admin)`,
        timestamp: "Just now",
        detail,
      },
      ...prev,
    ]);
  };

  const handleUploadSubmit = (payload: RegulatoryUploadPayload) => {
    const nextDoc: RegulatoryDocumentItem = {
      id: `doc-${Date.now()}`,
      documentType:
        payload.uploadType === "Upload Correspondence"
          ? "Clearance Document"
          : payload.uploadType,
      date: payload.formattedDate,
      submissionStatus: "Submitted",
      fileName: payload.file.name,
    };

    setDocuments((prev) => [...prev, nextDoc]);
    appendAudit(
      "Regulatory document uploaded",
      `${nextDoc.documentType} (${payload.file.name})`,
    );
    setFeedback("Regulatory document uploaded. Record Decision is now active.");
  };

  const handleDecisionConfirm = (payload: RegulatoryDecisionPayload) => {
    const normalizedOutcome: RegulatoryStageOutcome =
      payload.decision === "Not-Cleared" ? "Not Cleared" : "Cleared";
    const isCleared = normalizedOutcome === "Cleared";
    const recordedAt =
      payload.formattedDate || formatDate(new Date().toISOString());

    setCleared(isCleared);
    setClearedAt(recordedAt);
    setDecisionOutcome(normalizedOutcome);
    setSessionOutcomeBanner(normalizedOutcome);
    setBannerDismissed(false);

    if (isCleared) {
      markMockRegulatoryStageCleared(applicationId);
    } else {
      markMockRegulatoryStageNotCleared(applicationId);
    }

    appendAudit(
      `Regulatory decision recorded: ${normalizedOutcome}`,
      payload.note,
    );
    setFeedback(
      isCleared
        ? "Regulatory clearance recorded. You can now proceed to Final Decision."
        : "Regulatory non-clearance recorded. You can now proceed to Final Decision.",
    );
  };

  if (detailQuery.isLoading && !detailQuery.data) return <RegulatorySkeleton />;

  if (detailQuery.isError || !application) {
    return (
      <main className="min-h-screen bg-[#F8F9F9] px-4 py-6 text-[#171717] md:px-8">
        <div
          className="mx-auto max-w-[1440px] rounded-xl border border-[#E0E7ED] bg-white p-8 text-center"
          role="alert"
        >
          <p className="text-sm text-[#D11313]">
            Unable to load the Regulatory Clearance stage.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => void detailQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      </main>
    );
  }

  const hasDocuments = documents.length > 0;
  const resolvedOutcome: RegulatoryStageOutcome | null =
    decisionOutcome ?? (cleared ? "Cleared" : null);
  const hasRecordedOutcome = resolvedOutcome !== null;
  const canRecordDecision = hasDocuments && !hasRecordedOutcome;
  const statusLabel = resolvedOutcome ?? "In Review";

  return (
    <main className="min-h-screen bg-[#F8F9F9] text-[#171717]">
      <div className="mx-auto max-w-[1440px] space-y-5">
        <a
          href={`/fundraiser-management/due-diligence/${applicationId}`}
          className="hidden items-center gap-2 text-sm text-[#858585] hover:text-[#064338] lg:inline-flex"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Due Diligence Pipeline
        </a>

        {sessionOutcomeBanner !== null && !bannerDismissed && (
          <FundraiserStageApprovalBanner
            stageName={
              resolvedOutcome === "Cleared"
                ? "Regulatory Clearance approved."
                : "Regulatory Clearance not cleared."
            }
            nextStageLabel="All stages complete. The application is ready for the final fundraise decision."
            variant={resolvedOutcome === "Cleared" ? "approved" : "rejected"}
            onDismiss={() => setBannerDismissed(true)}
          />
        )}

        <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E7E7] px-6 py-6">
            <div>
              <p className="text-sm text-[#858585]">Stage 5 of 5</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold text-[#252525]">
                  Regulatory Clearance
                </h1>
                <StatusBadge status={statusLabel} variant="application" />
              </div>
              {hasRecordedOutcome && clearedAt && (
                <p className="mt-2 text-xs text-[#858585]">
                  {reviewer} • {clearedAt}
                </p>
              )}
            </div>

            {hasRecordedOutcome ? (
              <OnboardingButton
                type="button"
                label="Go to Final Decision"
                onClick={() => router.push(finalDecisionRoute(applicationId))}
                className="my-0 bg-[#003C34] text-white lg:w-fit"
              />
            ) : (
              <OnboardingButton
                type="button"
                label="Record Decision"
                disabled={!canRecordDecision}
                onClick={() => setDecisionDialogOpen(true)}
                className={
                  canRecordDecision
                    ? "my-0 bg-[#003C34] text-white lg:w-fit"
                    : "my-0 bg-[#DDE3E1] text-white disabled:cursor-not-allowed disabled:opacity-60 lg:w-fit"
                }
              />
            )}
          </div>

          <DueDiligenceStageToolbar
            reviewer={reviewer}
            reviewers={COMMITTEE_REVIEWERS}
            onReviewerChange={setReviewer}
            onChangeReviewer={() => setChangeReviewerOpen(true)}
            onPreviousStage={() =>
              router.push(
                dueDiligenceStageRoute(applicationId, "InvestmentCommittee"),
              )
            }
            showNextStageButton={hasRecordedOutcome}
            nextStageDisabled={!hasRecordedOutcome}
            onNextStage={() => router.push(finalDecisionRoute(applicationId))}
          />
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
          title={
            hasDocuments ? "Regulatory Correspondence" : "Regulatory Documents"
          }
          action={
            <span className="text-sm text-[#858585]">
              {documents.length}{" "}
              {documents.length === 1 ? "document" : "documents"}
            </span>
          }
          className="border-[#DCE5F0]"
        >
          {!hasDocuments ? (
            <div className="rounded-lg border border-[#F5E3B3] bg-[#FFFDF7] px-4 py-3.5 text-sm text-[#C88A1E]">
              No documents yet. Upload the regulator&apos;s letters and filings
              as they arrive.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-[16px]">
                <thead>
                  <tr className="border-b border-[#EAEAEA] text-sm text-[#525252]">
                    <th className="py-3 font-medium">Document type</th>
                    <th className="py-3 text-right font-medium">Date</th>
                    <th className="py-3 text-right font-medium">
                      Submission Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA]">
                  {documents.map((doc) => (
                    <tr key={doc.id}>
                      <td className="py-4 font-medium text-[#252525]">
                        {doc.documentType}
                      </td>
                      <td className="py-4 text-right text-[#525252]">
                        {doc.date}
                      </td>
                      <td className="py-4 text-right">
                        <StatusBadge status={doc.submissionStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4">
            <OnboardingButton
              type="button"
              label="Upload Document"
              icon={<Upload className="mr-1.5 h-4 w-4" />}
              onClick={() => setUploadDialogOpen(true)}
              className="my-0 !w-full bg-[#003C34] text-white"
            />
          </div>
        </FundraiserDetailCard>

        <FundraiserStageAuditTrail
          events={auditTrail}
          maxHeight="max-h-[360px]"
        />

        <ChangeReviewerDialog
          open={changeReviewerOpen}
          stageName="Regulatory Clearance"
          companyName={application.companyName}
          currentReviewer={reviewer}
          reviewers={COMMITTEE_REVIEWERS}
          onClose={() => setChangeReviewerOpen(false)}
          onConfirm={(nextReviewer) => {
            setReviewer(nextReviewer);
            setChangeReviewerOpen(false);
            appendAudit("Reviewer changed", `Assigned to ${nextReviewer}`);
            setFeedback(`Reviewer changed to ${nextReviewer}.`);
          }}
        />

        <UploadRegulatoryDocumentDialog
          open={uploadDialogOpen}
          companyName={application.companyName}
          onClose={() => setUploadDialogOpen(false)}
          onSubmit={handleUploadSubmit}
        />

        <RecordRegulatoryDecisionDialog
          open={decisionDialogOpen}
          companyName={application.companyName}
          reviewerName={reviewer}
          evidenceOptions={evidenceOptions}
          successActionLabel="Back to Applicant page"
          onClose={() => setDecisionDialogOpen(false)}
          onDecisionConfirm={handleDecisionConfirm}
        />
      </div>
    </main>
  );
}

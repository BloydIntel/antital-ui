"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Globe2,
  Instagram,
  Linkedin,
  MessageSquareText,
  Plus,
  RotateCcw,
  X,
  LockKeyhole
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import {
  DecisionDialog,
  type DecisionConfirmPayload,
  type DecisionType,
} from "@/components/fundraiser-management/molecules/DecisionDialog";
import { DocumentPreviewDialog } from "@/components/fundraiser-management/molecules/DocumentPreviewDialog";
import {
  FundraiserCompanyLogo,
  FundraiserDetailCard as Card,
  FundraiserDetailDefinition as DefinitionItem,
  FundraiserStatusBadge as StatusBadge,
} from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import type {
  FundraiserApplication,
  FundraiserDocument,
} from "@/components/fundraiser-management/types";
import {
  useAdminFundraiserApplication,
  useAdminFundraiserApplicationMutation,
} from "@/hooks/use-admin-fundraiser-applications";
import {
  adminFundraiserApplicationsService,
  formatAuditTrailDetail,
  formatAuditTrailTitle,
  toFundraiserApplication,
} from "@/services/adminFundraiserApplicationsService";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";

interface FundraiserApplicationPageProps {
  applicationId: string;
}

function cloneApplication(
  application: FundraiserApplication,
): FundraiserApplication {
  return {
    ...application,
    documents: application.documents.map((document) => ({ ...document })),
    notes: application.notes.map((note) => ({ ...note })),
    auditTrail: application.auditTrail.map((event) => ({ ...event })),
    statusHistory: (application.statusHistory ?? []).map((entry) => ({ ...entry })),
    informationRequests: [...application.informationRequests],
  };
}

function DocumentRow({
  document,
  onOpen,
  onDownload,
}: {
  document: FundraiserDocument;
  onOpen: () => void;
  onDownload: () => void;
}) {
  const reviewed = document.reviewStatus === "Reviewed";
  const displayStatus = reviewed
    ? "Reviewed"
    : document.reviewStatus === "Replacement Requested"
      ? "Changes Requested"
      : document.reviewStatus;
  const metadata = [document.fileType, document.size, document.uploadedAt ? `Uploaded ${document.uploadedAt}` : undefined]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="grid gap-3 border-t border-[#EEEEEE] py-4 first:border-t-0 sm:grid-cols-[minmax(0,1fr)_160px_128px] sm:items-center sm:gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
          <FileText className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#252525]">
            {document.name}
          </p>
          {metadata && <p className="mt-1 text-xs text-[#858585]">{metadata}</p>}
        </div>
      </div>
      <StatusBadge status={displayStatus} />
      <div className="flex items-center justify-end gap-2">
        <OnboardingButton
          variant="plain"
          label={
            <>
              <Eye className="h-3.5 w-3.5" />
              {reviewed ? "View" : "Preview"}
            </>
          }
          onClick={onOpen}
          className="my-0 !h-8 !w-fit !px-3 !py-2 !text-xs !font-normal"
        />
        <button
          type="button"
          onClick={onDownload}
          aria-label={`Download ${document.name}`}
          className="rounded-md border border-[#A8A8A8] p-2 text-[#858585] transition-colors hover:bg-[#B9C65B] hover:text-[#11110F]"
        >
          <Download className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function FundraiserApplicationPage({
  applicationId,
}: FundraiserApplicationPageProps) {
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const detailQuery = useAdminFundraiserApplication(applicationId);
  const mutations = useAdminFundraiserApplicationMutation(applicationId);
  const initialApplication = useMemo(
    () => (detailQuery.data ? toFundraiserApplication(detailQuery.data) : null),
    [detailQuery.data],
  );
  const [application, setApplication] = useState<FundraiserApplication | null>(
    null,
  );
  const [selectedDocument, setSelectedDocument] =
    useState<FundraiserDocument | null>(null);
  const [documentMode, setDocumentMode] = useState<"preview" | "review">(
    "preview",
  );
  const [decisionType, setDecisionType] = useState<DecisionType | null>(null);
  const [replacementDocument, setReplacementDocument] = useState<FundraiserDocument | null>(null);
  const [newNote, setNewNote] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    if (initialApplication) {
      setApplication(cloneApplication(initialApplication));
      setBannerDismissed(false);
    }
  }, [initialApplication]);

  if (detailQuery.isLoading)
    return <ApplicationDetailSkeleton />;
  if (detailQuery.isError || !application)
    return (
      <main
        className="mx-auto max-w-[1440px] py-16 text-center text-sm text-[#D11313]"
        role="alert"
      >
        Unable to load this application.
      </main>
    );
  
  const roleFromUser = currentUser?.role;
// TODO: Remove `|| true` once role-based access control is wired codebase-wide
const isSuperAdmin =
  roleFromUser?.replace(/[\s_-]+/g, "").toLowerCase() === "superadmin" || true;

  const reviewableDocuments = application.documents.filter(
    (document) => document.available !== false,
  );
  const reviewedCount = reviewableDocuments.filter(
    (document) => document.reviewStatus === "Reviewed",
  ).length;

  const isPreApproved =
    application.status === "Pre-approved" || application.status === "Approved";
  const isRejected = application.status === "Rejected";
  const isFinalDecision = isPreApproved || isRejected;

  const hasUnresolvedDocument = reviewableDocuments.some(
    (document) => document.reviewStatus !== "Reviewed",
  );
  const hasPendingInformationRequest =
    application.status === "Information Requested";
  const isEligibleForPreApproval =
    !isFinalDecision &&
    !hasPendingInformationRequest &&
    !hasUnresolvedDocument &&
    reviewableDocuments.length > 0;

  const latestHistory = application.statusHistory?.[0];
  const isUnderReassessment =
    !isFinalDecision &&
    Boolean(
      latestHistory &&
      /reassess/i.test(
        `${latestHistory.fromStatus ?? ""} ${latestHistory.toStatus ?? ""} ${latestHistory.internalNotes ?? ""}`,
      ),
    );

  const displayStatusLabel = isUnderReassessment
    ? "Under Reassessment"
    : application.status;

  const canCreateFundraise =
    application.canCreateFundraise ?? isPreApproved;

  const eligibilityLabel = canCreateFundraise
    ? "Eligible"
    : isEligibleForPreApproval
      ? "Eligible for pre-approval"
      : "Not yet eligible";

  const latestRejectionEntry = application.statusHistory?.find(
    (entry) => entry.toStatus.toLowerCase() === "rejected",
  );
  const latestDecisionEntry = application.statusHistory?.[0];

  const companySocials = [
    { label: "LinkedIn", value: application.company.linkedin, icon: Linkedin },
    { label: "X", value: application.company.xHandle, icon: Globe2 },
    {
      label: "Instagram",
      value: application.company.instagram,
      icon: Instagram,
    },
  ].filter((social) => Boolean(social.value));

  const openDocument = async (
    document: FundraiserDocument,
    mode: "preview" | "review",
  ) => {
    const accessible = await handleDocumentAccess(document);
    setDocumentMode(mode);
    setSelectedDocument(accessible);
  };

  const handleReviewed = async (
    document: FundraiserDocument,
    note: string,
    replacementRequested = false,
  ) => {
    const result = replacementRequested
      ? await mutations.requestReplacement.mutateAsync({
          documentKey: document.id,
          internalNotes: note,
        })
      : await mutations.reviewDocument.mutateAsync({
          documentKey: document.id,
          internalNotes: note,
        });
    setApplication(toFundraiserApplication(result));
    setFeedback(
      replacementRequested
        ? `Replacement requested for ${document.name}.`
        : `${document.name} marked as reviewed.`,
    );
  };

  const handleRejectDocument = async (
    document: FundraiserDocument,
    note: string,
  ) => {
    const result = await mutations.rejectDocument.mutateAsync({
      documentKey: document.id,
      internalNotes: note,
    });
    setApplication(toFundraiserApplication(result));
    setFeedback(`${document.name} rejected.`);
  };

  const handleDecision = async (payload: DecisionConfirmPayload | string) => {
    if (!decisionType) return;

    if (decisionType === "reassess") {
      if (!isSuperAdmin) {
        setFeedback("Only a Super Admin can reassess a screening decision.");
        setDecisionType(null);
        return;
      }
      const reason = typeof payload === "string" ? payload : payload.note;
      const result = await mutations.reassess.mutateAsync(reason);
      setApplication(toFundraiserApplication(result));
      setDecisionType(null);
      setFeedback("Application reopened for reassessment.");
      return;
    }

    const note = typeof payload === "string" ? payload : payload.note;
    const applicantMessage = typeof payload === "string" ? undefined : payload.applicantMessage;

    if (decisionType === "replacement") {
      const lines = note.split("\n");
      const documentName = lines.find((line) => line.startsWith("Document:"))?.replace("Document:", "").trim() ?? "";
      const selected = application.documents.find(
        (document) =>
          document.name === documentName ||
          (documentName === "Memorandum and Articles of Association" &&
            document.name === "Memorandum Articles"),
      );
      if (!selected) return;
      const result = await mutations.requestReplacement.mutateAsync({ documentKey: selected.id, internalNotes: note });
      setApplication(toFundraiserApplication(result));
      setFeedback(`Changes requested for ${selected.name}.`);
      return;
    }

    if (decisionType === "information") {
      const lines = note.split("\n");
      const documentName =
        lines
          .find((line) => line.startsWith("Document:"))
          ?.replace("Document:", "")
          .trim() ?? "";
      const selected = application.documents.find(
        (document) => document.name === documentName,
      );

      const result = await mutations.requestInformation.mutateAsync({
        documentKey: selected?.id ?? "",
        request:
          lines
            .find((line) => line.startsWith("Reason:"))
            ?.replace("Reason:", "")
            .trim() ?? note,
        instructions:
          lines
            .find((line) => line.startsWith("Instruction:"))
            ?.replace("Instruction:", "")
            .trim() ?? note,
        internalNotes:
          lines
            .find((line) => line.startsWith("Internal notes:"))
            ?.replace("Internal notes:", "")
            .trim() ?? note,
      });
      setApplication(toFundraiserApplication(result));
      setDecisionType(null);
      setFeedback("Additional information requested.");
      return;
    }

    const result = await mutations.decide.mutateAsync({
      decision: decisionType === "preapprove" ? "PreApproved" : "Rejected",
      internalNotes: note,
      applicantMessage,
    });
    setApplication(toFundraiserApplication(result));
    setDecisionType(null);
    setFeedback(
      decisionType === "preapprove"
        ? "Company pre-approved."
        : "Application rejected.",
    );
  };

  const handleSaveNote = async () => {
    if (!newNote.trim()) return;
    const result = await mutations.addNote.mutateAsync(newNote.trim());
    setApplication(toFundraiserApplication(result));
    setNewNote("");
    setFeedback("Review note saved.");
  };

  const handleDocumentAccess = async (document: FundraiserDocument) => {
    try {
      const access = await adminFundraiserApplicationsService.accessDocument(
        applicationId,
        document.id,
      );
      return { ...document, previewUrl: access.url };
    } catch {
      setFeedback("This document could not be opened.");
      return document;
    }
  };

  const handleDocumentDownload = async (document: FundraiserDocument) => {
    const accessible = await handleDocumentAccess(document);
    if (accessible.previewUrl)
      window.open(accessible.previewUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 text-[#11110F]">
      <button
        type="button"
        onClick={() => router.push("/fundraiser-management")}
        className="inline-flex items-center gap-2 text-sm text-[#858585] hover:text-[#11110F]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Fundraiser Management
      </button>

      {!bannerDismissed && isPreApproved && (
       <section
          role="status"
          className="flex items-center justify-between gap-4 rounded-lg border border-[#45B424] bg-white p-4"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#C1F0B2] text-[#45B424]">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[18px] font-medium text-[#45B424]">
                Company Successfully Pre-Approved.
              </p>
              <p className="mt-1 text-sm text-[#7A7A7A]">
                {application.companyName} can now prepare a fundraising application. No fundraise has been approved and nothing has been published.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss pre-approval banner"
            onClick={() => setBannerDismissed(true)}
            className="rounded-md p-1.5 text-[#374151] transition-colors hover:bg-[#F3F4F6] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </section>
      )}

      {!bannerDismissed && isRejected && (
        <section
          role="alert"
          className="flex items-center justify-between gap-4 rounded-lg border border-[#D4001A] bg-white p-4"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-[#FFD2D3] text-[#D4001A]">
              <X className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[18px] font-medium text-[#D4001A]">
                Company Rejected
              </p>
              <p className="mt-1 text-sm text-[#858585]">
                The applicant has been notified with the applicant-facing reason only. Fundraise creation stays unavailable for this company.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss rejection banner"
            onClick={() => setBannerDismissed(true)}
            className="rounded-md p-1.5 text-[#374151] transition-colors hover:bg-[#F3F4F6] cursor-pointer"
          >
             <X className="h-5 w-5" />
          </button>
        </section>
      )}


      <section className="rounded-xl border border-[#E0E7ED] bg-white">
        <div className="flex flex-col gap-5 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <FundraiserCompanyLogo
              src={application.company.logoUrl}
              className="h-16 w-16 rounded-full"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold">
                  {application.companyName}
                </h1>
                <StatusBadge status={displayStatusLabel} />
              </div>
              <p className="mt-2 text-xs text-[#858585]">
                {application.registrationNumber} <span className="mx-2">•</span>{" "}
                {application.businessSector} <span className="mx-2">•</span>{" "}
                Submitted {application.submissionDate}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {isFinalDecision ? (
              <>
                {isSuperAdmin && (
                  <OnboardingButton
                    variant="plain"
                    label={
                      <>
                        <RotateCcw className="h-4 w-4" />
                        Reassess Screening
                      </>
                    }
                    onClick={() => setDecisionType("reassess")}
                    className="my-0 !h-10 !w-fit !border-[#35645C] !px-4 !py-2 !text-sm !font-normal !text-[#35645C]"
                  />
                )}

                <OnboardingButton
                  label={
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Pre-Approve
                    </>
                  }
                  disabled={!isEligibleForPreApproval}
                  onClick={() => setDecisionType("preapprove")}
                  className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
                />
              </>
            ) : (
              <>
                <OnboardingButton
                  variant="plain"
                  label={
                    <>
                      <X className="h-4 w-4" />
                      Reject
                    </>
                  }
                  onClick={() => setDecisionType("reject")}
                  className="my-0 !h-10 !w-fit !border-[#D4001A] !px-4 !py-2 !text-sm !font-normal !text-[#D4001A] hover:!text-[#11110F]"
                />
                <OnboardingButton
                  variant="plain"
                  label={
                    <>
                      <Plus className="h-4 w-4" />
                      Information Requested
                    </>
                  }
                  onClick={() => setDecisionType("information")}
                  className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal !text-[#4E4E4E]"
                />
                <OnboardingButton
                  label={
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Pre-Approve
                    </>
                  }
                  disabled={!isEligibleForPreApproval}
                  onClick={() => setDecisionType("preapprove")}
                  className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
                />
              </>
            )}
          </div>
        </div>

        {isFinalDecision && (
          <div className="flex items-center gap-2 border-t border-[#EAEAEA] p-4 text-[#858585]">
            <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-[#858585]" />
            <p className="text-xs">
              Initial screening decision recorded
              {latestDecisionEntry?.changedByName
                ? ` by ${latestDecisionEntry.changedByName}${
                    latestDecisionEntry.changedByRole
                      ? ` (${latestDecisionEntry.changedByRole})`
                      : ""
                  }`
                : ""}
              {latestDecisionEntry?.changedAt
                ? ` on ${latestDecisionEntry.changedAt}`
                : ""}
              . Only a Super Admin can reassess.
            </p>
          </div>
        )}
      </section>

      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between rounded-lg border border-[#CDE8C5] bg-[#F3FFF0] px-4 py-3 text-sm text-[#388B2E]"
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

     {isRejected ? (
        <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
          <div className="flex items-center justify-between border-b border-[#E7E7E7] px-4 py-4">
            <h2 className="text-[18px] font-medium text-[#D4001A]">
              Rejection Decision
            </h2>
            <Badge
              variant="outline"
              className="rounded-md border-[#D4001A] bg-[#FCFCFC] px-2 py-1 text-[12px] font-normal text-[#D4001A]"
            >
              Rejected
            </Badge>
          </div>
          <div className="space-y-2 p-4">
            <div>
              <p className="text-sm font-medium text-[#252525]">
                Applicant-facing reason
              </p>
              <p className="mt-2 text-sm text-[#5D5D5D]">
                {latestRejectionEntry?.applicantMessage ||
                  latestDecisionEntry?.applicantMessage ||
                  "—"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-[#252525]">
                Internal Note
              </p>
              <p className="mt-2 text-sm text-[#5D5D5D]">
                {latestRejectionEntry?.internalNotes ||
                  latestDecisionEntry?.internalNotes ||
                  "—"}
              </p>
            </div>
            {(latestRejectionEntry?.changedByName ||
              latestDecisionEntry?.changedByName ||
              latestRejectionEntry?.changedAt ||
              latestDecisionEntry?.changedAt) && (
              <p className="text-xs text-[#858585]">
                {[
                  [
                    latestRejectionEntry?.changedByName ||
                      latestDecisionEntry?.changedByName
                      ? `By ${latestRejectionEntry?.changedByName ?? latestDecisionEntry?.changedByName}`
                      : null,
                    latestRejectionEntry?.changedByRole ||
                      latestDecisionEntry?.changedByRole
                      ? `(${latestRejectionEntry?.changedByRole ?? latestDecisionEntry?.changedByRole})`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" "),
                  latestRejectionEntry?.changedAt ??
                    latestDecisionEntry?.changedAt,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
        </section>
      ) : isPreApproved ? (
        <Card
          title="Fundraising Eligibility"
          action={
            <Badge
              variant="outline"
              className="rounded-md border-[#45B424] bg-[#FCFCFC] px-2 py-1 text-[12px] font-normal text-[#45B424]"
            >
              Eligible
            </Badge>
          }
        >
          <div className="space-y-2">
            <div>
              <p className="text-sm font-medium text-[#252525]">
                Internal Note
              </p>
              <p className="mt-2 text-sm text-[#5D5D5D]">
                {latestDecisionEntry?.internalNotes ||
                  "This company is pre-approved and may prepare a fundraising application. Each application goes through the five-stage due diligence before any fundraise is approved."}
              </p>
              {(latestDecisionEntry?.changedByName ||
                latestDecisionEntry?.changedAt) && (
                <p className="mt-2 text-xs text-[#858585]">
                  {[
                    [
                      latestDecisionEntry?.changedByName
                        ? `By ${latestDecisionEntry.changedByName}`
                        : null,
                      latestDecisionEntry?.changedByRole
                        ? `(${latestDecisionEntry.changedByRole})`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" "),
                    latestDecisionEntry?.changedAt,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
           {application.hasSubmittedFundraise === false && (
              <p className="pt-1 text-sm text-[#858585]">
                No fundraising application submitted yet.
              </p>
            )}
          </div>
        </Card>
      ) : (
        <Card
          title="Fundraising Eligibility"
          action={
            <Badge
              variant="outline"
              className={`text-[11px] ${isEligibleForPreApproval ? "border-[#BCE8B7] text-[#36A72E]" : "border-[#C8C8C8] text-[#858585]"}`}
            >
              {eligibilityLabel}
            </Badge>
          }
        >
          <p className="text-sm text-[#858585]">
            {hasPendingInformationRequest
              ? "Additional information has been requested. Pre-approval is available once requested information is addressed and all documents are reviewed."
              : isEligibleForPreApproval
                ? "All submitted documents have been reviewed. Pre-approval is now available."
                : "Fundraise creation unlocks only after this company is pre-approved."}
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(320px,0.92fr)_minmax(520px,1.35fr)]">
        <div className="space-y-5">
          <Card title="Application Overview">
            <dl className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
              <DefinitionItem
                label="Company Name"
                value={application.companyName}
              />
              <DefinitionItem
                label="Registration Number"
                value={application.registrationNumber}
              />
              <DefinitionItem
                label="Business Sector"
                value={application.businessSector}
              />
              <DefinitionItem
                label="Business Size"
                value={application.businessSize}
              />
              <DefinitionItem
                label="Intended Funding Target"
                value={application.fundingTarget}
              />
              <DefinitionItem
                label="Instrument Type"
                value={application.instrumentType}
              />
              <DefinitionItem
                label="Investment Round"
                value={application.investmentRound}
              />
              <DefinitionItem
                label="Submission Date"
                value={application.submissionDate}
              />
              <DefinitionItem
                label="Business Description"
                value={application.businessDescription}
                className="col-span-1 sm:col-span-2"
              />
              <DefinitionItem
                label="Current Screening Status"
                value={<StatusBadge status={displayStatusLabel} />}
                className="col-span-1 sm:col-span-2"
              />
            </dl>
          </Card>

          <Card title="Company’s Details">
            <div className="flex items-center gap-3 border-b border-[#EEEEEE] pb-5">
              <FundraiserCompanyLogo src={application.company.logoUrl} />
              <div>
                <p className="text-xs text-[#858585]">Company logo</p>
                <p className="mt-1 text-sm font-medium">
                  {application.company.legalName}
                </p>
              </div>
            </div>
            <dl className="mt-5 space-y-5">
              <DefinitionItem
                label="Legal Name"
                value={application.company.legalName}
              />
              <DefinitionItem
                label="Brand Name"
                value={application.company.brandName}
              />
              <DefinitionItem
                label="RC Number"
                value={application.company.registrationNumber}
              />
              <DefinitionItem
                label="Instrument Type"
                value={application.company.instrumentType}
              />
              <DefinitionItem
                label="Industry"
                value={application.company.industry}
              />
              <DefinitionItem
                label="Date of Registration"
                value={application.company.dateOfRegistration}
              />
              <DefinitionItem
                label="Registered Business Address"
                value={application.company.registeredBusinessAddress}
              />
              <DefinitionItem
                label="Business Address"
                value={application.company.businessAddress}
              />
              <DefinitionItem
                label="Company Email"
                value={application.company.companyEmail}
              />
              <DefinitionItem
                label="Company Phone"
                value={application.company.companyPhone}
              />
              <DefinitionItem
                label="Website"
                value={application.company.website}
              />
            </dl>
            <div className="mt-5">
              <p className="text-xs text-[#858585]">Social Media</p>
              <div className="mt-3 space-y-3">
                {companySocials.map(({ label, value, icon: Icon }) => (
                  <div key={label} className="flex items-center gap-2 text-sm">
                    <Icon className="h-4 w-4 text-[#444]" />
                    {value && <>{label}: {value}</>}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card
            title="Account Representative KYC"
            action={
              application.representative.kycStatus ? (
                <Badge variant="outline" className="border-[#F3DFB3] text-[11px] text-[#E9AA31]">
                  {application.representative.kycStatus}
                </Badge>
              ) : undefined
            }
          >
            <dl className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
              <DefinitionItem
                label="Representative Name"
                value={application.representative.name}
              />
              <DefinitionItem
                label="Registration Number"
                value={application.representative.role}
              />
              <DefinitionItem
                label="Email Address"
                value={application.representative.email}
              />
              <DefinitionItem
                label="Phone Number"
                value={application.representative.phone}
              />
              <DefinitionItem
                label="Identification Type"
                value={application.representative.identificationType}
              />
              <DefinitionItem
                label="Identification Number"
                value={application.representative.identificationNumber}
              />
            </dl>
            <div className="mt-5 space-y-3">
              {[
                application.representative.identityDocument,
                application.representative.proofOfAddress,
              ].map((document) => (
                <div
                  key={document.id}
                  className="flex items-center justify-between rounded-lg border border-[#EEEEEE] p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {document.name}
                      </p>
                      <p className="mt-1 text-xs text-[#858585]">
                        {[document.fileName, document.size].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openDocument(document, "preview")}
                    className="inline-flex items-center gap-1 rounded border border-[#A8A8A8] px-3 py-2 text-xs transition-colors hover:bg-[#B9C65B] hover:text-[#11110F]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card
            title="Submitted Documents"
            action={
              <span className="text-xs text-[#A2A2A2]">
                {reviewedCount} of {reviewableDocuments.length} reviewed
              </span>
            }
          >
            <div className="mb-2 hidden grid-cols-[minmax(0,1fr)_160px_128px] gap-4 text-xs text-[#252525] sm:grid">
              <span>Document</span>
              <span>Status</span>
              <span>Action</span>
            </div>
            {reviewableDocuments.map((document) => (
              <DocumentRow
                key={document.id}
                document={document}
                onOpen={() =>
                  openDocument(
                    document,
                    document.reviewStatus === "Reviewed" || document.reviewStatus === "Rejected"
                      ? "preview"
                      : "review",
                  )
                }
                onDownload={() => handleDocumentDownload(document)}
              />
            ))}
          </Card>

          <Card
            title="Information Requests"
            action={
              <span className="text-xs text-[#A2A2A2]">
                {application.informationRequests.length} total
              </span>
            }
          >
            {application.informationRequests.length === 0 ? (
              <p className="text-sm text-[#858585]">
                No information has been requested from this applicant.
              </p>
            ) : (
              <div className="space-y-3">
                {application.informationRequests.map((request, index) => (
                  <div
                    key={`${request}-${index}`}
                    className="rounded-lg border border-[#E7E7E7] bg-[#FBFBFB] p-3 text-sm text-[#5D5D5D]"
                  >
                    {request}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Review Notes">
            <div className="space-y-3">
              {application.notes.length === 0 && (
                <p className="text-sm text-[#858585]">
                  No review notes have been added yet.
                </p>
              )}
              {application.notes.map((note) => (
                <div key={note.id} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#35645C] text-xs text-white">
                    {note.author.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium">{note.author}</p>
                      <span className="text-xs text-[#858585]">
                        {note.createdAt}
                      </span>
                    </div>
                    <p className="mt-2 rounded-lg border border-[#E7E7E7] bg-[#FBFBFB] p-3 text-sm leading-6 text-[#5D5D5D]">
                      {note.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Textarea
              aria-label="Add notes for this screening"
              value={newNote}
              onChange={(event) => setNewNote(event.target.value)}
              placeholder="Add notes for this screening..."
              className="mt-5 min-h-[105px] resize-none bg-[#FBFBFB]"
            />
            <div className="mt-3 flex justify-end">
              <Button
                type="button"
                disabled={!newNote.trim()}
                onClick={handleSaveNote}
                variant="outline"
                className="border-[#E3E3E3] hover:bg-[#B9C65B] hover:text-[#11110F]"
              >
                <MessageSquareText className="h-4 w-4" />
                Save Note
              </Button>
            </div>
          </Card>

         <Card title="Status History">
            {application.statusHistory.length === 0 ? (
              <p className="text-sm text-[#858585]">
                No status transitions recorded yet.
              </p>
            ) : (
              <div className="max-h-[420px] space-y-4 overflow-y-auto pr-2">
                {application.statusHistory.map((entry) => (
                  <div key={entry.id} className="relative flex gap-4">
                    <div className="relative flex w-4 shrink-0 flex-col items-center">
                      <span className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-white bg-[#E1E6E6] ring-1 ring-[#EAEAEA]" />
                      <span
                        aria-hidden="true"
                        className="mt-1.5 w-px flex-1 bg-[#EAEAEA]"
                      />
                    </div>

                    <div className="min-w-0 flex-1 pb-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-[#252525]">
                            {entry.fromStatus
                              ? `${entry.fromStatus} → ${entry.toStatus}`
                              : entry.toStatus}
                          </p>
                          <p className="mt-1 text-xs text-[#858585]">
                            {[entry.changedByName, entry.changedByRole]
                              .filter(Boolean)
                              .join(" · ") || "System"}
                          </p>
                        </div>
                        <span className="text-xs text-[#858585]">
                          {entry.changedAt}
                        </span>
                      </div>
                      {entry.applicantMessage && (
                        <p className="mt-2 rounded-lg border border-[#F1C6C6] bg-[#FFF9F9] p-3 text-xs leading-5 text-[#991B1B]">
                          <span className="font-medium">
                            Applicant message:
                          </span>{" "}
                          {entry.applicantMessage}
                        </p>
                      )}
                      {entry.internalNotes && (
                        <p className="mt-2 rounded-lg border border-[#E7E7E7] bg-[#FBFBFB] p-3 text-xs leading-5 text-[#5D5D5D]">
                          <span className="font-medium">Internal notes:</span>{" "}
                          {entry.internalNotes}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

         <Card title="Audit Trail">
            <div className="max-h-[520px] space-y-5 overflow-y-auto pr-2">
              {application.auditTrail.map((event) => {
                const allKnownDocs = [
                  ...application.documents,
                  application.representative.identityDocument,
                  application.representative.proofOfAddress,
                ];
                const formattedTitle = formatAuditTrailTitle(
                  event.title,
                  event.detail,
                  allKnownDocs,
                );
                const formattedDetail = formatAuditTrailDetail(
                  event.title,
                  event.detail,
                  allKnownDocs,
                );

                return (
                  <div key={event.id} className="relative flex gap-4">
                    <div className="relative flex w-4 shrink-0 flex-col items-center">
                      <span className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-white bg-[#E1E6E6] ring-1 ring-[#E1E6E6]" />
                      <span
                        aria-hidden="true"
                        className="mt-1.5 w-px flex-1 bg-[#E6EEF0]"
                      />
                    </div>

                    <div className="min-w-0 flex-1 pb-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-[#252525]">
                            {formattedTitle}
                          </p>
                          <p className="mt-1 text-xs text-[#858585]">
                            By {event.actor}
                          </p>
                        </div>
                        <span className="text-xs text-[#858585]">
                          {event.timestamp}
                        </span>
                      </div>
                      {formattedDetail && (
                        <p className="mt-2 rounded-lg border border-[#E7E7E7] bg-[#FBFBFB] p-3 text-xs leading-5 text-[#858585]">
                          {formattedDetail}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <DocumentPreviewDialog
        document={selectedDocument}
        mode={documentMode}
        companyName={application.companyName}
        registrationNumber={application.registrationNumber}
        representativeName={application.representative.name}
        onClose={() => setSelectedDocument(null)}
        onReviewed={handleReviewed}
        onRejected={handleRejectDocument}
        onRequestReplacement={(document) => { setSelectedDocument(null); setReplacementDocument(document); setDecisionType("replacement"); }}
        onAccessDocumentRevision={async (document, revision) => {
          const access = await adminFundraiserApplicationsService.accessDocumentRevision(applicationId, document.id, revision.id);
          return access.url;
        }}
      />

      <DecisionDialog
        type={decisionType === "reassess" && !isSuperAdmin ? null : decisionType}
        companyName={application.companyName}
        registrationNumber={application.registrationNumber}
        documents={decisionType === "replacement" && replacementDocument ? [replacementDocument] : reviewableDocuments}
        onClose={() => { setDecisionType(null); setReplacementDocument(null); }}
        onConfirm={handleDecision}
      />
    </main>
  );
}

function ApplicationDetailSkeleton() {
  return (
    <main className="mx-auto max-w-[1440px] space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-9 w-80" />
        <Skeleton className="h-4 w-[32rem] max-w-full" />
      </div>
      <section className="rounded-xl border border-[#DCE5F0] bg-white p-6">
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
        <div className="mt-8 space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-6 border-b border-[#EBEEF2] pb-4">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-10 w-32 rounded-lg" />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
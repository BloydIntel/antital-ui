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
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import {
  DecisionDialog,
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
  toFundraiserApplication,
} from "@/services/adminFundraiserApplicationsService";
import { Skeleton } from "@/components/ui/skeleton";

interface FundraiserApplicationPageProps {
  applicationId: string;
}

const MOCK_DOCUMENT_REVIEW = true;

function cloneApplication(
  application: FundraiserApplication,
): FundraiserApplication {
  return {
    ...application,
    documents: application.documents.map((document) => ({ ...document })),
    notes: application.notes.map((note) => ({ ...note })),
    auditTrail: application.auditTrail.map((event) => ({ ...event })),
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
  const displayStatus = reviewed ? "Reviewed" : document.reviewStatus === "Replacement Requested" ? "Changes Requested" : document.reviewStatus;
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
          className="my-0 !h-10 !w-fit !px-3 !py-2 !text-xs !font-normal"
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
  useEffect(() => {
    if (initialApplication)
      setApplication(cloneApplication(initialApplication));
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
  const reviewableDocuments = application.documents.filter(
    (document) => document.available !== false,
  );
  const reviewedCount = reviewableDocuments.filter(
    (document) => document.reviewStatus === "Reviewed",
  ).length;
  const allDocumentsReviewed =
    reviewableDocuments.length > 0 && reviewedCount === reviewableDocuments.length;
  const eligibilityLabel = allDocumentsReviewed
    ? "Eligible for pre-approval"
    : "Not yet eligible";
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
    if (MOCK_DOCUMENT_REVIEW) {
      setApplication((current) =>
        current
          ? {
              ...current,
              documents: current.documents.map((item) =>
                item.id === document.id
                  ? {
                      ...item,
                      reviewStatus: replacementRequested
                        ? "Replacement Requested"
                        : "Reviewed",
                      reviewedAt: "Just now",
                      reviewerName: "Admin Admin",
                      reviewerRole: "Super Admin",
                      internalNotes: note,
                    }
                  : item,
              ),
            }
          : current,
      );
      setFeedback(
        replacementRequested
          ? `Replacement requested for ${document.name}.`
          : `${document.name} marked as reviewed.`,
      );
      return;
    }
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
  const handleDecision = async (note: string) => {
    if (!decisionType) return;
    if (decisionType === "replacement") {
      const lines = note.split("\n");
      const documentName = lines.find((line) => line.startsWith("Document:"))?.replace("Document:", "").trim() ?? "";
      const selected = application.documents.find((document) => document.name === documentName);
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
      const selected =
        application.documents.find(
          (document) => document.name === documentName,
        );
      if (!selected) return;
      const result = await mutations.requestInformation.mutateAsync({
        documentKey: selected.id,
        request:
          lines
            .find((line) => line.startsWith("Reason:"))
            ?.replace("Reason:", "")
            .trim() ?? note,
        instructions:
          lines
            .find((line) => line.startsWith("Instruction:"))
            ?.replace("Instruction:", "")
            .trim() ?? "Please provide the requested information.",
        internalNotes:
          lines
            .find((line) => line.startsWith("Internal notes:"))
            ?.replace("Internal notes:", "")
            .trim() ?? note,
      });
      setApplication(toFundraiserApplication(result));
      setFeedback("Additional information requested.");
      return;
    }
    const result = await mutations.decide.mutateAsync({
      decision: decisionType === "preapprove" ? "PreApproved" : "Rejected",
      internalNotes: note,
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

  const isFinalDecision =
    application.status === "Rejected" ||
    application.status === "Pre-approved" ||
    application.status === "Approved";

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
      <section className="flex flex-col gap-5 rounded-xl border border-[#E0E7ED] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <FundraiserCompanyLogo src={application.company.logoUrl} className="h-16 w-16 rounded-full" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold">
                {application.companyName}
              </h1>
              <StatusBadge status={application.status} />
            </div>
            <p className="mt-2 text-xs text-[#858585]">
              {application.registrationNumber} <span className="mx-2">•</span>{" "}
              {application.businessSector} <span className="mx-2">•</span>{" "}
              Submitted {application.submissionDate}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <OnboardingButton
            variant="plain"
            label={
              <>
                <X className="h-4 w-4" />
                Reject
              </>
            }
            onClick={() => setDecisionType("reject")}
            disabled={isFinalDecision}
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
            disabled={isFinalDecision}
            className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal !text-[#4E4E4E]"
          />
          <OnboardingButton
            label={
              <>
                <CheckCircle2 className="h-4 w-4" />
                Pre-Approve
              </>
            }
            disabled={
              !allDocumentsReviewed || isFinalDecision
            }
            onClick={() => setDecisionType("preapprove")}
            className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
          />
        </div>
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
      <Card
        title="Fundraising Eligibility"
        action={
          <Badge
            variant="outline"
            className={`text-[11px] ${allDocumentsReviewed ? "border-[#BCE8B7] text-[#36A72E]" : "border-[#C8C8C8] text-[#858585]"}`}
          >
            {eligibilityLabel}
          </Badge>
        }
      >
        <p className="text-sm text-[#858585]">
          {allDocumentsReviewed
            ? "All submitted documents have been reviewed. Pre-approval is now available."
            : "Fundraise creation unlocks only after this company is pre-approved."}
        </p>
      </Card>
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
                value={<StatusBadge status={application.status} />}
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
                    document.reviewStatus === "Reviewed" ? "preview" : "review",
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
          <Card title="Audit Trail">
            <div className="relative max-h-[520px] overflow-y-auto space-y-5 pl-6 pr-2 before:absolute before:bottom-1 before:left-[5px] before:top-1 before:w-px before:bg-[#E6EEF0]">
              {application.auditTrail.map((event) => (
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
                    <p className="mt-2 rounded-lg border border-[#E7E7E7] bg-[#FBFBFB] p-3 text-xs leading-5 text-[#858585]">
                      {event.detail}
                    </p>
                  )}
                </div>
              ))}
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
        onRequestReplacement={(document) => { setSelectedDocument(null); setReplacementDocument(document); setDecisionType("replacement"); }}
        onAccessDocumentRevision={async (document, revision) => {
          const access = await adminFundraiserApplicationsService.accessDocumentRevision(applicationId, document.id, revision.id);
          return access.url;
        }}
      />
      <DecisionDialog
        type={decisionType}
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

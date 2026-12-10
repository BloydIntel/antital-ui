"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { CheckCircle2, FileText, LockKeyhole, X, XCircle } from "lucide-react";

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import type { FundraiserDocument, FundraiserDocumentRevision } from "@/components/fundraiser-management/types";
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss";

const PdfReader = dynamic(
  () => import("./PdfReader").then((module) => module.PdfReader),
  { ssr: false },
);

interface DocumentPreviewDialogProps {
  document: FundraiserDocument | null;
  mode: "preview" | "review";
  workflow?: "preApproval" | "legal";
  initialDecision?: "approve" | "reject";
  initialStep?: 1 | 2 | 3;
  companyName: string;
  registrationNumber: string;
  representativeName?: string;
  reviewerName?: string;
  onClose: () => void;
  onReviewed: (
    document: FundraiserDocument,
    note: string,
    replacementRequested?: boolean,
  ) => Promise<void>;
  onRejected?: (document: FundraiserDocument, note: string) => Promise<void>;
  onRequestReplacement?: (document: FundraiserDocument) => void;
  onAccessDocumentRevision?: (document: FundraiserDocument, revision: FundraiserDocumentRevision) => Promise<string | undefined>;
}
function VideoCanvas({
  fileName,
  source,
}: {
  fileName: string;
  source?: string;
}) {
  if (source) {
    return (
      <div className="overflow-hidden rounded-xl border border-[#E8E8E8] bg-[#202020]">
        <video
          className="min-h-[260px] w-full"
          controls
          preload="metadata"
          src={source}
          aria-label={fileName}
        />
      </div>
    );
  }

  return <UnavailablePreview documentName={fileName} />;
}

function UnavailablePreview({ documentName }: { documentName: string }) {
  return (
    <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-[#E8E8E8] bg-[#FAFAFA] p-6 text-center text-sm text-[#858585]">
      Preview unavailable for {documentName}.
    </div>
  );
}

function DocumentCanvas({ document }: { document: FundraiserDocument }) {
  if (document.kind === "identity") {
    if (document.previewUrl && document.fileType.toLowerCase() === "pdf")
      return (
        <PdfReader documentName={document.name} source={document.previewUrl} />
      );
    if (document.previewUrl)
      return (
        <div className="flex min-h-[355px] w-full items-center justify-center rounded-xl border border-[#E8E8E8] bg-white p-5">
          {/* Runtime document URLs are signed/remote and are intentionally not optimized by next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={document.previewUrl}
            alt="Identification document"
            className="h-auto w-full max-w-[506px] rounded-lg object-contain"
          />
        </div>
      );
    return <UnavailablePreview documentName={document.name} />;
  }
  if (document.kind === "image") {
    if (document.previewUrl)
      return (
        <div className="flex min-h-[355px] w-full items-center justify-center rounded-xl border border-[#E8E8E8] bg-white p-5">
          {/* Runtime document URLs are signed/remote and are intentionally not optimized by next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={document.previewUrl}
            alt={document.name}
            className="h-auto w-full max-w-[506px] rounded-lg object-contain"
          />
        </div>
      );
    return <UnavailablePreview documentName={document.name} />;
  }
  if (document.kind === "video")
    return (
      <VideoCanvas fileName={document.fileName ?? document.name} source={document.previewUrl} />
    );
  if (document.kind === "pdf" && document.previewUrl)
    return (
      <PdfReader documentName={document.name} source={document.previewUrl} />
    );
  return <UnavailablePreview documentName={document.name} />;
}

function Stepper({
  step,
  documentName,
}: {
  step: number;
  documentName: string;
}) {
  const steps = [documentName, "Comments", "Confirm"];
  return (
    <div className="mb-7 grid grid-cols-3 gap-2" aria-label="Review progress">
      {steps.map((label, index) => {
        const number = index + 1;
        const active = number <= step;
        return (
          <div key={label} className="relative text-center">
            {index < steps.length - 1 && (
              <span
                className={`absolute left-1/2 top-4 h-px w-full ${number < step ? "bg-[#35645C]" : "bg-[#E7E7E7]"}`}
              />
            )}
            <span
              className={`relative z-10 mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs ${active ? "bg-[#35645C] text-white" : "border border-[#E2E2E2] bg-white text-[#858585]"}`}
            >
              {number}
            </span>
            <span
              className={`mt-2 block text-[11px] ${active ? "text-[#35645C]" : "text-[#858585]"}`}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function DocumentPreviewDialog({
  document,
  mode,
  workflow = "preApproval",
  initialDecision,
  initialStep = 1,
  companyName,
  registrationNumber,
  representativeName,
  reviewerName,
  onClose,
  onReviewed,
  onRejected,
  onRequestReplacement,
  onAccessDocumentRevision,
}: DocumentPreviewDialogProps) {
  const [step, setStep] = useState(1);
  const [note, setNote] = useState("");
  const [replacementRequested, setReplacementRequested] = useState(false);
  const [documentRejected, setDocumentRejected] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [legalDecision, setLegalDecision] = useState<"approve" | "reject" | null>(null);
  const [revisionPreview, setRevisionPreview] = useState<FundraiserDocument | null>(null);
  const [loadingRevisionId, setLoadingRevisionId] = useState<number | null>(null);
  const [revisionError, setRevisionError] = useState<string | null>(null);

  useEffect(() => {
    if (document) {
      setStep(initialStep);
      setNote("");
      setReplacementRequested(false);
      setDocumentRejected(false);
      setSuccess(false);
      setError(null);
      setLegalDecision(initialDecision ?? null);
      setRevisionPreview(null);
      setLoadingRevisionId(null);
      setRevisionError(null);
    }
  }, [document, initialDecision, initialStep]);
  const hasUnsavedReviewNote =
    !success && mode === "review" && step > 1 && note.trim().length > 0;
  const dismiss = () => {
    if (
      hasUnsavedReviewNote &&
      !window.confirm("Discard your unsaved review note?")
    )
      return;

    onClose();
  };
  const { handleBackdropClick } = useDialogDismiss({
    open: Boolean(document),
    onDismiss: dismiss,
  });
  if (!document) return null;

 const isReview = mode === "review";
  const isLegalReview = workflow === "legal";
  const isRejecting = (isLegalReview && legalDecision === "reject") || documentRejected;
  const isIdentityPreview = !isReview && document.kind === "identity";
  const isReviewedPreview = !isReview && document.reviewStatus === "Reviewed";
  const isRejectedPreview = !isReview && document.reviewStatus === "Rejected";
  const isReplacementRequested = document.reviewStatus === "Replacement Requested";
  const hasNewUploadSinceRequest = Boolean(
    (document.revisions && document.revisions.length > 0) &&
    (!document.reviewedAt ||
      !document.uploadedAt ||
      new Date(document.uploadedAt).getTime() > new Date(document.reviewedAt).getTime()),
  );
  const awaitingReplacementUpload =
    isReplacementRequested && !hasNewUploadSinceRequest;
  const isReadOnlyReviewPreview =
    isReviewedPreview ||
    isRejectedPreview ||
    document.reviewStatus === "Reviewed" ||
    document.reviewStatus === "Rejected";
  const title = isLegalReview && step === 3 ? "Confirm Review" : isLegalReview ? document.name : isRejecting ? "Reject Document" : replacementRequested ? "Request Replacement" : document.name;
  const metadata = isIdentityPreview
    ? [representativeName, "restricted KYC document", "access logged"].filter(Boolean).join(" · ")
    : isLegalReview && step === 3
      ? "Check the summary below before finalizing your decision"
      : [companyName, registrationNumber, document.fileType, document.size, document.uploadedAt ? `${isLegalReview ? "Submitted" : "Uploaded"} ${document.uploadedAt}` : undefined].filter(Boolean).join(" · ");
  const completeReview = async () => {
    if (!note.trim()) return;
    setError(null);
    try {
      if (isRejecting && onRejected) await onRejected(document, note.trim());
      else await onReviewed(document, note.trim(), replacementRequested);
      setSuccess(true);
    } catch {
      setError("Unable to save this review. Check the application and try again.");
    }
  };
  const viewRevision = async (revision: FundraiserDocumentRevision) => {
    if (!onAccessDocumentRevision) return;
    setLoadingRevisionId(revision.id);
    setRevisionError(null);
    try {
      const previewUrl = await onAccessDocumentRevision(document, revision);
      if (!previewUrl) {
        setRevisionError("This document revision could not be opened.");
        return;
      }
      setRevisionPreview({
        id: `${document.id}-revision-${revision.id}`,
        name: revision.name,
        fileName: revision.fileName,
        previewUrl,
        fileType: revision.contentType?.split("/").pop()?.toUpperCase() ?? document.fileType,
        size: revision.size,
        uploadedAt: revision.uploadedAt,
        kind: document.kind,
        reviewStatus: document.reviewStatus,
        available: revision.available,
      });
    } catch {
      setRevisionError("This document revision could not be opened.");
    } finally {
      setLoadingRevisionId(null);
    }
  };
  const closeOrGoPrevious = () => {
    if (step === 1) dismiss();
    else setStep((currentStep) => currentStep - 1);
  };
  const dialogWidth = success
    ? "max-w-[480px]"
    : isIdentityPreview
      ? "max-w-[640px]"
      : "max-w-[720px]";
  const successTitle = isLegalReview
    ? isRejecting ? "Document rejected successfully" : "Document approved successfully"
    : isRejecting
      ? "Document Rejected successfully"
      : replacementRequested
        ? "Replacement Requested successfully"
        : "Document Marked as Reviewed successfully";
  const successDescription = isLegalReview ? (
    <>You&apos;ve successfully {isRejecting ? "rejected" : "approved"} “{document.name}” document</>
  ) : isRejecting ? (
    <>You&apos;ve successfully rejected “{document.name}” document</>
  ) : replacementRequested ? (
    <>A replacement has been requested for “{document.name}” document</>
  ) : (
    <>You&apos;ve successfully Reviewed “{document.name}” document</>
  );

  return (
    <div
      className={`fixed inset-0 z-[80] flex items-center justify-center p-4 ${isIdentityPreview ? "bg-black/40" : "bg-black/55"}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={
        success ? "document-success-title" : "document-dialog-title"
      }
      onClick={handleBackdropClick}
    >
      <div
        className={`flex max-h-[92vh] w-full ${dialogWidth} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}
      >
        {success ? (
          <SuccessDialogContent
            title={successTitle}
            titleId="document-success-title"
            description={successDescription}
            closeLabel="Close document dialog"
            actionLabel={isLegalReview ? "Back to Applicant page" : `Back to ${companyName}`}
            onClose={dismiss}
          />
        ) : (
          <>
            <div className="flex items-start justify-between border-b border-[#ECECEC] px-6 py-5">
              <div className="flex gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6E6E6] text-[#8B8B8B]">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="document-dialog-title"
                      className="text-lg font-semibold text-[#171717]"
                    >
                      {title}
                    </h2>
                    {isReviewedPreview ? (
                      <span className="rounded border border-[#B7E3B1] px-2 py-1 text-[10px] text-[#35A32D]">Reviewed</span>
                    ) : isRejectedPreview ? (
                      <span className="rounded border border-[#F1C6C6] px-2 py-1 text-[10px] text-[#D11313]">Rejected</span>
                    ) : isReview && step === 1 && !replacementRequested && !documentRejected ? (
                      <span className="rounded border border-[#F0B53B] px-2 py-1 text-[10px] text-[#EAA72C]">Pending Review</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-[#8A8A8A]">{metadata}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close document dialog"
                onClick={dismiss}
                className="rounded-full p-1 text-[#859493] hover:bg-[#F4F5F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-6">
              {isIdentityPreview && (
                <div className="mb-5 flex items-start gap-2 rounded-lg border border-[#F4D69B] bg-[#FFF7E5] p-3 text-xs text-[#8A651C]">
                  <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
                  Sensitive KYC document. This view is recorded in the audit
                  trail and never appears on investor pages.
                </div>
              )}
              {isReview && (
                <Stepper
                  step={step}
                  documentName={
                    isLegalReview ? "Review Document" : isRejecting ? "Reject Document" : replacementRequested ? "Request Replacement" : document.name
                  }
                />
              )}
             {isReadOnlyReviewPreview ? (
                <div>
                  {revisionPreview ? (
                    <>
                      <button type="button" onClick={() => setRevisionPreview(null)} className="mb-4 text-sm font-medium text-[#35645C] hover:underline">
                        Back to current document
                      </button>
                      <p className="mb-3 text-sm font-medium text-[#171717]">PDF Review · Revision {document.revisions?.find((revision) => `${document.id}-revision-${revision.id}` === revisionPreview.id)?.version ?? ""}</p>
                      <DocumentCanvas document={revisionPreview} />
                    </>
                  ) : (
                    <>
                      <p className="mb-3 text-sm font-medium text-[#171717]">PDF Review</p>
                      <DocumentCanvas document={document} />
                      <div className="mt-5">
                        <p className="text-sm font-medium">Internal Notes</p>
                        <p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
                          {document.internalNotes || "No internal notes were added."}
                        </p>
                        {(document.reviewerName || document.reviewedAt) && (
                          <div className="mt-4 flex items-center gap-2 text-xs text-[#858585]">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E7E7E7] font-medium text-[#5D5D5D]">
                              {(document.reviewerName ?? "Reviewer").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                            </span>
                            <span>Added by {document.reviewerName ?? "Current reviewer"} <span aria-hidden="true">•</span> {document.reviewedAt ? `Reviewed ${document.reviewedAt}` : "Reviewed"}</span>
                          </div>
                        )}
                        {document.revisions && document.revisions.length > 0 && (
                          <div className="mt-6">
                            <p className="text-sm font-medium">Previous Revisions</p>
                            <div className="mt-3 space-y-3">
                              {document.revisions.map((revision) => (
                                <div key={revision.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E7E7] p-3">
                                  <div className="flex min-w-0 items-center gap-3">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]"><FileText className="h-4 w-4" /></span>
                                    <div className="min-w-0">
                                      <p className="truncate text-sm font-medium">{revision.name}{revision.uploadedAt ? ` ${new Date(revision.uploadedAt).getFullYear()}` : ""}</p>
                                      <p className="mt-1 text-xs text-[#858585]">v{revision.version}{revision.uploadedAt ? ` • ${revision.uploadedAt}` : ""}</p>
                                    </div>
                                  </div>
                                  <button type="button" aria-label={`View revision ${revision.version}`} onClick={() => void viewRevision(revision)} disabled={loadingRevisionId === revision.id || !onAccessDocumentRevision} className="shrink-0 text-sm font-medium text-[#4282D5] disabled:opacity-50">
                                    {loadingRevisionId === revision.id ? "Loading..." : "View"}
                                  </button>
                                </div>
                              ))}
                            </div>
                            {revisionError && <p className="mt-2 text-xs text-[#D11313]">{revisionError}</p>}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ) : !isReview || step === 1 ? (
                <>
                  {revisionPreview ? (
                    <>
                      <button type="button" onClick={() => setRevisionPreview(null)} className="mb-4 text-sm font-medium text-[#35645C] hover:underline">
                        Back to current document
                      </button>
                      <p className="mb-3 text-sm font-medium text-[#171717]">
                        PDF Review · Revision {document.revisions?.find((revision) => `${document.id}-revision-${revision.id}` === revisionPreview.id)?.version ?? ""}
                      </p>
                      <DocumentCanvas document={revisionPreview} />
                    </>
                  ) : (
                    <>
                      {isReview && (
                        <p className="mb-3 text-sm font-medium text-[#171717]">
                          {document.kind === "video"
                            ? "Demo_MP4 Preview"
                            : "PDF Preview"}
                        </p>
                      )}
                      <DocumentCanvas document={document} />
                      {isReplacementRequested && (
                        <div className="mt-5">
                          <p className="text-sm font-medium">Internal Notes</p>
                          <p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
                            {document.internalNotes || "No internal notes were added."}
                          </p>
                          {(document.reviewerName || document.reviewedAt) && (
                            <div className="mt-4 flex items-center gap-2 text-xs text-[#858585]">
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E7E7E7] font-medium text-[#5D5D5D]">
                                {(document.reviewerName ?? "Reviewer").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                              </span>
                              <span>Added by {document.reviewerName ?? "Current reviewer"} <span aria-hidden="true">•</span> {document.reviewedAt ? `Reviewed ${document.reviewedAt}` : "Reviewed"}</span>
                            </div>
                          )}
                          {document.revisions && document.revisions.length > 0 && (
                            <div className="mt-6">
                              <p className="text-sm font-medium">Previous Revisions</p>
                              <div className="mt-3 space-y-3">
                                {document.revisions.map((revision) => (
                                  <div key={revision.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E7E7] p-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]"><FileText className="h-4 w-4" /></span>
                                      <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">{revision.name}{revision.uploadedAt ? ` ${new Date(revision.uploadedAt).getFullYear()}` : ""}</p>
                                        <p className="mt-1 text-xs text-[#858585]">v{revision.version}{revision.uploadedAt ? ` • ${revision.uploadedAt}` : ""}</p>
                                      </div>
                                    </div>
                                    <button type="button" aria-label={`View revision ${revision.version}`} onClick={() => void viewRevision(revision)} disabled={loadingRevisionId === revision.id || !onAccessDocumentRevision} className="shrink-0 text-sm font-medium text-[#4282D5] disabled:opacity-50">
                                      {loadingRevisionId === revision.id ? "Loading..." : "View"}
                                    </button>
                                  </div>
                                ))}
                              </div>
                              {revisionError && <p className="mt-2 text-xs text-[#D11313]">{revisionError}</p>}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : step === 2 ? (
                <div>
                  <label
                    htmlFor="review-notes"
                    className="text-sm font-medium text-[#171717]"
                  >
                    {isRejecting
                      ? "What’s your reason?"
                      : "Internal Notes (Visible to reviewers only)"}
                    <span className="text-[#D11313]">*</span>
                  </label>
                  <Textarea
                    id="review-notes"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder={
                      isRejecting
                        ? "Add reason"
                        : replacementRequested
                          ? "Explain what needs to be replaced..."
                          : "Add Internal Notes"
                    }
                    className="mt-3 min-h-[150px] resize-none bg-[#FBFBFB]"
                  />
                  {error && <p className="mt-2 text-xs text-[#D11313]">{error}</p>}
                  {!note.trim() && (
                    <p className="mt-2 text-xs text-[#A36F14]">
                      Add a short note before continuing.
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  {!isLegalReview && <p className="text-sm text-[#858585]">Check the summary below before finalizing your decision.</p>}
                  <div className="mt-5 flex items-center justify-between rounded-xl border border-[#E7E7E7] p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E7E7]">
                        <FileText className="h-4 w-4 text-[#858585]" />
                      </span>
                      <div>
                        <p className="text-sm font-medium">{document.name}</p>
                        <p className="text-xs text-[#8A8A8A]">{[companyName, registrationNumber, isLegalReview ? "Reviewed just now" : undefined].filter(Boolean).join(" · ")}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className={`text-sm font-medium ${isLegalReview ? "text-[#A7B832]" : "text-[#4282D5]"}`}
                    >
                      View {document.kind === "video" ? "Video" : "Document"}
                    </button>
                  </div>
                  <div className="mt-5">
                    <p className="text-sm font-medium">
                      {isRejecting ? "What’s your reason?" : "Internal Notes"}{" "}
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="float-right text-xs text-[#8DA91B]"
                      >
                        Edit
                      </button>
                    </p>
                    <p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
                      {note}
                    </p>
                    {isLegalReview && (
                      <div className="mt-4 flex items-center gap-2 text-xs text-[#858585]">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E7E7E7] font-medium text-[#5D5D5D]">
                          {(reviewerName ?? "Reviewer").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                        </span>
                        <span>Added by {reviewerName ?? "Current reviewer"} <span aria-hidden="true">•</span> Just Now</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col-reverse gap-3 border-t border-[#ECECEC] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <OnboardingButton
                variant="plain"
                label={
                  isIdentityPreview || isReadOnlyReviewPreview
                    ? "Close"
                    : step === 1
                      ? "Cancel"
                      : "Previous"
                }
                onClick={closeOrGoPrevious}
                className={
                  isIdentityPreview || isReadOnlyReviewPreview
                    ? "my-0 !w-full"
                    : "my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
                }
              />
              {isReview && step === 1 && !isLegalReview && onRejected && (
                <OnboardingButton
                  variant="plain"
                  label="Reject"
                  icon={<XCircle className="h-4 w-4 text-[#D11313]" />}
                  onClick={() => {
                    setReplacementRequested(false);
                    setDocumentRejected(true);
                    setStep(2);
                  }}
                  className="my-0 !h-10 !w-fit !border-[#F1C6C6] !px-4 !py-2 !text-sm !font-normal !text-[#D11313] sm:ml-auto"
                />
              )}
             {isReview && step === 1 && !isLegalReview && (
                <OnboardingButton
                  variant="plain"
                  label="Request Replacement"
                  disabled={awaitingReplacementUpload}
                  onClick={() => {
                    if (onRequestReplacement) onRequestReplacement(document);
                    else {
                      setDocumentRejected(false);
                      setReplacementRequested(true);
                      setStep(2);
                    }
                  }}
                  className={`my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal ${onRejected ? "" : "sm:ml-auto"}`}
                />
              )}
              {isReview && step === 1 && !isLegalReview && (
                <OnboardingButton
                  label="Mark as Reviewed"
                  icon={<CheckCircle2 className="h-4 w-4" />}
                  disabled={awaitingReplacementUpload}
                  onClick={() => {
                    setReplacementRequested(false);
                    setDocumentRejected(false);
                    setStep(2);
                  }}
                  className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
                />
              )}
              {isLegalReview && isReview && step === 1 && !isReadOnlyReviewPreview && (
                <>
                  <OnboardingButton
                    variant="danger"
                    label="Reject"
                    onClick={() => {
                      setLegalDecision("reject");
                      setStep(2);
                    }}
                    className="my-0 !h-10 !w-fit !px-10 !py-2 !text-sm !font-normal sm:ml-auto"
                  />
                  <OnboardingButton
                    label="Approve"
                    onClick={() => {
                      setLegalDecision("approve");
                      setStep(2);
                    }}
                    className="my-0 !h-10 !w-fit !px-10 !py-2 !text-sm !font-normal"
                  />
                </>
              )}
              {isReview && step === 2 && (
                <OnboardingButton
                  label="Next"
                  disabled={!note.trim()}
                  onClick={() => setStep(3)}
                  className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
                />
              )}
              {isReview && step === 3 && (
                <OnboardingButton
                  label={
                    isLegalReview
                      ? isRejecting ? "Confirm Rejection" : "Confirm Approval"
                      : isRejecting
                        ? "Confirm Rejection"
                        : replacementRequested
                          ? "Confirm Replacement Request"
                          : "Confirm Review"
                  }
                  onClick={completeReview}
                  variant={(isLegalReview && isRejecting) || (!isLegalReview && isRejecting) ? "danger" : "solid"}
                  className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

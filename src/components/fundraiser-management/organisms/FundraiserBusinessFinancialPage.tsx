"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  MoreHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import { ChangeReviewerDialog } from "@/components/fundraiser-management/molecules/ChangeReviewerDialog";
import { DecisionDialog } from "@/components/fundraiser-management/molecules/DecisionDialog";
import { DocumentPreviewDialog } from "@/components/fundraiser-management/molecules/DocumentPreviewDialog";
import { InvestmentMemoDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoDialog";
import { InvestmentMemoViewDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoViewDialog";
import { ApproveLegalReviewDialog } from "@/components/fundraiser-management/molecules/ApproveLegalReviewDialog";
import { DueDiligenceStageToolbar } from "@/components/fundraiser-management/molecules/DueDiligenceStageToolbar";
import { FundraiserApplicationOverview } from "@/components/fundraiser-management/molecules/FundraiserApplicationOverview";
import { FundraiserCompanyDetails } from "@/components/fundraiser-management/molecules/FundraiserCompanyDetails";
import { FundraiserRepresentativeKyc } from "@/components/fundraiser-management/molecules/FundraiserRepresentativeKyc";
import {
  FundraiserStageDocumentTableHeader,
  FundraiserStageDocumentsPanel,
} from "@/components/fundraiser-management/molecules/FundraiserStageDocumentsPanel";
import { FundraiserStageApprovalBanner } from "@/components/fundraiser-management/molecules/FundraiserStageApprovalBanner";
import {
  FundraiserRequestMoreDocumentsButton,
  FundraiserStageRequestsPanel,
} from "@/components/fundraiser-management/molecules/FundraiserStageRequestsPanel";
import { FundraiserDocumentActionMenu } from "@/components/fundraiser-management/molecules/FundraiserDocumentActionMenu";
import {
  FundraiserStageAuditTrail,
  FundraiserStageInvestmentMemo,
  FundraiserStageReviewNotes,
} from "@/components/fundraiser-management/molecules/FundraiserStageRightColumn";
import { FundraiserStatusBadge } from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import type { FundraiserDocument } from "@/components/fundraiser-management/types";
import { useAdminFundraiserApplication } from "@/hooks/use-admin-fundraiser-applications";
import {
  adminFundraiserApplicationsService,
  toFundraiserApplication,
} from "@/services/adminFundraiserApplicationsService";

type Tab = "financial" | "supporting" | "requests";
type Action = "preview" | "download" | "approve" | "reject" | "replace";
type BusinessFinancialDocument = {
  id: string;
  name: string;
  status: "Pending" | "Approved" | "Rejected" | "Changes Requested";
  requestedBy?: string;
  previewUrl?: string;
};

const toDocument = (
  document: BusinessFinancialDocument,
): FundraiserDocument => ({
  id: document.id,
  name: document.name,
  fileName: `${document.id}.pdf`,
  previewUrl: document.previewUrl,
  fileType: "pdf",
  size: "1.2 MB",
  uploadedAt: "Nov 01, 2026",
  kind: "pdf",
  reviewStatus:
    document.status === "Approved"
      ? "Reviewed"
      : document.status === "Rejected"
        ? "Rejected"
        : document.status === "Changes Requested"
          ? "Replacement Requested"
          : "Pending Review",
  reviewerName: document.requestedBy,
  revisions:
    document.status === "Approved"
      ? [
          {
            id: 1,
            version: 1,
            name: document.name,
            fileName: `${document.id}-v1.pdf`,
            available: true,
          },
        ]
      : [],
});

function DocumentRow({
  document,
  menuOpen,
  onMenu,
  onAction,
}: {
  document: BusinessFinancialDocument;
  menuOpen: boolean;
  onMenu: () => void;
  onAction: (action: Action) => void;
}) {
  const actionButtonRef = useRef<HTMLButtonElement>(null);
  const actions = [
    { action: "preview" as const, label: "Preview", icon: "preview" as const },
    {
      action: "download" as const,
      label: "Download",
      icon: "download" as const,
    },
    {
      action: "approve" as const,
      label: "Approve Document",
      icon: "approve" as const,
    },
    {
      action: "reject" as const,
      label: "Reject Document",
      icon: "reject" as const,
    },
    {
      action: "replace" as const,
      label: "Request Replacement",
      icon: "replace" as const,
    },
  ];
  return (
    <div className="relative grid grid-cols-[minmax(0,1fr)_110px_110px_90px] items-center gap-3 border-t border-[#EEEEEE] px-4 py-4 first:border-t-0">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
          <FileText className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#252525]">
            {document.name}
          </p>
          <p className="mt-1 text-xs text-[#858585]">
            PDF <span aria-hidden="true">•</span> v1{" "}
            <span aria-hidden="true">•</span> Uploaded Nov 01, 2026
          </p>
        </div>
      </div>
      <FundraiserStatusBadge status={document.status} />
      <span className="text-xs text-[#858585]">
        {document.requestedBy ?? "—"}
      </span>
      <button
        ref={actionButtonRef}
        type="button"
        aria-expanded={menuOpen}
        aria-label={`Actions for ${document.name}`}
        onClick={onMenu}
        className="flex h-8 w-8 justify-self-center items-center justify-center rounded-full border border-[#EEEEEE] text-[#858585] hover:bg-[#F5F7F1]"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {menuOpen && (
        <FundraiserDocumentActionMenu
          anchorRef={actionButtonRef}
          actions={actions}
          onAction={onAction}
          onClose={onMenu}
        />
      )}
    </div>
  );
}

export function FundraiserBusinessFinancialPage({
  applicationId,
}: {
  applicationId: string;
}) {
  const router = useRouter();
  const detailQuery = useAdminFundraiserApplication(applicationId);
  const [documents, setDocuments] = useState<BusinessFinancialDocument[]>([]);
  const [tab, setTab] = useState<Tab>("financial");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] =
    useState<FundraiserDocument | null>(null);
  const [replacementDocument, setReplacementDocument] =
    useState<FundraiserDocument | null>(null);
  const [previewMode, setPreviewMode] = useState<"preview" | "review">(
    "preview",
  );
  const [initialDecision, setInitialDecision] = useState<
    "approve" | "reject" | undefined
  >();
  const [initialStep, setInitialStep] = useState<1 | 2 | 3>(1);
  const [decisionType, setDecisionType] = useState<
    "replacement" | "information" | null
  >(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [memoOpen, setMemoOpen] = useState(false);
  const [memoViewOpen, setMemoViewOpen] = useState(false);
  const [memoStatus, setMemoStatus] = useState<"Not Started" | "Submitted">(
    "Not Started",
  );
  const [stageApproved, setStageApproved] = useState(false);
  const [approvalNoticeDismissed, setApprovalNoticeDismissed] = useState(false);
  const [approveReviewOpen, setApproveReviewOpen] = useState(false);
  const [changeReviewerOpen, setChangeReviewerOpen] = useState(false);
  const [reviewer, setReviewer] = useState("Unassigned");
  const allDocuments = useMemo(
    () => [...documents],
    [documents],
  );
  const visibleDocuments =
    tab === "financial"
      ? documents
      : [];
  const application = useMemo(
    () => (detailQuery.data ? toFundraiserApplication(detailQuery.data) : null),
    [detailQuery.data],
  );
  useEffect(() => {
    if (!application) return;
    setDocuments(application.documents.map((document) => ({
      id: document.id,
      name: document.name,
      status:
        document.reviewStatus === "Reviewed"
          ? "Approved"
          : document.reviewStatus === "Rejected"
            ? "Rejected"
            : document.reviewStatus === "Replacement Requested"
              ? "Changes Requested"
              : "Pending",
      requestedBy: document.reviewerName,
      previewUrl: document.previewUrl,
    })));
  }, [application]);
  const companySocials = application
    ? [
        { kind: "linkedin" as const, value: application.company.linkedin },
        { kind: "x" as const, value: application.company.xHandle },
        { kind: "instagram" as const, value: application.company.instagram },
      ].filter((social) => Boolean(social.value))
    : [];
  const reviewedCount = documents.filter(
    (document) => document.status === "Approved",
  ).length;
  const stageReady =
    documents.length > 0 &&
    reviewedCount === documents.length &&
    memoStatus === "Submitted" &&
    !stageApproved;

  const updateStatus = (
    id: string,
    status: BusinessFinancialDocument["status"],
    message: string,
    closeDialog = true,
  ) => {
    setDocuments((current) =>
      current.map((document) =>
        document.id === id ? { ...document, status } : document,
      ),
    );
    setFeedback(message);
    if (closeDialog) setSelectedDocument(null);
  };

  const openAction = (
    document: BusinessFinancialDocument,
    action: Action,
  ) => {
    setOpenMenuId(null);
    const reviewDocument = toDocument(document);
    if (action === "download") {
      setFeedback(`Download opened for ${document.name}.`);
    } else if (
      action === "preview" ||
      action === "approve" ||
      action === "reject"
    ) {
      setSelectedDocument(reviewDocument);
      setPreviewMode(
        action === "preview" &&
          (document.status === "Approved" || document.status === "Rejected")
          ? "preview"
          : "review",
      );
      setInitialDecision(
        action === "approve"
          ? "approve"
          : action === "reject"
            ? "reject"
            : undefined,
      );
      setInitialStep(action === "preview" ? 1 : 2);
    } else if (action === "replace") {
      setReplacementDocument(reviewDocument);
      setSelectedDocument(null);
      setDecisionType("replacement");
    }
  };

  const openKycDocument = async (document: FundraiserDocument) => {
    const access = await adminFundraiserApplicationsService.accessDocument(
      applicationId,
      document.id,
    );
    setSelectedDocument(
      access.url ? { ...document, previewUrl: access.url } : document,
    );
    setPreviewMode("preview");
    setInitialDecision(undefined);
    setInitialStep(1);
  };

  if (detailQuery.isLoading)
    return (
      <main className="min-h-screen bg-[#F8F9F9] px-4 py-6 text-[#171717] md:px-8">
        <div className="mx-auto max-w-[1440px] rounded-xl border border-[#E0E7ED] bg-white p-8 text-sm text-[#858585]">
          Loading application…
        </div>
      </main>
    );
  if (detailQuery.isError || !application)
    return (
      <main className="min-h-screen bg-[#F8F9F9] px-4 py-6 text-[#171717] md:px-8">
        <div
          className="mx-auto max-w-[1440px] rounded-xl border border-[#E0E7ED] bg-white p-8 text-sm text-[#D11313]"
          role="alert"
        >
          Unable to load the Business &amp; Financial Review stage.
        </div>
      </main>
    );

  return (
    <main className="min-h-screen bg-[#F8F9F9] px-4 py-6 text-[#171717] md:px-8">
      <div className="mx-auto max-w-[1440px]">
        <a
          href={`/fundraiser-management/due-diligence/${applicationId}`}
          className="mb-5 inline-flex items-center gap-2 text-sm text-[#858585] hover:text-[#064338]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </a>
        {stageApproved && !approvalNoticeDismissed && (
          <FundraiserStageApprovalBanner
            className="my-5"
            stageName="Business & Financial Review"
            nextStageLabel="Stage 3 (Management Review)"
            onDismiss={() => setApprovalNoticeDismissed(true)}
          />
        )}
        <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E7E7] px-6 py-6">
            <div>
              <p className="text-sm text-[#858585]">Stage 2 of 5</p>
              <div className="mt-2 flex items-center gap-3">
                <h1 className="text-2xl font-semibold">
                  Business &amp; Financial Review
                </h1>
                <FundraiserStatusBadge
                  status={stageApproved ? "Approved" : "In Review"}
                />
              </div>
              {stageApproved && (
                <p className="mt-2 text-xs text-[#858585]">
                  {reviewer}
                </p>
              )}
            </div>
            <Button
              type="button"
              disabled={!stageApproved && !stageReady}
              onClick={() => {
                if (stageApproved)
                  router.push(
                    `/fundraiser-management/due-diligence/${applicationId}`,
                  );
                else setApproveReviewOpen(true);
              }}
              className={
                stageApproved || stageReady
                  ? "bg-[#003C34] text-white"
                  : "bg-[#DDE3E1] text-white"
              }
            >
              {stageApproved ? (
                "Continue to Stage 3"
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Approve
                </>
              )}
            </Button>
          </div>
          {!stageApproved && (
            <DueDiligenceStageToolbar
              reviewer={reviewer}
              reviewers={[]}
              onReviewerChange={setReviewer}
              onChangeReviewer={() => setChangeReviewerOpen(true)}
              onPreviousStage={() => window.history.back()}
            />
          )}
        </section>
        {feedback && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between rounded-lg border border-[#BCE8B7] bg-[#F5FFF3] px-4 py-3 text-sm text-[#2F8A29]"
          >
            {feedback}
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setFeedback(null)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(350px,0.78fr)_minmax(600px,1.22fr)]">
          <div className="space-y-5">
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
              currentStatus="Pending Screening"
            />
            <FundraiserCompanyDetails
              logoUrl={application.company.logoUrl}
              initials="TS"
              legalName={application.company.legalName}
              brandName={application.company.brandName}
              registrationNumber={application.company.registrationNumber}
              industry={application.company.industry}
              dateOfRegistration={application.company.dateOfRegistration}
              registeredBusinessAddress={
                application.company.registeredBusinessAddress
              }
              companyEmail={application.company.companyEmail}
              companyPhone={application.company.companyPhone}
              website={application.company.website}
              socials={companySocials}
            />
            <FundraiserRepresentativeKyc
              status="KYC Pending Verification"
              representativeName={application.representative.name}
              role={application.representative.role}
              email={application.representative.email}
              phone={application.representative.phone}
              identificationType={application.representative.identificationType}
              identificationNumber={
                application.representative.identificationNumber
              }
              documents={[
                application.representative.identityDocument,
                application.representative.proofOfAddress,
              ].map((document) => ({
                id: document.id,
                name: document.name,
                fileName: document.fileName,
                size: document.size,
                onView: () => void openKycDocument(document),
              }))}
            />
          </div>
          <div className="space-y-5">
            <FundraiserStageDocumentsPanel
              tabs={[
                { key: "financial", label: "Financial Documents" },
                { key: "supporting", label: "Supporting Documents" },
                { key: "requests", label: "Requests" },
              ]}
              activeTab={tab}
              onTabChange={setTab}
              summary={
                tab === "requests"
                  ? "0 Requests"
                  : `${reviewedCount} of ${documents.length} reviewed`
              }
            >
              {tab !== "requests" ? (
                <>
                  <FundraiserStageDocumentTableHeader />
                  <div className="mt-2">
                    {visibleDocuments.map((document) => (
                      <DocumentRow
                        key={document.id}
                        document={document}
                        menuOpen={openMenuId === document.id}
                        onMenu={() =>
                          setOpenMenuId(
                            openMenuId === document.id ? null : document.id,
                          )
                        }
                        onAction={(action) => openAction(document, action)}
                      />
                    ))}
                  </div>
                  <div className="px-4 pb-4">
                    <FundraiserRequestMoreDocumentsButton
                      onClick={() => setDecisionType("information")}
                    />
                  </div>
                </>
              ) : (
                <FundraiserStageRequestsPanel
                  documentRequestCount={0}
                  changeRequestCount={0}
                  onRequestMoreDocuments={() => setDecisionType("information")}
                />
              )}
            </FundraiserStageDocumentsPanel>
            <FundraiserStageInvestmentMemo
              title={`${application.companyName} — business & financial review memo`}
              status={memoStatus === "Submitted" ? "Submitted" : "Not Started"}
              reviewer={memoStatus === "Submitted" ? reviewer : undefined}
              actionLabel={memoStatus === "Submitted" ? "View" : "Start"}
              onAction={() =>
                memoStatus === "Submitted"
                  ? setMemoViewOpen(true)
                  : setMemoOpen(true)
              }
            />
            <FundraiserStageReviewNotes
              value={notes}
              onChange={setNotes}
              onSave={() => setFeedback("Review note saved.")}
              disabled={!notes.trim()}
            />
            <FundraiserStageAuditTrail
              maxHeight="max-h-[520px]"
              events={[]}
            />
          </div>
        </div>
      </div>
      <DocumentPreviewDialog
        document={selectedDocument}
        mode={previewMode}
        workflow={
          selectedDocument?.id === "identityDocument" ||
          selectedDocument?.id === "proofOfAddress"
            ? "preApproval"
            : "legal"
        }
        initialDecision={initialDecision}
        initialStep={initialStep}
        companyName={application.companyName}
        registrationNumber={application.registrationNumber}
        reviewerName={reviewer}
        onClose={() => {
          setSelectedDocument(null);
          setInitialDecision(undefined);
        }}
        onReviewed={async (document) =>
          updateStatus(
            document.id,
            "Approved",
            `${document.name} approved.`,
            false,
          )
        }
        onRejected={async (document) =>
          updateStatus(
            document.id,
            "Rejected",
            `${document.name} rejected.`,
            false,
          )
        }
        onRequestReplacement={(document) => {
          setReplacementDocument(document);
          setSelectedDocument(null);
          setDecisionType("replacement");
        }}
      />
      <DecisionDialog
        type={decisionType}
        companyName={application.companyName}
        registrationNumber={application.registrationNumber}
        documents={
          decisionType === "replacement" && replacementDocument
            ? [replacementDocument]
            : allDocuments.map(toDocument)
        }
        successActionLabel="Back to Applicant page"
        onClose={() => {
          setDecisionType(null);
          setReplacementDocument(null);
        }}
        onConfirm={async (note) => {
          const target = replacementDocument;
          if (decisionType === "replacement" && target) {
            updateStatus(
              target.id,
              "Changes Requested",
              `Changes requested for ${target.name}.`,
            );
            return;
          }
          setFeedback("Additional information request sent.");
          setDecisionType(null);
          setReplacementDocument(null);
          void note;
        }}
      />
      <InvestmentMemoDialog
        open={memoOpen}
        defaultTitle={`${application.companyName} — business & financial review memo`}
        reviewers={[]}
        onClose={() => setMemoOpen(false)}
        onSaveDraft={() => {
          setMemoOpen(false);
          setFeedback("Investment memo saved as draft.");
        }}
        onSubmit={(nextReviewer) => {
          setMemoStatus("Submitted");
          setReviewer(nextReviewer);
          setMemoOpen(false);
          setFeedback(`Investment memo submitted to ${nextReviewer}.`);
        }}
      />
      <InvestmentMemoViewDialog
        open={memoViewOpen}
        companyName={application.companyName}
        reviewer={reviewer}
        memoTitle={`${application.companyName} — financial review memo`}
        onClose={() => setMemoViewOpen(false)}
      />
      <ApproveLegalReviewDialog
        open={approveReviewOpen}
        companyName={application.companyName}
        reviewName="Business & Financial Review"
        onClose={() => setApproveReviewOpen(false)}
        onConfirm={() => {
          setStageApproved(true);
          setApprovalNoticeDismissed(false);
          setFeedback("Business & Financial Review approved.");
        }}
      />
      <ChangeReviewerDialog
        open={changeReviewerOpen}
        stageName="Business & Financial Review"
        companyName={application.companyName}
        currentReviewer={reviewer}
        reviewers={[]}
        onClose={() => setChangeReviewerOpen(false)}
        onConfirm={(nextReviewer) => {
          setReviewer(nextReviewer);
          setChangeReviewerOpen(false);
          setFeedback(`Reviewer changed to ${nextReviewer}.`);
        }}
      />
    </main>
  );
}

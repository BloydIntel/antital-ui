"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Ellipsis,
  FileText,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DecisionDialog,
  type DecisionType,
} from "@/components/fundraiser-management/molecules/DecisionDialog";
import { ChangeReviewerDialog } from "@/components/fundraiser-management/molecules/ChangeReviewerDialog";
import {
  ChangeRequestDialog,
  type ChangeRequestDialogRequest,
} from "@/components/fundraiser-management/molecules/ChangeRequestDialog";
import { CancelDocumentRequestDialog } from "@/components/fundraiser-management/molecules/CancelDocumentRequestDialog";
import {
  DocumentRequestViewDialog,
  type DocumentRequestViewData,
} from "@/components/fundraiser-management/molecules/DocumentRequestViewDialog";
import { DocumentPreviewDialog } from "@/components/fundraiser-management/molecules/DocumentPreviewDialog";
import { InvestmentMemoDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoDialog";
import { InvestmentMemoViewDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoViewDialog";
import { ApproveLegalReviewDialog } from "@/components/fundraiser-management/molecules/ApproveLegalReviewDialog";
import { DueDiligenceStageToolbar } from "@/components/fundraiser-management/molecules/DueDiligenceStageToolbar";
import { FundraiserApplicationOverview } from "@/components/fundraiser-management/molecules/FundraiserApplicationOverview";
import { FundraiserCompanyDetails } from "@/components/fundraiser-management/molecules/FundraiserCompanyDetails";
import { FundraiserRepresentativeKyc } from "@/components/fundraiser-management/molecules/FundraiserRepresentativeKyc";
import { FundraiserStageDocumentTableHeader, FundraiserStageDocumentsPanel } from "@/components/fundraiser-management/molecules/FundraiserStageDocumentsPanel";
import { FundraiserRequestMoreDocumentsButton, FundraiserStageRequestsPanel } from "@/components/fundraiser-management/molecules/FundraiserStageRequestsPanel";
import { FundraiserDocumentActionMenu } from "@/components/fundraiser-management/molecules/FundraiserDocumentActionMenu";
import { FundraiserStageAuditTrail, FundraiserStageInvestmentMemo, FundraiserStageReviewNotes } from "@/components/fundraiser-management/molecules/FundraiserStageRightColumn";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { FundraiserStatusBadge } from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import type { FundraiserDocument } from "@/components/fundraiser-management/types";
import {
  useAdminFundraiserApplication,
  useAdminFundraiserApplicationMutation,
  useAdminFundraiserDueDiligence,
} from "@/hooks/use-admin-fundraiser-applications";
import {
  adminFundraiserApplicationsService,
  markMockLegalStageApproved,
  toFundraiserApplication,
} from "@/services/adminFundraiserApplicationsService";
import { useCurrentUser } from "@/hooks/use-current-user";

interface FundraiserLegalCompliancePageProps {
  applicationId: string;
}

const MOCK_DOCUMENT_REVIEW = true;
const MOCK_PITCH_DECK_REVISION_ID = 990001;

type DocumentTab = "legal" | "supporting" | "requests";

const legalNames = [
  "CAC Certificate of Incorporation",
  "Memorandum Articles",
  "Company Status Report",
  "Shareholder Information",
  "Board Resolutions",
  "Investment Agreements",
  "Security Documents",
  "Prospectus / Offering Disclosure",
];

const reviewers = [
  "Daniel Okafor",
  "Sarah Jenkins",
  "Olise Pietro",
  "Aisha Bello",
];
const MOCK_NOT_STARTED_DOCUMENT_IDS = new Set([
  "pitchDeck",
  "cacRegistrationCertificate",
]);

function StatusBadge({ status }: { status: string }) {
  return <FundraiserStatusBadge status={status} variant="stage" />;
}

type DocumentAction = "preview" | "download" | "approve" | "reject" | "replace";

interface MockDocumentRequest {
  id: string;
  document: string;
  status: string;
  reviewer: string;
  action?: "view";
}

const MOCK_DOCUMENT_REQUEST_VIEW: DocumentRequestViewData = {
  title: "CAC Certificate of Incorporation",
  status: "Reviewed",
  companyName: "AgriGrow Holdings",
  registrationNumber: "RC-794793",
  fileType: "PDF",
  size: "1.2 MB",
  submittedAt: "Jan 14, 2026",
  requestedDocuments: [
    {
      document: "Updated CAC Document",
      reason:
        "Lorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum lorem",
    },
    {
      document: "Security Documents",
      reason:
        "Lorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum lorem",
    },
    {
      document: "Updated key personal information",
      reason:
        "Lorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum loremLorem ipsum lorem",
    },
  ],
  internalNotes:
    "The CAC Registration Certificate has been reviewed and verified. The document is satisfactory, and all required details are present. No further changes or additional documentation are required at this stage.",
  reviewerName: "Temi Adisa",
  reviewedAt: "Just Now",
};

function DocumentRequestRows({
  requests,
  onCancel,
  onView,
}: {
  requests: MockDocumentRequest[];
  onCancel: (request: MockDocumentRequest) => void;
  onView: (request: MockDocumentRequest) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#E7E7E7]">
      <div className="grid grid-cols-[minmax(0,1fr)_90px_100px_90px] gap-3 border-b border-[#E7E7E7] px-3 py-3 text-xs text-[#252525]">
        <span>Document</span>
        <span>Status</span>
        <span>Reviewer</span>
        <span className="text-center">Action</span>
      </div>
      {requests.map((request) => (
        <div
          key={request.id}
          className="grid grid-cols-[minmax(0,1fr)_90px_100px_90px] items-center gap-3 border-b border-[#EEEEEE] px-3 py-4 last:border-b-0"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
              <FileText className="h-4 w-4" />
            </span>
            <span className="truncate text-sm font-medium text-[#252525]">
              {request.document}
            </span>
          </div>
          <span className="inline-flex w-fit rounded border border-[#E7E7E7] px-2 py-1 text-xs text-[#A2A2A2]">
            {request.status}
          </span>
          <span className="text-sm text-[#5D5D5D]">{request.reviewer}</span>
          <OnboardingButton
            variant="plain"
            label={request.action === "view" ? "View" : "Cancel"}
            icon={request.action === "view" ? undefined : <X className="h-3 w-3" />}
            onClick={() => request.action === "view" ? onView(request) : onCancel(request)}
            className="my-0 !h-10 !w-[78px] !justify-center !px-3 !py-2 !text-xs !font-normal"
          />
        </div>
      ))}
    </div>
  );
}

function ChangeRequestRows({
  requests,
  onAction,
}: {
  requests: ChangeRequestDialogRequest[];
  onAction: (request: ChangeRequestDialogRequest) => void;
}) {
  return (
    <div className="overflow-hidden rounded-b-lg border-t border-[#E7E7E7]">
      <div className="grid grid-cols-[minmax(95px,0.85fr)_minmax(120px,1fr)_minmax(100px,1fr)_90px_minmax(100px,1fr)_78px] gap-3 px-3 py-3 text-xs text-[#252525]">
        <span>ID</span>
        <span>Type</span>
        <span>Date</span>
        <span>Status</span>
        <span>Requested by</span>
        <span className="text-center">Action</span>
      </div>
      {requests.map((request) => (
        <div
          key={`${request.id}-${request.type}`}
          className="grid grid-cols-[minmax(95px,0.85fr)_minmax(120px,1fr)_minmax(100px,1fr)_90px_minmax(100px,1fr)_78px] items-center gap-3 border-t border-[#EEEEEE] px-3 py-4"
        >
          <span className="text-sm text-[#252525]">{request.id}</span>
          <span className="text-sm text-[#252525]">{request.type}</span>
          <span className="text-sm text-[#252525]">
            {request.date}
            <span className="block text-xs text-[#858585]">{request.time}</span>
          </span>
          <span
            className={`inline-flex w-fit rounded border px-2 py-1 text-xs ${request.status === "Open" ? "border-[#D5E4F7] text-[#4282D5]" : "border-[#B6E2AD] text-[#48AF3A]"}`}
          >
            {request.status}
          </span>
          <span className="text-sm text-[#252525]">{request.requestedBy}</span>
          <OnboardingButton
            variant="plain"
            label={request.status === "Open" ? "Review" : "View"}
            onClick={() => onAction(request)}
            className="my-0 !h-9 !w-fit !px-3 !py-2 !text-xs !font-normal"
          />
        </div>
      ))}
    </div>
  );
}

function LegalDocumentRow({
  document,
  approved,
  rejected,
  replacementRequested,
  requestedBy,
  menuOpen,
  onToggleMenu,
  onAction,
}: {
  document: FundraiserDocument;
  approved: boolean;
  rejected: boolean;
  replacementRequested: boolean;
  requestedBy: string;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onAction: (action: DocumentAction) => void;
}) {
  const actionButtonRef = useRef<HTMLButtonElement>(null);
  const status = approved
    ? "Approved"
    : rejected
      ? "Rejected"
      : replacementRequested
        ? "Changes Requested"
    : document.reviewStatus === "Reviewed"
      ? "Reviewed"
      : document.reviewStatus === "Rejected"
        ? "Rejected"
        : document.reviewStatus === "Replacement Requested"
          ? "Changes Requested"
          : "Not Started";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_110px_110px_90px] items-center gap-3 border-t border-[#EEEEEE] py-4 first:border-t-0">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
          <FileText className="h-5 w-5" />
        </span>
        <p className="truncate text-sm font-medium text-[#252525]">
          {document.name}
        </p>
      </div>
      <StatusBadge status={status} />
      <span className="text-sm text-[#858585]">{requestedBy || "—"}</span>
      <div className="relative flex justify-center">
        <button
          ref={actionButtonRef}
          type="button"
          data-document-menu-trigger="true"
          aria-expanded={menuOpen}
          aria-label={`Actions for ${document.name}`}
          onClick={onToggleMenu}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EEEEEE] text-[#858585] hover:bg-[#F5F7F1]"
        >
          <Ellipsis className="h-4 w-4" />
        </button>
        {menuOpen && (
          <FundraiserDocumentActionMenu anchorRef={actionButtonRef} actions={[{ action: "preview", label: "Preview", icon: "preview" }, { action: "download", label: "Download", icon: "download" }, { action: "approve", label: "Approve Document", icon: "approve" }, { action: "reject", label: "Reject Document", icon: "reject" }, { action: "replace", label: "Request Replacement", icon: "replace" }]} onAction={onAction} />
        )}
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-20 w-full" />
      <div className="grid gap-5 xl:grid-cols-[minmax(320px,0.92fr)_minmax(520px,1.35fr)]">
        <Skeleton className="h-[900px] w-full" />
        <Skeleton className="h-[760px] w-full" />
      </div>
    </main>
  );
}

export function FundraiserLegalCompliancePage({
  applicationId,
}: FundraiserLegalCompliancePageProps) {
  const router = useRouter();
  const currentUserQuery = useCurrentUser();
  const detailQuery = useAdminFundraiserApplication(applicationId);
  const pipelineQuery = useAdminFundraiserDueDiligence(applicationId);
  const mutations = useAdminFundraiserApplicationMutation(applicationId);
  const [tab, setTab] = useState<DocumentTab>("legal");
  const [reviewer, setReviewer] = useState("Daniel Okafor");
  const [selectedDocument, setSelectedDocument] =
    useState<FundraiserDocument | null>(null);
  const [documentMode, setDocumentMode] = useState<"preview" | "review">(
    "preview",
  );
  const [legalDecision, setLegalDecision] = useState<
    "approve" | "reject" | undefined
  >(undefined);
  const [documentInitialStep, setDocumentInitialStep] = useState<1 | 2 | 3>(1);
  const [decisionType, setDecisionType] = useState<DecisionType | null>(null);
  const [replacementDocument, setReplacementDocument] =
    useState<FundraiserDocument | null>(null);
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [memoStarted, setMemoStarted] = useState(false);
  const [memoStatus, setMemoStatus] = useState<"Not Started" | "Submitted">(
    "Not Started",
  );
  const [memoViewOpen, setMemoViewOpen] = useState(false);
  const [approvedDocumentIds, setApprovedDocumentIds] = useState<Set<string>>(
    new Set(),
  );
  const [rejectedDocumentIds, setRejectedDocumentIds] = useState<Set<string>>(
    new Set(),
  );
  const [replacementDocumentIds, setReplacementDocumentIds] = useState<Set<string>>(
    new Set(),
  );
  const [stageApproved, setStageApproved] = useState(false);
  const [approvalNoticeDismissed, setApprovalNoticeDismissed] = useState(false);
  const [approveReviewOpen, setApproveReviewOpen] = useState(false);
  const [investmentMemoOpen, setInvestmentMemoOpen] = useState(false);
  const [openDocumentId, setOpenDocumentId] = useState<string | null>(null);
  const [changeReviewerOpen, setChangeReviewerOpen] = useState(false);
  const [selectedChangeRequest, setSelectedChangeRequest] = useState<{
    request: ChangeRequestDialogRequest;
    readOnly: boolean;
  } | null>(null);
  const [selectedDocumentRequest, setSelectedDocumentRequest] =
    useState<MockDocumentRequest | null>(null);
  const [selectedDocumentRequestView, setSelectedDocumentRequestView] =
    useState<DocumentRequestViewData | null>(null);

  useEffect(() => {
    if (!openDocumentId) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenDocumentId(null);
    };
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        !target.closest("[data-document-menu], [data-document-menu-trigger]")
      )
        setOpenDocumentId(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
    };
  }, [openDocumentId]);

  const application = useMemo(
    () => (detailQuery.data ? toFundraiserApplication(detailQuery.data) : null),
    [detailQuery.data],
  );
  const stage = pipelineQuery.data?.stages.find(
    (item) => item.key === "LegalCompliance",
  );
  const reviewerName = currentUserQuery.data
    ? [
        currentUserQuery.data.preferredName ?? currentUserQuery.data.firstName,
        currentUserQuery.data.lastName,
      ]
        .filter(Boolean)
        .join(" ")
    : (stage?.assignedReviewer ?? undefined);
  const legalDocuments = useMemo(() => {
    const documents =
      application?.documents.filter(
        (document) =>
          legalNames.some((name) =>
            document.name
              .toLowerCase()
              .includes(name.toLowerCase().slice(0, 10)),
          ) || !document.name.toLowerCase().includes("support"),
      ) ?? [];
    if (process.env.NODE_ENV === "production") return documents;

    // Temporary local fixture for testing the initial Legal & Compliance state.
    return documents.map((document) =>
      MOCK_NOT_STARTED_DOCUMENT_IDS.has(document.id)
        ? {
            ...document,
            reviewStatus: "Pending Review" as const,
            reviewedAt: undefined,
            reviewerName: undefined,
            reviewerRole: undefined,
            internalNotes: undefined,
          }
        : document,
    );
  }, [application]);
  const supportingDocuments = useMemo(() => {
    const legalDocumentIds = new Set(
      legalDocuments.map((document) => document.id),
    );
    return (
      application?.documents.filter(
        (document) => !legalDocumentIds.has(document.id),
      ) ?? []
    );
  }, [application, legalDocuments]);
  const reviewedCount = legalDocuments.filter(
    (document) =>
      approvedDocumentIds.has(document.id) ||
      document.reviewStatus === "Reviewed",
  ).length;
  const memoSubmitted = memoStatus === "Submitted";
  const documentRequests: MockDocumentRequest[] =
    process.env.NODE_ENV === "production"
      ? []
      : [
          {
            id: "mock-request-shareholding",
            document: "Shareholding Agreement",
            status: "Not Uploaded",
            reviewer: "Olise Pietro",
          },
          {
            id: "mock-request-memorandum",
            document: "Memorandum Articles 2026",
            status: "Not Uploaded",
            reviewer: "Olise Pietro",
          },
          {
            id: "mock-request-cac-certificate",
            document: "CAC Certificate of Incorporation",
            status: "Reviewed",
            reviewer: "Olise Pietro",
            action: "view",
          },
        ];
  const changeRequests: ChangeRequestDialogRequest[] =
    process.env.NODE_ENV === "production"
      ? []
      : [
          {
            id: "ICR-839837",
            type: "Clarification",
            date: "Oct 12, 2026",
            time: "1:00 PM",
            status: "Open",
            requestedBy: "Amina Liman",
            stage: "Legal Review",
            details:
              "Please clarify the registration details and provide the supporting explanation requested by the Legal Review team.",
          },
          {
            id: "ICR-839837",
            type: "Reassessment",
            date: "Oct 12, 2026",
            time: "1:00 PM",
            status: "Open",
            requestedBy: "Amina Liman",
            stage: "Legal Review",
            details:
              "Please reassess the submitted information and confirm the updated supporting evidence for this review.",
          },
          {
            id: "ICR-839837",
            type: "Additional Document",
            date: "Oct 12, 2026",
            time: "1:00 PM",
            status: "Closed",
            requestedBy: "Amina Liman",
            stage: "Legal Review",
            details:
              "Please provide the additional document requested during the Legal Review.",
            response:
              "The requested document has been provided and is ready for review.",
            responseBy: "Temi Adisa",
            responseDate: "Just Now",
          },
        ];

  if (detailQuery.isLoading || pipelineQuery.isLoading)
    return <DetailSkeleton />;
  if (detailQuery.isError || pipelineQuery.isError || !application || !stage)
    return (
      <main className="mx-auto max-w-[1440px] py-16 text-center" role="alert">
        <p className="text-sm text-[#D11313]">
          Unable to load the Legal & Compliance Review stage.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => {
            void detailQuery.refetch();
            void pipelineQuery.refetch();
          }}
        >
          Try again
        </Button>
      </main>
    );

  const status = stageApproved
    ? "Approved"
    : stage.status === "InReview"
      ? "In Review"
      : stage.status === "Completed"
        ? "Completed"
        : "Not Started";
  const documents = tab === "legal" ? legalDocuments : supportingDocuments;
  const companySocials = [
    { kind: "linkedin" as const, value: application.company.linkedin },
    { kind: "x" as const, value: application.company.xHandle },
    { kind: "instagram" as const, value: application.company.instagram },
  ].filter(
    (
      social,
    ): social is { kind: "linkedin" | "x" | "instagram"; value: string } =>
      Boolean(social.value),
  );
  const actionDocument = async (
    document: FundraiserDocument,
    action: "preview" | "download" | "approve" | "reject" | "replace",
  ) => {
    if (action === "replace") {
      setReplacementDocument(document);
      setDecisionType("replacement");
      return;
    }
    if (action === "download") {
      const access = await adminFundraiserApplicationsService.accessDocument(
        applicationId,
        document.id,
      );
      if (access.url) window.open(access.url, "_blank", "noopener,noreferrer");
      return;
    }
    const access =
      action === "preview"
        ? await adminFundraiserApplicationsService.accessDocument(
            applicationId,
            document.id,
          )
        : null;
    const displayDocument = approvedDocumentIds.has(document.id)
      ? {
          ...document,
          reviewStatus: "Reviewed" as const,
          reviewerName: reviewer,
          reviewerRole: "Super Admin",
          reviewedAt: "Just now",
          internalNotes:
            document.internalNotes ??
            "Document reviewed and approved for Legal & Compliance Review.",
        }
      : rejectedDocumentIds.has(document.id)
        ? { ...document, reviewStatus: "Rejected" as const }
        : replacementDocumentIds.has(document.id)
          ? { ...document, reviewStatus: "Replacement Requested" as const }
      : document;
    if (access?.url)
      setSelectedDocument({ ...displayDocument, previewUrl: access.url });
    else setSelectedDocument(displayDocument);
    const isReadOnly =
      displayDocument.kind === "identity" ||
      displayDocument.reviewStatus === "Reviewed" ||
      displayDocument.reviewStatus === "Rejected";
    const decision =
      action === "approve" || action === "reject" ? action : undefined;
    setDocumentMode(isReadOnly ? "preview" : "review");
    setLegalDecision(decision);
    setDocumentInitialStep(decision && !isReadOnly ? 2 : 1);
  };
  const handleRejected = async (
    document: FundraiserDocument,
    internalNote: string,
  ) => {
    if (MOCK_DOCUMENT_REVIEW) {
      setRejectedDocumentIds((current) => new Set(current).add(document.id));
      setApprovedDocumentIds((current) => {
        const next = new Set(current);
        next.delete(document.id);
        return next;
      });
      setReplacementDocumentIds((current) => {
        const next = new Set(current);
        next.delete(document.id);
        return next;
      });
      setFeedback(`${document.name} rejected.`);
      return;
    }
    await mutations.rejectDocument.mutateAsync({
      documentKey: document.id,
      internalNotes: internalNote,
    });
    setFeedback(`${document.name} rejected.`);
  };
  const handleReviewed = async (
    document: FundraiserDocument,
    internalNote: string,
    replacementRequested = false,
  ) => {
    if (MOCK_DOCUMENT_REVIEW) {
      if (replacementRequested) {
        setReplacementDocumentIds((current) =>
          new Set(current).add(document.id),
        );
        setApprovedDocumentIds((current) => {
          const next = new Set(current);
          next.delete(document.id);
          return next;
        });
        setRejectedDocumentIds((current) => {
          const next = new Set(current);
          next.delete(document.id);
          return next;
        });
      } else {
        setApprovedDocumentIds((current) => new Set(current).add(document.id));
        setRejectedDocumentIds((current) => {
          const next = new Set(current);
          next.delete(document.id);
          return next;
        });
        setReplacementDocumentIds((current) => {
          const next = new Set(current);
          next.delete(document.id);
          return next;
        });
      }
      setFeedback(
        replacementRequested
          ? `Replacement requested for ${document.name}.`
          : `${document.name} approved.`,
      );
      return;
    }
    const result = replacementRequested
      ? await mutations.requestReplacement.mutateAsync({
          documentKey: document.id,
          internalNotes: internalNote,
        })
      : await mutations.reviewDocument.mutateAsync({
          documentKey: document.id,
          internalNotes: internalNote,
        });
    if (!replacementRequested)
      setApprovedDocumentIds((current) => new Set(current).add(document.id));
    setFeedback(
      replacementRequested
        ? `Replacement requested for ${document.name}.`
        : `${document.name} approved.`,
    );
    void result;
  };
  const saveNote = async () => {
    if (!note.trim()) return;
    await mutations.addNote.mutateAsync(note.trim());
    setNote("");
    setFeedback("Review note saved.");
  };
  const openDocument = (
    document: FundraiserDocument,
    mode: "preview" | "review",
  ) => {
    void actionDocument(document, mode === "preview" ? "preview" : "approve");
  };
  const stageReady =
    reviewedCount === legalDocuments.length &&
    memoSubmitted &&
    status === "In Review";
  const canChangeReviewer =
    process.env.NODE_ENV !== "production" ||
    currentUserQuery.data?.userType?.toLowerCase().replace(/\s/g, "") ===
      "superadmin";

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 text-[#11110F]">
      <button
        type="button"
        onClick={() =>
          router.push(`/fundraiser-management/due-diligence/${applicationId}`)
        }
        className="inline-flex items-center gap-2 text-sm text-[#858585] hover:text-[#064338]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Applications
      </button>
      {stageApproved && !approvalNoticeDismissed && (
        <div role="status" className="flex items-center gap-4 rounded-lg border border-[#5DBA4D] bg-white px-4 py-4 text-sm text-[#23851A]">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#C8F2BA] text-[#36A72E]"><CheckCircle2 className="h-6 w-6" /></span>
          <div className="min-w-0 flex-1"><p className="font-medium">Legal &amp; Compliance Review approved.</p><p className="mt-1 text-xs text-[#858585]">Stage 2 (Business &amp; Financial Review) is now available.</p></div>
          <button type="button" aria-label="Dismiss approval message" onClick={() => setApprovalNoticeDismissed(true)} className="text-[#252525]"><X className="h-5 w-5" /></button>
        </div>
      )}
      <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
        <div className="flex flex-col gap-4 px-4 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-[#858585]">Stage 1 of 5</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold text-[#252525]">
                Legal &amp; Compliance Review
              </h1>
              <StatusBadge status={status} />
            </div>
            {stageApproved && (
              <p className="mt-2 text-xs text-[#858585]">{reviewer} • Nov 10, 2026</p>
            )}
          </div>
          <Button
            type="button"
            disabled={!stageApproved && !stageReady}
            onClick={() => {
              if (stageApproved) {
                markMockLegalStageApproved(applicationId);
                router.push(`/fundraiser-management/due-diligence/${applicationId}/business-financial`);
              }
              else setApproveReviewOpen(true);
            }}
            className={
              stageApproved
                ? "bg-[#003C34] text-white"
                : stageReady
                ? "bg-[#003C34] text-white"
                : "bg-[#CBD4D2] text-white"
            }
          >
            {stageApproved ? "Continue to Stage 2" : <><CheckCircle2 className="h-4 w-4" />Approve</>}
          </Button>
        </div>
        {!stageApproved && <div className="border-t border-[#E7E7E7]"><DueDiligenceStageToolbar reviewer={reviewer} reviewers={reviewers} onReviewerChange={setReviewer} onChangeReviewer={canChangeReviewer ? () => setChangeReviewerOpen(true) : undefined} /></div>}
      </section>
      {feedback && !stageApproved && (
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
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(320px,0.92fr)_minmax(520px,1.35fr)]">
        <div className="space-y-5">
          <FundraiserApplicationOverview companyName={application.companyName} registrationNumber={application.registrationNumber} businessSector={application.businessSector} businessSize={application.businessSize} fundingTarget={application.fundingTarget} investmentType={application.instrumentType} investmentRound={application.investmentRound} submissionDate={application.submissionDate} businessDescription={application.businessDescription} currentStatus="Pending Screening" />
          <FundraiserCompanyDetails logoUrl={application.company.logoUrl} initials="TS" legalName={application.company.legalName} brandName={application.company.brandName} registrationNumber={application.company.registrationNumber} industry={application.company.industry} dateOfRegistration={application.company.dateOfRegistration} registeredBusinessAddress={application.company.registeredBusinessAddress} companyEmail={application.company.companyEmail} companyPhone={application.company.companyPhone} website={application.company.website} socials={companySocials} />
          <FundraiserRepresentativeKyc status="KYC Pending Verification" representativeName={application.representative.name} role={application.representative.role} email={application.representative.email} phone={application.representative.phone} identificationType={application.representative.identificationType} identificationNumber={application.representative.identificationNumber} documents={[application.representative.identityDocument, application.representative.proofOfAddress].map((document) => ({ id: document.id, name: document.name, fileName: document.fileName, size: document.size, onView: () => openDocument(document, "preview") }))} />
        </div>
        <div className="space-y-5">
          <FundraiserStageDocumentsPanel
            tabs={[{ key: "legal", label: "Legal Documents" }, { key: "supporting", label: "Supporting Documents" }, { key: "requests", label: "Requests" }]}
            activeTab={tab}
            onTabChange={setTab}
            summary={tab === "requests" ? `${documentRequests.length + changeRequests.length} Requests` : `${reviewedCount} of ${legalDocuments.length} reviewed`}
          >
            {tab !== "requests" && (
              <>
                <FundraiserStageDocumentTableHeader />
                <div className="mt-2">
                  {documents.length ? (
                    documents.map((document) => (
                      <LegalDocumentRow
                        key={document.id}
                        document={document}
                        approved={approvedDocumentIds.has(document.id)}
                        rejected={rejectedDocumentIds.has(document.id)}
                        replacementRequested={replacementDocumentIds.has(document.id)}
                        requestedBy={
                          approvedDocumentIds.has(document.id)
                            ? reviewer
                            : document.reviewerName ?? ""
                        }
                        menuOpen={openDocumentId === document.id}
                        onToggleMenu={() =>
                          setOpenDocumentId((current) =>
                            current === document.id ? null : document.id,
                          )
                        }
                        onAction={(action) => {
                          setOpenDocumentId(null);
                          void actionDocument(document, action);
                        }}
                      />
                    ))
                  ) : (
                    <p className="border-t border-[#EEEEEE] py-10 text-center text-sm text-[#858585]">
                      No supporting documents available.
                    </p>
                  )}
                </div>
              </>
            )}
            {tab === "requests" && (
              <FundraiserStageRequestsPanel
                documentRequestCount={documentRequests.length}
                changeRequestCount={changeRequests.length}
                documentContent={<DocumentRequestRows requests={documentRequests} onCancel={(request) => setSelectedDocumentRequest(request)} onView={() => setSelectedDocumentRequestView(MOCK_DOCUMENT_REQUEST_VIEW)} />}
                changeContent={<ChangeRequestRows requests={changeRequests} onAction={(request) => setSelectedChangeRequest({ request, readOnly: request.status === "Closed" })} />}
                onRequestMoreDocuments={() => setDecisionType("information")}
              />
            )}
            {tab !== "requests" && <div className="px-4 pb-4"><FundraiserRequestMoreDocumentsButton onClick={() => setDecisionType("information")} /></div>}
          </FundraiserStageDocumentsPanel>
          <FundraiserStageInvestmentMemo title={memoStarted ? "Techhub Solutions — legal review memo" : "—"} status={memoSubmitted ? "Submitted" : memoStarted ? "In Review" : "Not Started"} reviewer={memoStarted ? reviewer : undefined} actionLabel={memoSubmitted ? "View" : "Start"} onAction={() => memoSubmitted ? setMemoViewOpen(true) : setInvestmentMemoOpen(true)} />
          <FundraiserStageReviewNotes value={note} onChange={setNote} onSave={() => void saveNote()} disabled={!note.trim()} />
          <FundraiserStageAuditTrail events={application.auditTrail} />
        </div>
      </div>
      <DocumentPreviewDialog
        document={selectedDocument}
        mode={documentMode}
        workflow="legal"
        initialDecision={legalDecision}
        initialStep={documentInitialStep}
        companyName={application.companyName}
        registrationNumber={application.registrationNumber}
        representativeName={application.representative.name}
        reviewerName={reviewerName}
        onClose={() => {
          setSelectedDocument(null);
          setLegalDecision(undefined);
          setDocumentInitialStep(1);
        }}
        onReviewed={handleReviewed}
        onRejected={handleRejected}
        onAccessDocumentRevision={async (document, revision) => {
          if (revision.id === MOCK_PITCH_DECK_REVISION_ID)
            return document.previewUrl;
          const access =
            await adminFundraiserApplicationsService.accessDocumentRevision(
              applicationId,
              document.id,
              revision.id,
            );
          return access.url;
        }}
      />
      <InvestmentMemoDialog
        open={investmentMemoOpen}
        defaultTitle={`${application.companyName} — legal review memo`}
        reviewers={reviewers}
        onClose={() => setInvestmentMemoOpen(false)}
        onSaveDraft={() => {
          setInvestmentMemoOpen(false);
          setFeedback("Investment memo saved as draft.");
        }}
        onSubmit={(selectedReviewer) => {
          setReviewer(selectedReviewer);
          setMemoStarted(true);
          setMemoStatus("Submitted");
          setInvestmentMemoOpen(false);
          setFeedback("Investment memo submitted for review.");
        }}
      />
      <ApproveLegalReviewDialog
        open={approveReviewOpen}
        companyName={application.companyName}
        onClose={() => setApproveReviewOpen(false)}
        onConfirm={() => {
          setStageApproved(true);
          markMockLegalStageApproved(applicationId);
          setApprovalNoticeDismissed(false);
          setFeedback("Legal & Compliance Review approved.");
        }}
      />
      <InvestmentMemoViewDialog
        open={memoViewOpen}
        companyName={application.companyName}
        reviewer={reviewer}
        onClose={() => setMemoViewOpen(false)}
      />
      <ChangeReviewerDialog
        open={changeReviewerOpen}
        stageName="Legal Review"
        companyName={application.companyName}
        currentReviewer={reviewer}
        reviewers={reviewers}
        onClose={() => setChangeReviewerOpen(false)}
        onConfirm={(nextReviewer, reason) => {
          setReviewer(nextReviewer);
          setChangeReviewerOpen(false);
          setFeedback(`Reviewer changed to ${nextReviewer}. ${reason}`);
        }}
      />
      <ChangeRequestDialog
        open={Boolean(selectedChangeRequest)}
        request={selectedChangeRequest?.request ?? null}
        companyName={application.companyName}
        readOnly={selectedChangeRequest?.readOnly}
        onClose={() => setSelectedChangeRequest(null)}
        onSubmit={(request) =>
          setFeedback(`Response submitted for ${request.id}.`)
        }
      />
      <CancelDocumentRequestDialog
        open={Boolean(selectedDocumentRequest)}
        request={selectedDocumentRequest}
        onClose={() => setSelectedDocumentRequest(null)}
        onSubmit={(request) =>
          setFeedback(`${request.document} request cancelled.`)
        }
      />
      <DocumentRequestViewDialog
        open={Boolean(selectedDocumentRequestView)}
        request={selectedDocumentRequestView}
        onClose={() => setSelectedDocumentRequestView(null)}
        onInitiateRequest={() => {
          setSelectedDocumentRequestView(null);
          setFeedback("Document request initiated.");
        }}
      />
      <DecisionDialog
        type={decisionType}
        companyName={application.companyName}
        registrationNumber={application.registrationNumber}
        documents={
          decisionType === "replacement" && replacementDocument
            ? [replacementDocument]
            : legalDocuments
        }
        successActionLabel="Back to Applicant page"
        onClose={() => {
          setDecisionType(null);
          setReplacementDocument(null);
        }}
        onConfirm={async (value) => {
          const note = typeof value === "string" ? value : value.note;

          if (decisionType === "replacement") {
            const documentId = replacementDocument?.id ?? "";
            await mutations.requestReplacement.mutateAsync({
              documentKey: documentId,
              internalNotes: note,
            });
            if (MOCK_DOCUMENT_REVIEW && documentId) {
              setReplacementDocumentIds((current) =>
                new Set(current).add(documentId),
              );
              setApprovedDocumentIds((current) => {
                const next = new Set(current);
                next.delete(documentId);
                return next;
              });
              setRejectedDocumentIds((current) => {
                const next = new Set(current);
                next.delete(documentId);
                return next;
              });
            }
            setFeedback(
              `Changes requested for ${replacementDocument?.name ?? "document"}.`,
            );
          } else {
            const lines = note.split("\n");
            const documentName =
              lines
                .find((line) => line.startsWith("Document:"))
                ?.replace("Document:", "")
                .trim() ?? "";
            const selectedDocument =
              legalDocuments.find((doc) => doc.name === documentName) ??
              legalDocuments[0];

            await mutations.requestInformation.mutateAsync({
              documentKey: selectedDocument?.id ?? "",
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
            setFeedback("Request sent to fundraiser.");
          }
        }}
      />
    </main>
  );
}

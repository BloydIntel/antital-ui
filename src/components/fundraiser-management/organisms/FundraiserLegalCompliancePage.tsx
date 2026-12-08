"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Download,
  Ellipsis,
  Eye,
  FileText,
  Instagram,
  Linkedin,
  MessageSquareText,
  Plus,
  Upload,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import { DocumentPreviewDialog } from "@/components/fundraiser-management/molecules/DocumentPreviewDialog";
import { InvestmentMemoDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoDialog";
import { InvestmentMemoViewDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoViewDialog";
import { ApproveLegalReviewDialog } from "@/components/fundraiser-management/molecules/ApproveLegalReviewDialog";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import {
  FundraiserCompanyLogo,
  FundraiserDetailCard as Card,
  FundraiserDetailDefinition as DefinitionItem,
  FundraiserStatusBadge,
} from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import type { FundraiserDocument } from "@/components/fundraiser-management/types";
import {
  useAdminFundraiserApplication,
  useAdminFundraiserApplicationMutation,
  useAdminFundraiserDueDiligence,
} from "@/hooks/use-admin-fundraiser-applications";
import {
  adminFundraiserApplicationsService,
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

function SocialIcon({ kind }: { kind: "linkedin" | "x" | "instagram" }) {
  if (kind === "linkedin")
    return (
      <Linkedin
        aria-hidden="true"
        className="h-5 w-5 shrink-0 text-[#252525]"
      />
    );
  if (kind === "instagram")
    return (
      <Instagram
        aria-hidden="true"
        className="h-5 w-5 shrink-0 text-[#252525]"
      />
    );
  return (
    <span
      aria-hidden="true"
      className="flex h-5 w-5 shrink-0 items-center justify-center text-xl leading-none text-[#252525]"
    >
      𝕏
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  return <FundraiserStatusBadge status={status} variant="stage" />;
}

type DocumentAction = "preview" | "download" | "approve" | "reject" | "replace";

interface MockDocumentRequest {
  id: string;
  document: string;
  status: string;
  reviewer: string;
}

function DocumentRequestRows({
  requests,
  onCancel,
}: {
  requests: MockDocumentRequest[];
  onCancel: (request: MockDocumentRequest) => void;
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
            label="Cancel"
            icon={<X className="h-3 w-3" />}
            onClick={() => onCancel(request)}
            className="my-0 !h-10 !w-fit !px-3 !py-2 !text-xs !font-normal"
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

function DocumentMenu({
  anchorRef,
  onAction,
}: {
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  onAction: (action: DocumentAction) => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0, visible: false });

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const menu = menuRef.current;
    if (!anchor || !menu) return;
    const anchorBounds = anchor.getBoundingClientRect();
    const menuBounds = menu.getBoundingClientRect();
    const gap = 8;
    const left = Math.min(
      Math.max(8, anchorBounds.right - menuBounds.width),
      window.innerWidth - menuBounds.width - 8,
    );
    const opensBelow =
      anchorBounds.bottom + gap + menuBounds.height <= window.innerHeight - 8;
    const top = opensBelow
      ? anchorBounds.bottom + gap
      : Math.max(8, anchorBounds.top - menuBounds.height - gap);
    setPosition({ top, left, visible: true });
  }, [anchorRef]);

  return createPortal(
    <div
      ref={menuRef}
      data-document-menu="true"
      className="fixed z-50 w-56 rounded-2xl border border-[#EEEEEE] bg-white p-2 shadow-xl"
      style={{
        top: position.top,
        left: position.left,
        visibility: position.visible ? "visible" : "hidden",
      }}
    >
      <button
        type="button"
        onClick={() => onAction("preview")}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[#5D5D5D] hover:bg-[#F5F7F1]"
      >
        <Eye className="h-4 w-4" />
        Preview
      </button>
      <button
        type="button"
        onClick={() => onAction("download")}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[#5D5D5D] hover:bg-[#F5F7F1]"
      >
        <Download className="h-4 w-4" />
        Download
      </button>
      <button
        type="button"
        onClick={() => onAction("approve")}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[#5D5D5D] hover:bg-[#F5F7F1]"
      >
        <CheckCircle2 className="h-4 w-4" />
        Approve Document
      </button>
      <button
        type="button"
        onClick={() => onAction("reject")}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[#5D5D5D] hover:bg-[#F5F7F1]"
      >
        <X className="h-4 w-4" />
        Reject Document
      </button>
      <button
        type="button"
        onClick={() => onAction("replace")}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[#5D5D5D] hover:bg-[#F5F7F1]"
      >
        <Upload className="h-4 w-4" />
        Request Replacement
      </button>
    </div>,
    document.body,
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
          <DocumentMenu anchorRef={actionButtonRef} onAction={onAction} />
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
  const [openRequestSection, setOpenRequestSection] = useState<
    "documents" | "changes" | null
  >("documents");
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
              if (stageApproved) setFeedback("Stage 2 is now available.");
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
        {!stageApproved && <div className="flex flex-col gap-4 border-t border-[#E7E7E7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#252525]">
            <span>Stage Reviewer</span>
            <span className="relative">
              <select
                aria-label="Stage Reviewer"
                value={reviewer}
                onChange={(event) => setReviewer(event.target.value)}
                className="h-10 appearance-none rounded-md border border-[#B7B7B7] bg-white px-4 pr-10 text-sm"
              >
                <option value="">Unassigned</option>
                {reviewers.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555]" />
            </span>
            {canChangeReviewer && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setChangeReviewerOpen(true)}
                className="h-10 text-sm"
              >
                Change Reviewer
              </Button>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            disabled
            className="text-[#A2A2A2]"
          >
            View Next Stage <span aria-hidden="true">›</span>
          </Button>
        </div>}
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
                label="Proposed Investment Type"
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
                value={<StatusBadge status="Pending Screening" />}
                className="col-span-1 sm:col-span-2"
              />
            </dl>
          </Card>
          <Card title="Company’s Details">
            <div className="flex items-center gap-3 border-b border-[#EEEEEE] pb-5">
              <FundraiserCompanyLogo
                src={application.company.logoUrl}
                fallback={
                  <span className="text-sm font-medium text-[#35645C]">TS</span>
                }
              />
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
              <div className="mt-3 space-y-3 text-sm">
                {companySocials.map((social) => (
                  <div
                    key={`${social.kind}-${social.value}`}
                    className="flex items-center gap-3"
                  >
                    <SocialIcon kind={social.kind} />
                    <span>{social.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card
            title="Account Representative KYC"
            action={
              <Badge
                variant="outline"
                className="border-[#F3DFB3] text-[11px] text-[#E9AA31]"
              >
                KYC Pending Verification
              </Badge>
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
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#EEEEEE] p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="h-5 w-5 shrink-0 text-[#858585]" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {document.name}
                      </p>
                      <p className="mt-1 truncate text-xs text-[#858585]">
                        {[document.fileName, document.size]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openDocument(document, "preview")}
                    className="inline-flex items-center gap-1 rounded border border-[#A8A8A8] px-3 py-2 text-xs hover:bg-[#B9C65B]"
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
            title=""
            action={
              <span className="text-xs text-[#A2A2A2]">
                {tab === "requests"
                  ? `${documentRequests.length + changeRequests.length} Requests`
                  : `${reviewedCount} of ${legalDocuments.length} reviewed`}
              </span>
            }
          >
            <div className="-mx-4 -mt-4 flex border-b border-[#E7E7E7] px-4">
              <button
                type="button"
                aria-current={tab === "legal" ? "page" : undefined}
                onClick={() => setTab("legal")}
                className={`border-b-2 px-2 py-4 text-base ${tab === "legal" ? "border-[#A7B832] font-medium text-[#063C34]" : "border-transparent text-[#858585]"}`}
              >
                Legal Documents
              </button>
              <button
                type="button"
                aria-current={tab === "supporting" ? "page" : undefined}
                onClick={() => setTab("supporting")}
                className={`border-b-2 px-2 py-4 text-base ${tab === "supporting" ? "border-[#A7B832] font-medium text-[#063C34]" : "border-transparent text-[#858585]"}`}
              >
                Supporting Documents
              </button>
              <button
                type="button"
                aria-current={tab === "requests" ? "page" : undefined}
                onClick={() => setTab("requests")}
                className={`border-b-2 px-2 py-4 text-base ${tab === "requests" ? "border-[#A7B832] font-medium text-[#063C34]" : "border-transparent text-[#858585]"}`}
              >
                Requests
              </button>
            </div>
            {tab !== "requests" && (
              <>
                <div className="mt-4 grid grid-cols-[minmax(0,1fr)_110px_110px_90px] gap-3 text-xs text-[#252525]">
                  <span>Document</span>
                  <span>Status</span>
                  <span>Requested by</span>
                  <span className="text-center">Action</span>
                </div>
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
              <div className="mt-5 space-y-3">
                <section className="overflow-hidden rounded-lg border border-[#E7E7E7]">
                  <button
                    type="button"
                    aria-expanded={openRequestSection === "documents"}
                    onClick={() =>
                      setOpenRequestSection((current) =>
                        current === "documents" ? null : "documents",
                      )
                    }
                    className="flex h-10 w-full items-center justify-between px-3 text-left text-sm font-medium"
                  >
                    <span>Document Request ({documentRequests.length})</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${openRequestSection === "documents" ? "rotate-180" : ""}`}
                    />
                  </button>
                  {openRequestSection === "documents" && (
                    <div className="border-t border-[#E7E7E7] p-4">
                      {documentRequests.length ? (
                        <DocumentRequestRows
                          requests={documentRequests}
                          onCancel={(request) =>
                            setSelectedDocumentRequest(request)
                          }
                        />
                      ) : (
                        <div className="flex items-center gap-3 rounded-lg border border-[#F3D59D] bg-[#FFF9EC] px-4 py-4 text-xs text-[#B27818]">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#B27818] text-[11px] font-semibold">
                            !
                          </span>
                          <span>
                            No documents have been requested yet. Request
                            documents from the issuer
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </section>
                <section className="overflow-hidden rounded-lg border border-[#E7E7E7]">
                  <button
                    type="button"
                    aria-expanded={openRequestSection === "changes"}
                    onClick={() =>
                      setOpenRequestSection((current) =>
                        current === "changes" ? null : "changes",
                      )
                    }
                    className="flex h-10 w-full items-center justify-between px-3 text-left text-sm font-medium"
                  >
                    <span>Change Requests ({changeRequests.length})</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${openRequestSection === "changes" ? "rotate-180" : ""}`}
                    />
                  </button>
                  {openRequestSection === "changes" && (
                    <div className="p-0">
                      {changeRequests.length ? (
                        <ChangeRequestRows
                          requests={changeRequests}
                          onAction={(request) =>
                            setSelectedChangeRequest({
                              request,
                              readOnly: request.status === "Closed",
                            })
                          }
                        />
                      ) : (
                        <div className="border-t border-[#E7E7E7] p-4 text-xs text-[#858585]">
                          No change requests have been made.
                        </div>
                      )}
                    </div>
                  )}
                </section>
              </div>
            )}
            <button
              type="button"
              onClick={() => setDecisionType("information")}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#E3E3E3] text-sm font-medium hover:bg-[#F5F7F1]"
            >
              <Plus className="h-4 w-4" />
              Request More Documents
            </button>
          </Card>
          <Card
            title="Investment Memo"
            action={
              <Badge
                variant="outline"
                className="border-[#D9C9F8] text-[11px] text-[#8A5CD1]"
              >
                Internal
              </Badge>
            }
          >
            <div className="grid grid-cols-[minmax(0,1fr)_110px_100px_100px] items-center gap-3 text-xs text-[#252525]">
              <span>Document</span>
              <span>Status</span>
              <span>Reviewer</span>
              <span>Action</span>
            </div>
            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_110px_100px_100px] items-center gap-3 border-t border-[#EEEEEE] pt-4">
              <span className="text-sm">
                {memoStarted ? "Techhub Solutions — legal review memo" : "—"}
              </span>
              <StatusBadge
                status={
                  memoSubmitted
                    ? "Submitted"
                    : memoStarted
                      ? "In Review"
                      : "Not Started"
                }
              />
              <span className="text-sm text-[#858585]">
                {memoStarted ? reviewer : "—"}
              </span>
              <Button
                type="button"
                onClick={() => {
                  if (memoSubmitted) {
                    setMemoViewOpen(true);
                  } else {
                    setInvestmentMemoOpen(true);
                  }
                }}
                className="bg-[#365F57] text-white"
              >
                {memoSubmitted ? "View" : "Start"}
              </Button>
            </div>
          </Card>
          <Card title="Review Notes">
            <Textarea
              aria-label="Add notes for this screening"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add notes for this screening..."
              className="min-h-[105px] resize-none bg-[#FBFBFB]"
            />
            <div className="mt-3 flex justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={!note.trim()}
                onClick={() => void saveNote()}
              >
                <MessageSquareText className="h-4 w-4" />
                Save Note
              </Button>
            </div>
          </Card>
          <Card title="Audit Trail">
            <div className="relative max-h-[520px] overflow-y-auto space-y-5 pl-6 pr-2 before:absolute before:bottom-1 before:left-[5px] before:top-1 before:w-px before:bg-[#E6EEF0]">
              {application.auditTrail.length ? (
                application.auditTrail.map((event) => (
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
                ))
              ) : (
                <p className="text-sm text-[#858585]">No audit activity yet.</p>
              )}
            </div>
          </Card>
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

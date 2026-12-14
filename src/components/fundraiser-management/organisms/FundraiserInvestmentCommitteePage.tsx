"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { DueDiligenceStageToolbar } from "@/components/fundraiser-management/molecules/DueDiligenceStageToolbar";
import { type ChangeRequestDialogRequest } from "@/components/fundraiser-management/molecules/ChangeRequestDialog";
import { InvestmentMemoViewDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoViewDialog";
import { FundraiserStatusBadge as StatusBadge } from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import {
  useAdminFundraiserApplication,
  useAdminFundraiserApplicationMutation,
  useAdminFundraiserDueDiligence,
} from "@/hooks/use-admin-fundraiser-applications";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  formatDate,
  toFundraiserApplication,
  type AdminDueDiligenceStage,
} from "@/services/adminFundraiserApplicationsService";
import { TYPOGRAPHY } from "@/constants/styles";
import { UserAvatar } from "@/components/investor-management/organisms/UserAvatar";
import { CommitteeDecisionDialog } from "@/components/fundraiser-management/molecules/CommitteeDecisionDialog";
import { CommitteeChangeRequestViewDialog } from "@/components/fundraiser-management/molecules/CommitteeChangeRequestViewDialog";
import {
  ConfirmCommitteeOutcomeDialog,
  type CommitteeOutcomeType,
} from "@/components/fundraiser-management/molecules/ConfirmCommitteeOutcomeDialog";

interface FundraiserInvestmentCommitteePageProps {
  applicationId: string;
}

type MemberDecisionStatus = "Pending" | "Approved" | "Rejected";

interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  email?: string;
  status: MemberDecisionStatus;
  note?: string;
}

interface DiscussionEntry {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  body: string;
}

const COMMITTEE_REVIEWERS = [
  "Aisha Bello",
  "Femi Adebayo",
  "Halima Bello",
  "Kunle Ajayi",
  "Grace Etim",
];

const INITIAL_COMMITTEE_MEMBERS: CommitteeMember[] = [
  {
    id: "member-aisha",
    name: "Aisha Bello",
    role: "Committee Chair",
    status: "Pending",
  },
  {
    id: "member-femi",
    name: "Femi Adebayo",
    role: "Independent Member",
    status: "Pending",
  },
  {
    id: "member-halima",
    name: "Halima Bello",
    role: "Risk & Compliance Member",
    status: "Pending",
  },
  {
    id: "member-kunle",
    name: "Kunle Ajayi",
    role: "Investment Lead",
    status: "Pending",
  },
  {
    id: "member-grace",
    name: "Grace Etim",
    role: "Legal Counsel",
    status: "Pending",
  },
];

const INITIAL_DISCUSSIONS: DiscussionEntry[] = [
  {
    id: "disc-1",
    author: "Kunle Ajayi",
    role: "Investment Lead",
    timestamp: "Nov 10, 2026, 04:43 PM",
    body: "I believe we should proceed with this based on conditioning. We might still need to review things from the legal part.",
  },
];

function memberStatusBadgeClass(status: MemberDecisionStatus) {
  if (status === "Approved") {
    return "border-[#EAEAEA] bg-[#FCFCFC] text-[#45B424]";
  }
  if (status === "Rejected") {
    return "border-[#EAEAEA] bg-[#FFF9F9] text-[#D11313]";
  }
  return "border-[#EAEAEA] bg-[#FCFCFC] text-[#F4B942]";
}

function CommitteePageSkeleton() {
  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5">
      <Skeleton className="h-8 w-44" />
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-52 w-full rounded-xl" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(300px,0.9fr)_minmax(420px,1.35fr)]">
        <Skeleton className="h-[460px] w-full rounded-xl" />
        <Skeleton className="h-[460px] w-full rounded-xl" />
      </div>
    </main>
  );
}

export function FundraiserInvestmentCommitteePage({
  applicationId,
}: FundraiserInvestmentCommitteePageProps) {
  const router = useRouter();
  const currentUserQuery = useCurrentUser();
  const detailQuery = useAdminFundraiserApplication(applicationId);
  const pipelineQuery = useAdminFundraiserDueDiligence(applicationId);
  const mutations = useAdminFundraiserApplicationMutation(applicationId);

  const [reviewer, setReviewer] = useState("Aisha Bello");
  const [members, setMembers] = useState<CommitteeMember[]>(
    INITIAL_COMMITTEE_MEMBERS,
  );
  const [changeRequests, setChangeRequests] = useState<
    ChangeRequestDialogRequest[]
  >([]);
  const [activeChangeRequest, setActiveChangeRequest] =
    useState<ChangeRequestDialogRequest | null>(null);
  const [createChangeRequestOpen, setCreateChangeRequestOpen] = useState(false);
  const [memoViewOpen, setMemoViewOpen] = useState(false);
  const [selectedMemoTitle, setSelectedMemoTitle] = useState(
    "Financial review memo",
  );
  const [decisionModalOpen, setDecisionModalOpen] = useState(false);
  const [decisionMemberId, setDecisionMemberId] =
    useState<string>("member-aisha");
  const [memberVote, setMemberVote] = useState<"Approved" | "Rejected">(
    "Approved",
  );
  const [stageApproved, setStageApproved] = useState(false);
  const [stageRejected, setStageRejected] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [discussions, setDiscussions] =
    useState<DiscussionEntry[]>(INITIAL_DISCUSSIONS);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [committeeOutcomeModal, setCommitteeOutcomeModal] =
    useState<CommitteeOutcomeType | null>(null);
  const [outcomeBannerDismissed, setOutcomeBannerDismissed] = useState(false);

  const approvedCount = members.filter((m) => m.status === "Approved").length;
  const rejectedCount = members.filter((m) => m.status === "Rejected").length;
  const pendingCount = members.filter((m) => m.status === "Pending").length;

  const application = useMemo(
    () => (detailQuery.data ? toFundraiserApplication(detailQuery.data) : null),
    [detailQuery.data],
  );

  const currentUserFullName = useMemo(() => {
    const profile = currentUserQuery.data;
    if (!profile) return null;
    return [profile.preferredName ?? profile.firstName, profile.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();
  }, [currentUserQuery.data]);

  const currentUserEmail = currentUserQuery.data?.email?.trim().toLowerCase();

  // Match the currently signed-in user to their committee member entry; fall back in non-prod for testing.
  const loggedInMemberId = useMemo(() => {
    const matched = members.find((member) => {
      if (
        currentUserEmail &&
        member.email?.toLowerCase() === currentUserEmail
      ) {
        return true;
      }
      if (
        currentUserFullName &&
        member.name.toLowerCase() === currentUserFullName.toLowerCase()
      ) {
        return true;
      }
      return false;
    });

    if (matched) return matched.id;
    return process.env.NODE_ENV !== "production" ? "member-aisha" : null;
  }, [currentUserEmail, currentUserFullName, members]);

  if (detailQuery.isLoading || pipelineQuery.isLoading) {
    return <CommitteePageSkeleton />;
  }

  if (detailQuery.isError || pipelineQuery.isError || !application) {
    return (
      <main
        className="mx-auto w-full max-w-[1440px] py-16 text-center"
        role="alert"
      >
        <p className="text-sm text-[#D11313]">
          Unable to load the Investment Committee Approval stage.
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
  }

  const stage = pipelineQuery.data?.stages.find(
    (item) => item.key === "InvestmentCommittee",
  );
  const stageStatusLabel = stageApproved
    ? "Approved"
    : stageRejected
      ? "Rejected"
      : stage?.status === "Completed"
        ? "Approved"
        : "In Review";

  const priorStages = (pipelineQuery.data?.stages ?? []).filter(
    (item) =>
      item.key === "LegalCompliance" ||
      item.key === "BusinessFinancial" ||
      item.key === "Management",
  );

  const decisionsSubmittedCount = members.filter(
    (m) => m.status !== "Pending",
  ).length;
  const approvalsCount = members.filter((m) => m.status === "Approved").length;
  const rejectionsCount = members.filter((m) => m.status === "Rejected").length;

  const activeDecisionMember = members.find((m) => m.id === decisionMemberId);
  const decisionAuthorName =
    currentUserFullName || activeDecisionMember?.name || reviewer;

  const openStageRoute = (stageKey: AdminDueDiligenceStage["key"]) => {
    if (stageKey === "LegalCompliance") {
      router.push(
        `/fundraiser-management/due-diligence/${applicationId}/legal`,
      );
      return;
    }
    if (stageKey === "BusinessFinancial") {
      router.push(
        `/fundraiser-management/due-diligence/${applicationId}/business-financial`,
      );
      return;
    }
    if (stageKey === "Management") {
      router.push(
        `/fundraiser-management/due-diligence/${applicationId}/management`,
      );
    }
  };

  const openDecisionForMember = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    setDecisionMemberId(memberId);
    setMemberVote(target?.status === "Rejected" ? "Rejected" : "Approved");
    setDecisionModalOpen(true);
  };

  const handleCloseDecisionModal = () => {
    setDecisionModalOpen(false);
  };

  const handleConfirmCommitteeApproval = () => {
    setCommitteeOutcomeModal("approve");
  };

  const handleRecordCommitteeRejection = () => {
    setCommitteeOutcomeModal("reject");
  };

  const handleSaveDiscussionNote = async () => {
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    const authorName = currentUserFullName || reviewer;
    setDiscussions((prev) => [
      ...prev,
      {
        id: `disc-${Date.now()}`,
        author: authorName,
        role: "Committee Reviewer",
        timestamp: "Just now",
        body: trimmed,
      },
    ]);
    setNoteInput("");
    setFeedback("Committee discussion note saved.");
    try {
      await mutations.addNote.mutateAsync(trimmed);
    } catch {
      // Keep optimistic local note when backend endpoint is not yet wired for committee stage
    }
  };

  const memos = [
    {
      id: "memo-financial",
      title: `${application.companyName} — financial review memo`,
      subtitle: "Business & Financial Review",
    },
    {
      id: "memo-management",
      title: `${application.companyName} — management review memo`,
      subtitle: "Management Review",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 text-[#11110F]">
      <button
        type="button"
        onClick={() =>
          router.push(`/fundraiser-management/due-diligence/${applicationId}`)
        }
        className="hidden lg:inline-flex items-center gap-2 text-sm text-[#858585] transition hover:text-[#064338]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Applications
      </button>

      {!outcomeBannerDismissed &&
        (stageApproved || stage?.status === "Completed") && (
          <section
            role="status"
            className="flex items-center justify-between gap-4 rounded-xl border border-[#45B424] bg-white px-5 py-4"
          >
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#C1F0B2] text-[#45B424]">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <p
                  className="text-[18px] leading-6 text-[#36861E]"
                  style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
                >
                  Investment Committee Approval approved.
                </p>
                <p
                  className="mt-1 text-[14px] leading-5 text-[#858585]"
                  style={TYPOGRAPHY.body}
                >
                  Stage 5 (Regulatory Clearance) is now available.
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Dismiss approval banner"
              onClick={() => setOutcomeBannerDismissed(true)}
              className="cursor-pointer rounded-md p-1.5 text-[#374151] transition-colors hover:bg-[#F3F4F6]"
            >
              <X className="h-5 w-5" />
            </button>
          </section>
        )}

      {!outcomeBannerDismissed && stageRejected && (
        <section
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-[#D4001A] bg-white px-5 py-4"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFD2D3] text-[#D4001A]">
              <X className="h-5 w-5" />
            </span>
            <div>
              <p
                className="text-[18px] leading-6 text-[#D4001A]"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
              >
                Investment Committee Rejection recorded.
              </p>
              <p
                className="mt-1 text-[14px] leading-5 text-[#858585]"
                style={TYPOGRAPHY.body}
              >
                The application has been rejected and cannot progress to Stage 5
                (Regulatory Clearance). Confidential committee comments are
                never shared with the fundraiser.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss rejection banner"
            onClick={() => setOutcomeBannerDismissed(true)}
            className="cursor-pointer rounded-md p-1.5 text-[#374151] transition-colors hover:bg-[#F3F4F6]"
          >
            <X className="h-5 w-5" />
          </button>
        </section>
      )}

      {/* Top Stage Header */}
      <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
        <div className="flex flex-col gap-4 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs text-[#858585]">Stage 4 of 5</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h1 className="text-[20px] lg:text-2xl font-semibold text-[#252525]">
                Investment Committee Approval
              </h1>
              <StatusBadge status={stageStatusLabel} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <OnboardingButton
              variant="plain"
              label="Record Committee Decision"
              icon={<X className="mr-1.5 h-4 w-4" />}
              onClick={handleRecordCommitteeRejection}
              className="my-0 text-[#D4001A] border-[#D4001A] lg:w-fit hover:text-black"
            />
            <OnboardingButton
              label="Confirm Committee Approval"
              icon={<CheckCircle2 className="mr-1.5 h-4 w-4" />}
              onClick={handleConfirmCommitteeApproval}
              className="my-0 lg:w-fit"
            />
          </div>
        </div>

        <div className="border-t border-[#E7E7E7]">
          <DueDiligenceStageToolbar
            reviewer={reviewer}
            reviewers={COMMITTEE_REVIEWERS}
            onReviewerChange={setReviewer}
            showNextStageButton={false}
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

      {/* Due Diligence Summary for the Committee */}
      <section className="rounded-xl border border-[#DCE5F0] bg-white">
        <div className="mb-4 flex flex-col gap-2 border-b border-[#EAEAEA] px-4 py-6 md:flex-row md:items-center md:justify-between">
          <h2
            className="font-medium text-[#252525] text-[16px] lg:text-[18px]"
            style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
          >
            Due Diligence Summary for the Committee
          </h2>
          <span className="flex justify-end text-[#45B424] md:justify-start text-[14px]">
            Stages {priorStages.length || 3} of {priorStages.length || 3}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 px-4 py-6">
          {priorStages.map((item, index) => (
            <div
              key={item.key}
              className="flex flex-col justify-between rounded-xl border border-[#EAEAEA] p-4"
            >
              <div className="border-b border-[#EAEAEA] -mx-4">
                <div className="px-4 pb-4">
                  <p className="text-[14px] text-[#858585]">
                    Stage {index + 1}
                  </p>
                  <div className="mt-1 flex items-start justify-between gap-2">
                    <h3 className="text-[16px] font-medium text-[#252525]">
                      {item.name}
                    </h3>
                    <Badge
                      variant="outline"
                      className="border-[#EAEAEA] bg-[#FCFCFC] text-xs font-normal text-[#45B424]"
                    >
                      Approved
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-[#858585]">
                    {[
                      item.assignedReviewer,
                      item.reviewDate ? formatDate(item.reviewDate) : undefined,
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                </div>
              </div>

              <OnboardingButton
                variant="plain"
                label="View Stage"
                onClick={() => openStageRoute(item.key)}
                className="border-[#EAEAEA]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Main Lower Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[416px_minmax(0,1fr)]">
        {/* Committee Members */}
        <section className="h-fit rounded-xl border border-[#EAEAEA] bg-white">
          <div className="flex flex-col border-b border-[#EAEAEA] px-4 py-3 md:py-6 md:flex-row md:items-center md:justify-between">
            <h2
              className="font-medium text-[#252525] text-[16px] lg:text-[18px]"
              style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
            >
              Committee Members
            </h2>
            <span className="flex justify-end text-[#858585] md:justify-start text-[14px]">
              {decisionsSubmittedCount} of {members.length} decisions submitted
            </span>
          </div>

          <div className="divide-y divide-[#EEEEEE] px-4 py-2">
            {members.map((member) => {
              const isLoggedInMember = member.id === loggedInMemberId;

              return (
                <div key={member.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        size={44}
                        className="!bg-[#FCFCFC] border border-[#A8A8A8] !text-[#505050] text-[24px]"
                        name={member.name}
                      />

                      <div>
                        <p className="text-[18px] font-medium text-[#252525]">
                          {member.name}
                        </p>
                        <p className="text-[14px] text-[#858585]">
                          {member.role}
                          {isLoggedInMember ? " • You" : ""}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant="outline"
                      className={`text-xs font-normal ${memberStatusBadgeClass(member.status)}`}
                    >
                      {member.status}
                    </Badge>
                  </div>

                  {isLoggedInMember && (
                    <OnboardingButton
                      label="Record Decision"
                      onClick={() => openDecisionForMember(member.id)}
                      className="mb-0 bg-[#365852] !h-[33px] !text-[14px]"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column */}
        <div className="space-y-5">
          {/* Committee Decision Summary */}
          <section className="rounded-xl border border-[#DCE5F0] bg-white">
            <div className="mb-4 flex flex-col gap-2 border-b border-[#EAEAEA] px-4 py-3 md:py-6 md:flex-row md:items-center md:justify-between">
              <h2
                className="font-medium text-[#252525] text-[16px] lg:text-[18px]"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
              >
                Committee Decision Summary
              </h2>
              <span className="flex justify-end text-[#858585] md:justify-start text-[14px]">
                {decisionsSubmittedCount} of {members.length} decisions
                submitted
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 px-4 py-6">
              <div className="rounded-lg border border-[#EAEAEA] px-4 py-2">
                <p className="text-[16px] text-[#858585]">
                  Decisions submitted
                </p>
                <p className="mt-2 text-[28px] font-medium text-[#2C2C2C]">
                  {decisionsSubmittedCount}
                </p>
              </div>
              <div className="rounded-lg border border-[#EAEAEA] px-4 py-2">
                <p className="text-[16px] text-[#858585]">Approvals</p>
                <p className="mt-2 text-[28px] font-medium text-[#2C2C2C]">
                  {approvalsCount}
                </p>
              </div>
              <div className="rounded-lg border border-[#EAEAEA] px-4 py-2">
                <p className="text-[16px] text-[#858585]">Rejection</p>
                <p className="mt-2 text-[28px] font-medium text-[#2C2C2C]">
                  {rejectionsCount}
                </p>
              </div>
            </div>
          </section>

          {/* Change Requests */}
          <section className="rounded-xl border border-[#DCE5F0] bg-white">
            <div className="flex items-center justify-between p-4 border-b border-[#EAEAEA]">
              <h2
                className="text-[16px] lg:text-[18px] font-medium text-[#252525]"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
              >
                Change Requests
              </h2>
              <span className="text-[16px] font-medium text-[#858585]">
                {changeRequests.length} Requests
              </span>
            </div>

            <div className="border-b border-[#EAEAEA] px-4">
              {changeRequests.length === 0 ? (
                <div className="my-6 flex items-center justify-center gap-2 rounded-lg border border-[#F5E3B3] bg-[#FFFDF7] px-4 py-3 text-xs text-[#C88A1E]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>No changes has been requested yet</span>
                </div>
              ) : (
                <div className="overflow-x-auto -mx-2">
                  {(() => {
                    const hasOpenRequest = changeRequests.some(
                      (item) => item.status.toLowerCase() === "open",
                    );

                    return (
                      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#EAEAEA] text-[14px] font-normal text-[#1F1F1F]">
                            {hasOpenRequest ? (
                              <>
                                <th className="py-3 pr-4 font-normal">ID</th>
                                <th className="px-4 py-3 font-normal">
                                  Stage &amp; Type
                                </th>
                                <th className="px-4 py-3 font-normal">Date</th>
                              </>
                            ) : (
                              <>
                                <th className="py-3 pr-4 font-normal">Stage</th>
                                <th className="px-4 py-3 font-normal">Type</th>
                              </>
                            )}
                            <th className="px-4 py-3 text-center font-normal">
                              Status
                            </th>
                            <th className="px-4 py-3 text-center font-normal whitespace-nowrap">
                              Requested by
                            </th>
                            <th className="py-3 text-center font-normal">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAEAEA]">
                          {changeRequests.map((req, idx) => {
                            const isOpen = req.status.toLowerCase() === "open";
                            const actionLabel = isOpen ? "Review" : "View";

                            return (
                              <tr
                                key={`${req.id}-${idx}`}
                                className="text-[#252525] transition-colors hover:bg-[#FAFAFA]"
                              >
                                {hasOpenRequest ? (
                                  <>
                                    <td
                                      className="py-4 pr-4 whitespace-nowrap"
                                      style={{
                                        ...TYPOGRAPHY.body,
                                        fontWeight: 500,
                                      }}
                                    >
                                      {req.id}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                      <p
                                        style={{
                                          ...TYPOGRAPHY.body,
                                          fontWeight: 500,
                                        }}
                                        className="text-[#252525]"
                                      >
                                        {req.stage}
                                      </p>
                                      <p
                                        style={TYPOGRAPHY.body}
                                        className="mt-0.5 text-[12px] text-[#858585]"
                                      >
                                        {req.type}
                                      </p>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                      <p
                                        style={{
                                          ...TYPOGRAPHY.body,
                                          fontWeight: 500,
                                        }}
                                        className="text-[#252525]"
                                      >
                                        {req.date}
                                      </p>
                                      <p
                                        style={TYPOGRAPHY.body}
                                        className="mt-0.5 text-[12px] text-[#858585]"
                                      >
                                        {req.time}
                                      </p>
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td
                                      className="py-4 pr-4 whitespace-nowrap"
                                      style={{
                                        ...TYPOGRAPHY.body,
                                        fontWeight: 500,
                                      }}
                                    >
                                      {req.stage}
                                    </td>
                                    <td
                                      className="px-4 py-4 whitespace-nowrap"
                                      style={{
                                        ...TYPOGRAPHY.body,
                                        fontWeight: 500,
                                      }}
                                    >
                                      {req.type}
                                    </td>
                                  </>
                                )}
                                <td className="px-4 py-4 text-center whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center rounded border bg-white px-2.5 py-0.5 text-xs ${
                                      isOpen
                                        ? "border-[#D6E6FF] text-[#2563EB]"
                                        : "border-[#D9EFE2] text-[#45B424]"
                                    }`}
                                  >
                                    {req.status}
                                  </span>
                                </td>
                                <td
                                  className="px-4 py-4 text-center whitespace-nowrap text-[#505050]"
                                  style={{
                                    ...TYPOGRAPHY.body,
                                    fontWeight: 500,
                                  }}
                                >
                                  {req.requestedBy}
                                </td>
                                <td className="py-4 text-center whitespace-nowrap">
                                  <OnboardingButton
                                    variant="plain"
                                    label={actionLabel}
                                    onClick={() => setActiveChangeRequest(req)}
                                    className="my-0 !h-[33px] max-w-[101px] border-[#EAEAEA] text-[14px]"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    );
                  })()}
                </div>
              )}
            </div>

            <div className="px-4 pb-2">
              <OnboardingButton
                label="Create Change Request"
                onClick={() => setCreateChangeRequestOpen(true)}
                className="bg-[#365852]"
              />
            </div>
          </section>

          {/* Investment Memo */}
          <section className="rounded-xl border border-[#DCE5F0] bg-white">
            <div className="flex items-center justify-between p-4 border-b border-[#EAEAEA]">
              <h2
                className="text-[16px] lg:text-[18px] font-medium text-[#252525]"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
              >
                Investment Memo
              </h2>
              <span className="text-[14px] text-[#858585]">
                {memos.length} submitted
              </span>
            </div>

            <div className="divide-y divide-[#EEEEEE] px-4 py-3.5">
              {memos.map((memo) => (
                <div
                  key={memo.id}
                  className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-[18px] font-medium text-[#252525]">
                        {memo.title}
                      </p>
                      <p className="text-[14px] text-[#858585]">
                        {memo.subtitle}
                      </p>
                    </div>
                  </div>

                  <OnboardingButton
                    variant="plain"
                    label="View"
                    onClick={() => {
                      setSelectedMemoTitle(memo.title);
                      setMemoViewOpen(true);
                    }}
                    className="my-0 !h-[33px] max-w-[101px] border-[#EAEAEA] text-[14px]"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Confidential Committee Discussion */}
          <section className="rounded-xl border border-[#EAEAEA] bg-white">
            <h2 className="text-[16px] lg:text-[18px] font-medium text-[#252525] border-b border-[#EAEAEA] p-4">
              Confidential Committee Discussion
            </h2>

            <div className="space-y-3 p-4">
              {discussions.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-sm border border-[#EEEEEE] p-4"
                >
                  <div className="flex flex-col items-start gap-2 text-[14px] text-[#858585] md:flex-row md:items-center md:justify-between">
                    <span>
                      {entry.author} ({entry.role})
                    </span>
                    <span>{entry.timestamp}</span>
                  </div>
                  <p className="mt-2 text-[16px] font-medium text-[#252525]">
                    {entry.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="px-4 pb-4">
              <Textarea
                value={noteInput}
                onChange={(event) => setNoteInput(event.target.value)}
                placeholder="Add notes for this screening..."
                className="min-h-[96px] resize-none bg-[#F8F9FA] rounded-sm p-4 text-[14px]"
              />
              <div className="mt-3 flex justify-end">
                <OnboardingButton
                  variant="plain"
                  label="Save Note"
                  disabled={!noteInput.trim()}
                  onClick={() => {
                    void handleSaveDiscussionNote();
                  }}
                  className="my-0 !h-9 !w-fit !px-4 !py-1.5 !text-xs !font-normal"
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Committee Member Decision Modal */}
      <CommitteeDecisionDialog
        mode={decisionModalOpen ? "decision" : null}
        companyName={application.companyName}
        reviewerName={decisionAuthorName}
        initialDecision={memberVote}
        successActionLabel="Back to Applicant page"
        onClose={handleCloseDecisionModal}
        onDecisionConfirm={({ decision, note: recordedNote }) => {
          setMembers((prev) =>
            prev.map((member) =>
              member.id === decisionMemberId
                ? {
                    ...member,
                    status: decision,
                    note: recordedNote,
                  }
                : member,
            ),
          );
          const memberName =
            members.find((m) => m.id === decisionMemberId)?.name ?? "Member";
          setFeedback(
            `Recorded ${decision.toLowerCase()} decision for ${memberName}.`,
          );
        }}
      />

      <CommitteeDecisionDialog
        mode={createChangeRequestOpen ? "change-request" : null}
        companyName={application.companyName}
        reviewerName={currentUserFullName || reviewer}
        reviewStages={priorStages.map((item) => item.name)}
        onClose={() => setCreateChangeRequestOpen(false)}
        onChangeRequestConfirm={({
          requestType,
          reviewStage,
          requestDetails,
          note: internalNote,
        }) => {
          const newId = `ICR-${Math.floor(100000 + Math.random() * 900000)}`;
          const submitted: ChangeRequestDialogRequest = {
            id: newId,
            type: requestType,
            date: formatDate(new Date().toISOString()),
            time: "Now",
            status: "Open",
            requestedBy: currentUserFullName || reviewer,
            stage: reviewStage,
            details: `${requestDetails} — ${internalNote}`,
          };
          setChangeRequests((prev) => [submitted, ...prev]);
          setFeedback(`Change request ${submitted.id} created.`);
        }}
      />

      <InvestmentMemoViewDialog
        open={memoViewOpen}
        companyName={selectedMemoTitle || application.companyName}
        reviewer={reviewer}
        onClose={() => setMemoViewOpen(false)}
      />

      <CommitteeChangeRequestViewDialog
        request={activeChangeRequest}
        reviewerName={currentUserFullName || reviewer}
        onClose={() => setActiveChangeRequest(null)}
      />

      <ConfirmCommitteeOutcomeDialog
        outcome={committeeOutcomeModal}
        companyName={application.companyName}
        reviewerName={currentUserFullName || reviewer}
        voteSummary={
          committeeOutcomeModal === "reject"
            ? {
                approvals: approvedCount,
                rejections: rejectedCount,
                abstentions: pendingCount,
              }
            : {
                approvals: `${approvedCount} of ${members.length}`,
                rejections: rejectedCount,
                abstentions: pendingCount,
                quorumLabel: "3/3",
              }
        }
        onClose={() => setCommitteeOutcomeModal(null)}
        onConfirm={({ outcome }) => {
          setOutcomeBannerDismissed(false);
          if (outcome === "approve") {
            setStageApproved(true);
            setStageRejected(false);
            setFeedback("Investment Committee approval confirmed.");
          } else {
            setStageRejected(true);
            setStageApproved(false);
            setFeedback("Investment Committee rejection confirmed.");
          }
        }}
      />
    </main>
  );
}

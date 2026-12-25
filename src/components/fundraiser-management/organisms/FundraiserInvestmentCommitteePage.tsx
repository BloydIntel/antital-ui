"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { ChangeReviewerDialog } from "@/components/fundraiser-management/molecules/ChangeReviewerDialog";
import { DueDiligenceStageToolbar } from "@/components/fundraiser-management/molecules/DueDiligenceStageToolbar";
import {
  ChangeRequestDialog,
  type ChangeRequestDialogRequest,
} from "@/components/fundraiser-management/molecules/ChangeRequestDialog";
import { InvestmentMemoViewDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoViewDialog";
import {
  FundraiserDetailCard,
  FundraiserStatusBadge as StatusBadge,
} from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import { FundraiserStageApprovalBanner } from "@/components/fundraiser-management/molecules/FundraiserStageApprovalBanner";
import {
  useAdminFundraiserApplication,
  useAdminFundraiserApplicationMutation,
  useAdminFundraiserDueDiligence,
} from "@/hooks/use-admin-fundraiser-applications";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  dueDiligenceStageRoute,
  formatDate,
  toFundraiserApplication,
  type DueDiligenceStageKey,
} from "@/services/adminFundraiserApplicationsService";
import { TYPOGRAPHY } from "@/constants/styles";
import { UserAvatar } from "@/components/investor-management/organisms/UserAvatar";
import {
  CommitteeDecisionDialog,
  type CommitteeMemberDecisionItem,
} from "@/components/fundraiser-management/molecules/CommitteeDecisionDialog";
import {
  ConfirmCommitteeOutcomeDialog,
  type CommitteeOutcomeType,
} from "@/components/fundraiser-management/molecules/ConfirmCommitteeOutcomeDialog";
import {
  FundraiserStageInvestmentMemo,
  FundraiserStageReviewNotes,
} from "../molecules/FundraiserStageRightColumn";

interface FundraiserInvestmentCommitteePageProps {
  applicationId: string;
}

type CommitteeStageOutcome = "approved" | "rejected" | null;

interface CommitteeMember extends CommitteeMemberDecisionItem {
  email?: string;
}

interface DiscussionEntry {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  body: string;
}

interface PersistedCommitteeState {
  members: CommitteeMember[];
  changeRequests: ChangeRequestDialogRequest[];
  discussions: DiscussionEntry[];
  finalActionCompleted: boolean;
}

const COMMITTEE_QUORUM = 3;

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

const COMMITTEE_REVIEWERS = INITIAL_COMMITTEE_MEMBERS.map((m) => m.name);

const INITIAL_DISCUSSIONS: DiscussionEntry[] = [
  {
    id: "disc-1",
    author: "Kunle Ajayi",
    role: "Investment Lead",
    timestamp: "Nov 10, 2026, 04:43 PM",
    body: "I believe we should proceed with this based on conditioning. We might still need to review things from the legal part.",
  },
];

function getCommitteeStorageKey(applicationId: string): string {
  return `antital_committee_stage_state_${applicationId}`;
}

function getDueDiligenceTransitionStorageKey(applicationId: string): string {
  return `mock-due-diligence-transition:${applicationId}`;
}

function CommitteePageSkeleton() {
  return (
    <main className="min-h-screen bg-[#F8F9F9] text-[#171717]">
      <div className="mx-auto max-w-[1440px] space-y-5">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-52 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(300px,0.9fr)_minmax(420px,1.35fr)]">
          <Skeleton className="h-[460px] w-full rounded-xl" />
          <Skeleton className="h-[460px] w-full rounded-xl" />
        </div>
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

  const [reviewer, setReviewer] = useState(COMMITTEE_REVIEWERS[0]);
  const [changeReviewerOpen, setChangeReviewerOpen] = useState(false);
  const [members, setMembers] = useState<CommitteeMember[]>(
    INITIAL_COMMITTEE_MEMBERS,
  );
  const [changeRequests, setChangeRequests] = useState<
    ChangeRequestDialogRequest[]
  >([]);
  const [activeChangeRequest, setActiveChangeRequest] =
    useState<ChangeRequestDialogRequest | null>(null);
  const [createChangeRequestOpen, setCreateChangeRequestOpen] = useState(false);
  const [viewingMember, setViewingMember] = useState<CommitteeMember | null>(
    null,
  );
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
  const [memberNote, setMemberNote] = useState("");
  const [stageOutcome, setStageOutcome] = useState<CommitteeStageOutcome>(null);
  const [finalActionCompleted, setFinalActionCompleted] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [discussions, setDiscussions] =
    useState<DiscussionEntry[]>(INITIAL_DISCUSSIONS);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [committeeOutcomeModal, setCommitteeOutcomeModal] =
    useState<CommitteeOutcomeType | null>(null);
  const [outcomeBannerDismissed, setOutcomeBannerDismissed] = useState(false);
  const [storageHydrated, setStorageHydrated] = useState(false);

  useEffect(() => {
    setStageOutcome(null);
    setOutcomeBannerDismissed(false);

    if (typeof window === "undefined") {
      setStorageHydrated(true);
      return;
    }

    try {
      const raw = window.localStorage.getItem(
        getCommitteeStorageKey(applicationId),
      );
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedCommitteeState>;
        if (Array.isArray(parsed.members) && parsed.members.length > 0) {
          setMembers(parsed.members);
        }
        if (Array.isArray(parsed.changeRequests)) {
          setChangeRequests(parsed.changeRequests);
        }
        if (Array.isArray(parsed.discussions)) {
          setDiscussions(parsed.discussions);
        }
        if (typeof parsed.finalActionCompleted === "boolean") {
          setFinalActionCompleted(parsed.finalActionCompleted);
        }
      }
    } catch {
      // Fall back to initial state if stored payload is malformed
    } finally {
      setStorageHydrated(true);
    }
  }, [applicationId]);

  useEffect(() => {
    if (!storageHydrated || typeof window === "undefined") return;
    try {
      const payload: PersistedCommitteeState = {
        members,
        changeRequests,
        discussions,
        finalActionCompleted,
      };
      window.localStorage.setItem(
        getCommitteeStorageKey(applicationId),
        JSON.stringify(payload),
      );
    } catch {
      // Ignore storage quota / access errors
    }
  }, [
    applicationId,
    changeRequests,
    discussions,
    finalActionCompleted,
    members,
    storageHydrated,
  ]);

  const approvedCount = members.filter((m) => m.status === "Approved").length;
  const rejectedCount = members.filter((m) => m.status === "Rejected").length;
  const pendingCount = members.filter((m) => m.status === "Pending").length;
  const decisionsSubmittedCount = members.length - pendingCount;
  const isQuorumMet = decisionsSubmittedCount >= COMMITTEE_QUORUM;
  const headerButtonsDisabled = !isQuorumMet || finalActionCompleted;

  const activePendingMemberId = useMemo(
    () => members.find((m) => m.status === "Pending")?.id ?? null,
    [members],
  );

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

  if (
    (detailQuery.isLoading && !detailQuery.data) ||
    (pipelineQuery.isLoading && !pipelineQuery.data)
  ) {
    return <CommitteePageSkeleton />;
  }

  if (detailQuery.isError || pipelineQuery.isError || !application) {
    return (
      <main className="min-h-screen bg-[#F8F9F9] text-[#171717]">
        <div
          className="mx-auto max-w-[1440px] rounded-xl border border-[#E0E7ED] bg-white p-8 text-center"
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
        </div>
      </main>
    );
  }

  const stageStatusLabel =
    stageOutcome === "approved"
      ? "Approved"
      : stageOutcome === "rejected"
        ? "Rejected"
        : "In Review";

  const priorStages = (pipelineQuery.data?.stages ?? []).filter(
    (item) =>
      item.key === "LegalCompliance" ||
      item.key === "BusinessFinancial" ||
      item.key === "Management",
  );

  const activeDecisionMember = members.find((m) => m.id === decisionMemberId);
  const decisionAuthorName =
    activeDecisionMember?.name || currentUserFullName || reviewer;

  const openStageRoute = (stageKey: DueDiligenceStageKey) => {
    router.push(dueDiligenceStageRoute(applicationId, stageKey));
  };

  const openDecisionForMember = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    setDecisionMemberId(memberId);
    setMemberVote(target?.status === "Rejected" ? "Rejected" : "Approved");
    setMemberNote(target?.note ?? "");
    setDecisionModalOpen(true);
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

  const handleResetCommitteeTestState = () => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(getCommitteeStorageKey(applicationId));
        window.localStorage.setItem(
          getDueDiligenceTransitionStorageKey(applicationId),
          "InvestmentCommittee",
        );
      } catch {
        // Ignore storage errors during local test reset
      }
    }
    setMembers(INITIAL_COMMITTEE_MEMBERS);
    setChangeRequests([]);
    setDiscussions(INITIAL_DISCUSSIONS);
    setStageOutcome(null);
    setFinalActionCompleted(false);
    setOutcomeBannerDismissed(false);
    setFeedback("Reset Investment Committee state for a clean test run.");
    void pipelineQuery.refetch();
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

  const hasOpenChangeRequest = changeRequests.some(
    (item) => item.status.toLowerCase() === "open",
  );

  return (
    <main className="min-h-screen bg-[#F8F9F9] text-[#171717]">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <a
            href={`/fundraiser-management/due-diligence/${applicationId}`}
            className="inline-flex items-center gap-2 text-sm text-[#858585] hover:text-[#064338]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Applications
          </a>
          {process.env.NODE_ENV !== "production" && (
            <Button
              type="button"
              variant="outline"
              onClick={handleResetCommitteeTestState}
              className="h-8 text-xs text-[#505050]"
            >
              Reset Test State
            </Button>
          )}
        </div>

        {stageOutcome !== null && !outcomeBannerDismissed && (
          <FundraiserStageApprovalBanner
            className="my-5"
            stageName="Investment Committee Approval"
            nextStageLabel="Stage 5 (Regulatory Clearance)"
            variant={stageOutcome}
            onDismiss={() => setOutcomeBannerDismissed(true)}
          />
        )}

        {/* Top Stage Header */}
        <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E7E7] px-6 py-6">
            <div>
              <p className="text-sm text-[#858585]">Stage 4 of 5</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold">
                  Investment Committee Approval
                </h1>
                <StatusBadge status={stageStatusLabel} />
              </div>
              {stageOutcome !== null && (
                <p className="mt-2 text-xs text-[#858585]">
                  {reviewer} • {formatDate(new Date().toISOString())}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <OnboardingButton
                variant="danger"
                label="Record Committee Decision"
                disabled={headerButtonsDisabled}
                icon={<X className="mr-1.5 h-4 w-4" />}
                onClick={() => setCommitteeOutcomeModal("reject")}
                className="my-0 w-fit"
              />
              <OnboardingButton
                type="button"
                label="Confirm Committee Approval"
                disabled={headerButtonsDisabled}
                icon={<CheckCircle2 className="mr-1.5 h-4 w-4" />}
                onClick={() => setCommitteeOutcomeModal("approve")}
                className="my-0 bg-[#003C34] w-fit"
              />
            </div>
          </div>

          <DueDiligenceStageToolbar
            reviewer={reviewer}
            reviewers={COMMITTEE_REVIEWERS}
            onReviewerChange={setReviewer}
            onChangeReviewer={() => setChangeReviewerOpen(true)}
            showNextStageButton={true}
            nextStageDisabled={
              !finalActionCompleted || stageOutcome === "rejected"
            }
            onNextStage={() =>
              router.push(
                dueDiligenceStageRoute(applicationId, "RegulatoryClearance"),
              )
            }
          />
        </section>

        {feedback && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between rounded-lg border border-[#BCE8B7] bg-[#F5FFF3] px-4 py-3 text-sm text-[#2F8A29]"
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
        <div className="mt-5">
          <FundraiserDetailCard
            title="Due Diligence Summary for the Committee"
            action={
              <span className="text-sm text-[#45B424]">
                Stages {priorStages.length || 3} of {priorStages.length || 3}
              </span>
            }
            className="border-[#DCE5F0]"
          >
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              {priorStages.map((item, index) => (
                <div
                  key={item.key}
                  className="flex flex-col justify-between rounded-xl border border-[#EAEAEA] p-4"
                >
                  <div className="-mx-4 border-b border-[#EAEAEA]">
                    <div className="px-4 pb-4">
                      <p className="text-sm text-[#858585]">
                        Stage {index + 1}
                      </p>
                      <div className="mt-1 flex items-start justify-between gap-2">
                        <h3 className="text-base font-medium text-[#252525]">
                          {item.name}
                        </h3>
                        <StatusBadge status="Approved" variant="stage" />
                      </div>
                      <p className="mt-1.5 text-xs text-[#858585]">
                        {[
                          item.assignedReviewer,
                          item.reviewDate
                            ? formatDate(item.reviewDate)
                            : undefined,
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
          </FundraiserDetailCard>
        </div>

        {/* Main Lower Grid */}
        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(350px,0.78fr)_minmax(600px,1.22fr)]">
          {/* Committee Members */}
          <FundraiserDetailCard
            title="Committee Members"
            action={
              <span className="text-sm text-[#858585]">
                {decisionsSubmittedCount} of {members.length} decisions
                submitted
              </span>
            }
            className="h-fit"
          >
            <div className="divide-y divide-[#EEEEEE]">
              {members.map((member) => {
                const hasDecided = member.status !== "Pending";
                const isActiveVoter =
                  !hasDecided &&
                  !finalActionCompleted &&
                  member.id === activePendingMemberId;
                const isCurrentUser = member.id === loggedInMemberId;

                return (
                  <div key={member.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex gap-3">
                      <UserAvatar
                        size={44}
                        className="border border-[#A8A8A8] !bg-[#FCFCFC] text-[24px] !text-[#505050]"
                        name={member.name}
                      />

                      <div className="w-full">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[16px] font-medium text-[#252525]">
                            {member.name}
                          </p>
                          <StatusBadge status={member.status} variant="stage" />
                        </div>
                        <p className="text-sm text-[#858585]">
                          {member.role}
                          {isCurrentUser ? " • You" : ""}
                        </p>
                        {hasDecided ? (
                          <OnboardingButton
                            variant="plain"
                            label="View Decision"
                            onClick={() => setViewingMember(member)}
                            className="mt-2 mb-0 !h-[33px] border-[#EAEAEA] !text-sm"
                          />
                        ) : isActiveVoter ? (
                          <OnboardingButton
                            label="Record Decision"
                            onClick={() => openDecisionForMember(member.id)}
                            className="mt-2 mb-0 !h-[33px] bg-[#365852] !text-sm"
                          />
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </FundraiserDetailCard>

          {/* Right Column */}
          <div className="space-y-5">
            {/* Committee Decision Summary */}
            <FundraiserDetailCard
              title="Committee Decision Summary"
              action={
                <span className="text-sm text-[#858585]">
                  {decisionsSubmittedCount} of {members.length} decisions
                  submitted
                </span>
              }
              className="border-[#DCE5F0]"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-[#EAEAEA] px-4 py-2">
                  <p className="text-base text-[#858585]">
                    Decisions submitted
                  </p>
                  <p className="mt-2 text-[28px] font-medium text-[#2C2C2C]">
                    {decisionsSubmittedCount}
                  </p>
                </div>
                <div className="rounded-lg border border-[#EAEAEA] px-4 py-2">
                  <p className="text-base text-[#858585]">Approvals</p>
                  <p className="mt-2 text-[28px] font-medium text-[#2C2C2C]">
                    {approvedCount}
                  </p>
                </div>
                <div className="rounded-lg border border-[#EAEAEA] px-4 py-2">
                  <p className="text-base text-[#858585]">Rejection</p>
                  <p className="mt-2 text-[28px] font-medium text-[#2C2C2C]">
                    {rejectedCount}
                  </p>
                </div>
              </div>
            </FundraiserDetailCard>

            {/* Change Requests */}
            <FundraiserDetailCard
              title="Change Requests"
              action={
                <span className="text-base font-medium text-[#858585]">
                  {changeRequests.length} Requests
                </span>
              }
              className="border-[#DCE5F0]"
            >
              <div className="border-b border-[#EAEAEA] pb-4">
                {changeRequests.length === 0 ? (
                  <div className="my-2 flex items-center justify-center gap-2 rounded-lg border border-[#F5E3B3] bg-[#FFFDF7] px-4 py-3 text-xs text-[#C88A1E]">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>No changes has been requested yet</span>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#EAEAEA] text-sm font-normal text-[#1F1F1F]">
                          {hasOpenChangeRequest ? (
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
                          <th className="whitespace-nowrap px-4 py-3 text-center font-normal">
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
                              {hasOpenChangeRequest ? (
                                <>
                                  <td
                                    className="whitespace-nowrap py-4 pr-4"
                                    style={{
                                      ...TYPOGRAPHY.body,
                                      fontWeight: 500,
                                    }}
                                  >
                                    {req.id}
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-4">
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
                                      className="mt-0.5 text-xs text-[#858585]"
                                    >
                                      {req.type}
                                    </p>
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-4">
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
                                      className="mt-0.5 text-xs text-[#858585]"
                                    >
                                      {req.time}
                                    </p>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td
                                    className="whitespace-nowrap py-4 pr-4"
                                    style={{
                                      ...TYPOGRAPHY.body,
                                      fontWeight: 500,
                                    }}
                                  >
                                    {req.stage}
                                  </td>
                                  <td
                                    className="whitespace-nowrap px-4 py-4"
                                    style={{
                                      ...TYPOGRAPHY.body,
                                      fontWeight: 500,
                                    }}
                                  >
                                    {req.type}
                                  </td>
                                </>
                              )}
                              <td className="whitespace-nowrap px-4 py-4 text-center">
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
                                className="whitespace-nowrap px-4 py-4 text-center text-[#505050]"
                                style={{
                                  ...TYPOGRAPHY.body,
                                  fontWeight: 500,
                                }}
                              >
                                {req.requestedBy}
                              </td>
                              <td className="whitespace-nowrap py-4 text-center">
                                <OnboardingButton
                                  variant="plain"
                                  label={actionLabel}
                                  onClick={() => setActiveChangeRequest(req)}
                                  className="my-0 !h-[33px] max-w-[101px] border-[#EAEAEA] text-sm"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <OnboardingButton
                  label="Create Change Request"
                  onClick={() => setCreateChangeRequestOpen(true)}
                  className="bg-[#365852]"
                />
              </div>
            </FundraiserDetailCard>

            {/* Investment Memo */}
            <FundraiserStageInvestmentMemo
              items={memos.map((memo) => ({
                id: memo.id,
                title: memo.title,
                subtitle: memo.subtitle,
                onAction: () => {
                  setSelectedMemoTitle(memo.title);
                  setMemoViewOpen(true);
                },
              }))}
            />

            {/* Confidential Committee Discussion */}
            <FundraiserStageReviewNotes
              title="Confidential Committee Discussion"
              entries={discussions}
              value={noteInput}
              onChange={setNoteInput}
              disabled={!noteInput.trim()}
              buttonVariant="onboarding"
              onSave={() => {
                void handleSaveDiscussionNote();
              }}
            />
          </div>
        </div>

        {/* Committee Member Decision Modal */}
        <CommitteeDecisionDialog
          mode={decisionModalOpen ? "decision" : null}
          companyName={application.companyName}
          reviewerName={decisionAuthorName}
          initialDecision={memberVote}
          initialNote={memberNote}
          successActionLabel="Back to Applicant page"
          onClose={() => setDecisionModalOpen(false)}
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
            setFeedback(
              `Recorded ${decision.toLowerCase()} decision for ${decisionAuthorName}.`,
            );
          }}
        />

        {/* Read-Only Single Member Decision Modal */}
        <CommitteeDecisionDialog
          mode={viewingMember ? "view-decision" : null}
          companyName={application.companyName}
          member={viewingMember}
          onClose={() => setViewingMember(null)}
        />

        {/* Create Change Request Modal */}
        <ChangeRequestDialog
          open={createChangeRequestOpen}
          mode="create"
          request={null}
          companyName={application.companyName}
          reviewerName={currentUserFullName || reviewer}
          onClose={() => setCreateChangeRequestOpen(false)}
          onCreateSubmit={(payload) => {
            const now = new Date();
            const newRequest: ChangeRequestDialogRequest = {
              id: `CR-${Date.now().toString().slice(-4)}`,
              stage: payload.reviewStage || "Investment Committee Approval",
              type: payload.requestType || "Clarification",
              date: now.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
              time: now.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              status: "Open",
              requestedBy: currentUserFullName || reviewer,
              details: payload.requestDetails,
              internalNotes: payload.note,
            };
            setChangeRequests((prev) => [...prev, newRequest]);
            setFeedback("Change request created.");
          }}
        />

        <InvestmentMemoViewDialog
          open={memoViewOpen}
          companyName={selectedMemoTitle || application.companyName}
          reviewer={reviewer}
          onClose={() => setMemoViewOpen(false)}
        />

        <ChangeRequestDialog
          open={Boolean(activeChangeRequest)}
          request={activeChangeRequest}
          companyName={application.companyName}
          readOnly
          readOnlyVariant="committee"
          onClose={() => setActiveChangeRequest(null)}
          onSubmit={() => {}}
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
                  quorumLabel: `${COMMITTEE_QUORUM}/${COMMITTEE_QUORUM}`,
                }
          }
          onClose={() => setCommitteeOutcomeModal(null)}
          onConfirm={async ({ outcome, note, applicantReason, attachment }) => {
            await mutations.recordCommitteeOutcome.mutateAsync({
              outcome,
              note,
              applicantReason,
              attachment,
            });

            const nextOutcome: CommitteeStageOutcome =
              outcome === "approve" ? "approved" : "rejected";
            setFinalActionCompleted(true);
            setOutcomeBannerDismissed(false);
            setStageOutcome(nextOutcome);
            setFeedback(
              outcome === "approve"
                ? "Investment Committee approval confirmed."
                : "Investment Committee rejection confirmed.",
            );

            void Promise.allSettled([
              pipelineQuery.refetch(),
              detailQuery.refetch(),
            ]);
          }}
        />

        <ChangeReviewerDialog
          open={changeReviewerOpen}
          stageName="Investment Committee Approval"
          companyName={application.companyName}
          currentReviewer={reviewer}
          reviewers={COMMITTEE_REVIEWERS}
          onClose={() => setChangeReviewerOpen(false)}
          onConfirm={(nextReviewer) => {
            setReviewer(nextReviewer);
            setChangeReviewerOpen(false);
            setFeedback(`Reviewer changed to ${nextReviewer}.`);
          }}
        />
      </div>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAdminFundraiserDueDiligence,
  useAdminFundraiserDueDiligenceMutation,
} from "@/hooks/use-admin-fundraiser-applications";
import {
  dueDiligenceStageRoute,
  formatDate,
  hasMockBusinessStageAccess,
  hasMockBusinessStageInReview,
  hasMockCommitteeStageApproved,
  hasMockCommitteeStageRejected,
  hasMockManagementStageAccess,
  hasMockManagementStageApproved,
  hasMockManagementStageInReview,
  markMockBusinessStageInReview,
  markMockManagementStageInReview,
  type AdminDueDiligenceStage,
  type DueDiligenceStageStatus,
} from "@/services/adminFundraiserApplicationsService";

interface FundraiserDueDiligencePageProps {
  applicationId: string;
}

const statusLabels: Record<DueDiligenceStageStatus, string> = {
  NotStarted: "Not Started",
  InReview: "In Review",
  Completed: "Approved",
  Rejected: "Rejected",
  Locked: "Locked",
};

function statusClass(status: DueDiligenceStageStatus) {
  if (status === "Completed")
    return "border-[#BCE8B7] bg-[#F6FFF4] text-[#36A72E]";
  if (status === "InReview")
    return "border-[#CFE2F8] bg-[#F7FBFF] text-[#448DD5]";
  if (status === "Rejected")
    return "border-[#F1C6C6] bg-[#FFF9F9] text-[#D11313]";
  if (status === "Locked")
    return "border-[#E7E7E7] bg-[#FAFAFA] text-[#858585]";
  return "border-[#F3DFB3] bg-[#FFFDF5] text-[#E9AA31]";
}

function StageAction({
  stage,
  isPending,
  onStart,
  onContinue,
  onView,
}: {
  stage: AdminDueDiligenceStage;
  isPending: boolean;
  onStart: () => void;
  onContinue: () => void;
  onView: () => void;
}) {
  if (
    stage.status === "Locked" ||
    (stage.status === "NotStarted" && !stage.canStart)
  ) {
    return (
      <span className="inline-flex items-center justify-end gap-2 text-sm text-[#858585]">
        <LockKeyhole className="h-4 w-4" />
        Locked
      </span>
    );
  }
  if (stage.status === "Completed" || stage.status === "Rejected") {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={onView}
        className="min-w-[76px] border-[#A8A8A8] bg-transparent text-[#11110F] shadow-none hover:bg-[#B9C65B] hover:text-[#11110F]"
      >
        View
      </Button>
    );
  }
  if (stage.status === "InReview") {
    return (
      <Button type="button" variant="outline" onClick={onContinue}>
        Continue
      </Button>
    );
  }
  return (
    <Button
      type="button"
      disabled={!stage.canStart || isPending}
      onClick={onStart}
      className="min-w-[76px] bg-[#365F57] text-white hover:bg-[#2C504A]"
    >
      {isPending ? (
        <>
          <RefreshCw className="h-4 w-4 animate-spin" />
          Starting…
        </>
      ) : (
        "Review"
      )}
    </Button>
  );
}

function PipelineSkeleton() {
  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-[420px] w-full" />
    </main>
  );
}

export function FundraiserDueDiligencePage({
  applicationId,
}: FundraiserDueDiligencePageProps) {
  const router = useRouter();
  const query = useAdminFundraiserDueDiligence(applicationId);
  const startMutation = useAdminFundraiserDueDiligenceMutation(applicationId);
  const [mockBusinessStageAccess, setMockBusinessStageAccess] = useState(false);
  const [mockBusinessStageInReview, setMockBusinessStageInReview] =
    useState(false);
  const [mockManagementStageAccess, setMockManagementStageAccess] =
    useState(false);
  const [mockManagementStageInReview, setMockManagementStageInReview] =
    useState(false);
  const [mockManagementStageApproved, setMockManagementStageApproved] =
    useState(false);
  const [mockCommitteeStageApproved, setMockCommitteeStageApproved] =
    useState(false);
  const [mockCommitteeStageRejected, setMockCommitteeStageRejected] =
    useState(false);

  useEffect(() => {
    const syncMockStageState = () => {
      setMockBusinessStageAccess(hasMockBusinessStageAccess(applicationId));
      setMockBusinessStageInReview(hasMockBusinessStageInReview(applicationId));
      setMockManagementStageAccess(hasMockManagementStageAccess(applicationId));
      setMockManagementStageInReview(
        hasMockManagementStageInReview(applicationId),
      );
      setMockManagementStageApproved(
        hasMockManagementStageApproved(applicationId),
      );
      setMockCommitteeStageApproved(
        hasMockCommitteeStageApproved(applicationId),
      );
      setMockCommitteeStageRejected(
        hasMockCommitteeStageRejected(applicationId),
      );
    };
    syncMockStageState();
    window.addEventListener("pageshow", syncMockStageState);
    return () => window.removeEventListener("pageshow", syncMockStageState);
  }, [applicationId]);

  if (query.isLoading) return <PipelineSkeleton />;
  if (query.isError || !query.data) {
    return (
      <main
        className="mx-auto w-full max-w-[1440px] py-16 text-center"
        role="alert"
      >
        <p className="text-sm text-[#D11313]">
          Unable to load the due-diligence pipeline.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => void query.refetch()}
        >
          Try again
        </Button>
      </main>
    );
  }

  const pipeline = mockCommitteeStageApproved
    ? {
        ...query.data,
        currentStage: "RegulatoryClearance" as const,
        stages: query.data.stages.map((stage) =>
          stage.key === "LegalCompliance" ||
          stage.key === "BusinessFinancial" ||
          stage.key === "Management" ||
          stage.key === "InvestmentCommittee"
            ? {
                ...stage,
                status: "Completed" as const,
                decision: "Approved",
                canStart: false,
              }
            : stage.key === "RegulatoryClearance"
              ? { ...stage, status: "NotStarted" as const, canStart: true }
              : { ...stage, status: "NotStarted" as const, canStart: false },
        ),
      }
    : mockCommitteeStageRejected
      ? {
          ...query.data,
          currentStage: "InvestmentCommittee" as const,
          stages: query.data.stages.map((stage) =>
            stage.key === "LegalCompliance" ||
            stage.key === "BusinessFinancial" ||
            stage.key === "Management"
              ? {
                  ...stage,
                  status: "Completed" as const,
                  decision: "Approved",
                  canStart: false,
                }
              : stage.key === "InvestmentCommittee"
                ? {
                    ...stage,
                    status: "Rejected" as const,
                    decision: "Rejected",
                    canStart: false,
                  }
                : { ...stage, status: "Locked" as const, canStart: false },
          ),
        }
      : mockManagementStageApproved
        ? {
            ...query.data,
            currentStage: "InvestmentCommittee" as const,
            stages: query.data.stages.map((stage) =>
              stage.key === "LegalCompliance" ||
              stage.key === "BusinessFinancial" ||
              stage.key === "Management"
                ? {
                    ...stage,
                    status: "Completed" as const,
                    decision: "Approved",
                    canStart: false,
                  }
                : stage.key === "InvestmentCommittee"
                  ? { ...stage, status: "NotStarted" as const, canStart: true }
                  : {
                      ...stage,
                      status: "NotStarted" as const,
                      canStart: false,
                    },
            ),
          }
        : mockManagementStageAccess
          ? {
              ...query.data,
              currentStage: "Management" as const,
              stages: query.data.stages.map((stage) =>
                stage.key === "LegalCompliance" ||
                stage.key === "BusinessFinancial"
                  ? {
                      ...stage,
                      status: "Completed" as const,
                      decision: "Approved",
                      canStart: false,
                    }
                  : stage.key === "Management"
                    ? {
                        ...stage,
                        status: mockManagementStageInReview
                          ? ("InReview" as const)
                          : ("NotStarted" as const),
                        canStart: !mockManagementStageInReview,
                      }
                    : {
                        ...stage,
                        status: "NotStarted" as const,
                        canStart: false,
                      },
              ),
            }
          : mockBusinessStageAccess
            ? {
                ...query.data,
                currentStage: "BusinessFinancial" as const,
                stages: query.data.stages.map((stage) =>
                  stage.key === "LegalCompliance"
                    ? {
                        ...stage,
                        status: "Completed" as const,
                        decision: "Approved",
                        canStart: false,
                      }
                    : stage.key === "BusinessFinancial"
                      ? {
                          ...stage,
                          status: mockBusinessStageInReview
                            ? ("InReview" as const)
                            : ("NotStarted" as const),
                          canStart: !mockBusinessStageInReview,
                        }
                      : {
                          ...stage,
                          status: "NotStarted" as const,
                          canStart: false,
                        },
                ),
              }
            : query.data;

  const currentStage =
    pipeline.stages.find((stage) => stage.key === pipeline.currentStage) ??
    pipeline.stages.find((stage) => stage.canStart) ??
    pipeline.stages[0];
  const isStarting =
    startMutation.isPending && startMutation.variables === currentStage?.key;

  const navigateToStage = (stageKey?: AdminDueDiligenceStage["key"]) => {
    if (!stageKey) return;
    router.push(dueDiligenceStageRoute(applicationId, stageKey));
  };

  const startStage = (stageKey: AdminDueDiligenceStage["key"]) => {
    if (
      (mockBusinessStageAccess && stageKey === "BusinessFinancial") ||
      (mockManagementStageAccess && stageKey === "Management") ||
      (mockManagementStageApproved && stageKey === "InvestmentCommittee") ||
      (mockCommitteeStageApproved && stageKey === "RegulatoryClearance")
    ) {
      if (stageKey === "Management") {
        markMockManagementStageInReview(applicationId);
        setMockManagementStageInReview(true);
      }
      if (stageKey === "BusinessFinancial") {
        markMockBusinessStageInReview(applicationId);
        setMockBusinessStageInReview(true);
      }
      navigateToStage(stageKey);
      return;
    }
    startMutation.mutate(stageKey, {
      onSuccess: () => navigateToStage(stageKey),
    });
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 text-[#11110F]">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm text-[#858585] transition hover:text-[#064338]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Applications
      </button>
      <section className="rounded-xl border border-[#E0E7ED] bg-white px-5 py-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#B7B7B7] text-xl font-medium text-[#525252]">
              {pipeline.company.name
                .split(/\s+/)
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold text-[#252525]">
                  {pipeline.company.name}
                </h1>
                <Badge
                  variant="outline"
                  className="border-[#F3DFB3] bg-[#FFFDF5] text-[#E9AA31]"
                >
                  {pipeline.company.status}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-[#858585]">
                {pipeline.company.registrationNumber ?? "—"}{" "}
                <span className="mx-2">•</span>{" "}
                {pipeline.company.industry ?? "—"}{" "}
                <span className="mx-2">•</span> Submitted{" "}
                {formatDate(pipeline.company.submittedAtUtc)}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section
        className="overflow-hidden rounded-xl border border-[#DCE5F0] bg-white shadow-sm"
        aria-labelledby="due-diligence-pipeline-title"
      >
        <div className="flex items-center justify-between border-b border-[#E7E7E7] px-5 py-5">
          <h2
            id="due-diligence-pipeline-title"
            className="text-lg font-medium text-[#063C34]"
          >
            Due Diligence Pipeline
          </h2>
          <span className="text-sm text-[#36A72E]">
            {currentStage?.status === "Completed"
              ? "Complete"
              : `Stage ${Math.max(1, pipeline.stages.findIndex((stage) => stage.key === currentStage?.key) + 1)} of ${pipeline.stages.length}`}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E7E7E7] text-left text-xs text-[#525252]">
                <th className="px-5 py-4 font-medium">Stage</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Assigned Reviewer</th>
                <th className="px-5 py-4 font-medium">Review Date</th>
                <th className="px-5 py-4 font-medium">Decision</th>
                <th className="w-[15%] px-5 py-4 text-center font-medium">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {pipeline.stages.map((stage, index) => (
                <tr
                  key={stage.key}
                  className={`border-b border-[#E7E7E7] last:border-b-0 ${stage.key === currentStage?.key ? "bg-[#FCFDF9]" : ""}`}
                >
                  <td className="px-5 py-5">
                    <span className="font-medium text-[#252525]">
                      {index + 1}. {stage.name}
                    </span>
                  </td>
                  <td className="px-5 py-5">
                    <Badge
                      variant="outline"
                      className={`rounded-md px-2 py-1 text-xs font-normal ${statusClass(stage.status)}`}
                    >
                      {statusLabels[stage.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-5 text-[#525252]">
                    {stage.assignedReviewer ?? "—"}
                  </td>
                  <td className="px-5 py-5 text-[#525252]">
                    {stage.reviewDate ? formatDate(stage.reviewDate) : "—"}
                  </td>
                  <td className="px-5 py-5 text-[#525252]">
                    {stage.decision ?? "—"}
                  </td>
                  <td className="w-[15%] px-5 py-5 text-center align-middle">
                    <div className="flex w-full items-center justify-center">
                      <StageAction
                        stage={stage}
                        isPending={isStarting}
                        onStart={() => startStage(stage.key)}
                        onContinue={() => navigateToStage(currentStage?.key)}
                        onView={() => navigateToStage(stage.key)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {startMutation.isError && (
          <p
            className="border-t border-[#F1C6C6] bg-[#FFF9F9] px-5 py-3 text-sm text-[#D11313]"
            role="alert"
          >
            Unable to start this review stage. Please reload and try again.
          </p>
        )}
      </section>
    </main>
  );
}

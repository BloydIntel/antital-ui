import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminFundraiserApplicationsService as service,
  type DueDiligenceStageKey,
  type FundraiserAssignment,
  type FundraiserStatus,
  type IntakeStatus,
} from "@/services/adminFundraiserApplicationsService";

export function useAdminFundraiserApplications(
  params: {
    status: IntakeStatus;
    search: string;
    page: number;
    pageSize: number;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: ["admin-fundraiser-applications", params],
    queryFn: () => service.list(params),
    enabled,
  });
}

export function useAdminFundraisers(
  params: {
    status: FundraiserStatus;
    search: string;
    assignment: FundraiserAssignment;
    page: number;
    pageSize: number;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: ["admin-fundraisers", params],
    queryFn: () => service.listFundraisers(params),
    enabled,
  });
}

export function useAdminFundraiserApplication(id: string) {
  return useQuery({
    queryKey: ["admin-fundraiser-application", id],
    queryFn: () => service.get(id),
    enabled: Boolean(id),
  });
}

export function useAdminFundraiserDueDiligence(id: string) {
  return useQuery({
    queryKey: ["admin-fundraiser-due-diligence", id],
    queryFn: () => service.getDueDiligence(id),
    enabled: Boolean(id),
  });
}

export function useAdminFundraiserDueDiligenceMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (stageKey: DueDiligenceStageKey) =>
      service.startDueDiligenceStage(id, stageKey),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-fundraiser-due-diligence", id], data);
      void queryClient.invalidateQueries({ queryKey: ["admin-fundraisers"] });
    },
  });
}

export function useAdminFundraiserApplicationMutation(id: string) {
  const queryClient = useQueryClient();
  const refresh = (data: Awaited<ReturnType<typeof service.get>>) => {
    queryClient.setQueryData(["admin-fundraiser-application", id], data);
    void queryClient.invalidateQueries({
      queryKey: ["admin-fundraiser-applications"],
    });
    void queryClient.invalidateQueries({ queryKey: ["admin-fundraisers"] });
    return data;
  };
  return {
    reviewDocument: useMutation({
      mutationFn: ({
        documentKey,
        internalNotes,
      }: {
        documentKey: string;
        internalNotes: string;
      }) => service.reviewDocument(id, documentKey, internalNotes),
      onSuccess: refresh,
    }),
    requestReplacement: useMutation({
      mutationFn: ({
        documentKey,
        internalNotes,
      }: {
        documentKey: string;
        internalNotes: string;
      }) => service.requestReplacement(id, documentKey, internalNotes),
      onSuccess: refresh,
    }),
    rejectDocument: useMutation({
      mutationFn: ({
        documentKey,
        internalNotes,
      }: {
        documentKey: string;
        internalNotes: string;
      }) => service.rejectDocument(id, documentKey, internalNotes),
      onSuccess: refresh,
    }),
    addNote: useMutation({
      mutationFn: (content: string) => service.addNote(id, content),
      onSuccess: refresh,
    }),
    requestInformation: useMutation({
      mutationFn: (payload: {
        documentKey: string;
        request: string;
        instructions: string;
        internalNotes: string;
      }) => service.requestInformation(id, payload),
      onSuccess: refresh,
    }),
    decide: useMutation({
      mutationFn: ({
        decision,
        internalNotes,
        applicantMessage,
      }: {
        decision: "PreApproved" | "Rejected";
        internalNotes: string;
        applicantMessage?: string;
      }) => service.decide(id, decision, internalNotes, applicantMessage),
      onSuccess: refresh,
    }),
    reassess: useMutation({
      mutationFn: (reason: string) => service.reassess(id, reason),
      onSuccess: refresh,
    }),
    recordCommitteeOutcome: useMutation({
      mutationFn: (payload: {
        outcome: "approve" | "reject";
        note: string;
        applicantReason?: string;
        attachment?: File | null;
      }) => service.recordCommitteeOutcome(id, payload),
      onSuccess: (pipelineData) => {
        queryClient.setQueryData(
          ["admin-fundraiser-due-diligence", id],
          pipelineData,
        );
        void queryClient.invalidateQueries({
          queryKey: ["admin-fundraiser-application", id],
        });
        void queryClient.invalidateQueries({
          queryKey: ["admin-fundraiser-applications"],
        });
        void queryClient.invalidateQueries({ queryKey: ["admin-fundraisers"] });
      },
    }),
  };
}

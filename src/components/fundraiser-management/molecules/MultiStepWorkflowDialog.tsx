"use client";

import { useCallback, type ReactNode } from "react";

import { ModalShell } from "@/components/fundraiser-management/molecules/ModalShell";
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import {
  WorkflowStepper,
  type WorkflowStepItem,
} from "@/components/fundraiser-management/molecules/WorkflowStepper";
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss";

export interface MultiStepDialogSuccessConfig {
  title: string;
  titleId: string;
  description: ReactNode;
  closeLabel: string;
  actionLabel: string;
}

interface MultiStepWorkflowDialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  closeLabel?: string;
  maxWidthClassName?: string;
  steps?: WorkflowStepItem[];
  currentStep?: number;
  showStepper?: boolean;
  hasUnsavedChanges?: boolean;
  confirmDiscardMessage?: string;
  error?: string | null;
  success?: boolean;
  successConfig?: MultiStepDialogSuccessConfig;
  footer?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

export function MultiStepWorkflowDialog({
  open,
  title,
  subtitle,
  badge,
  closeLabel,
  maxWidthClassName = "max-w-[640px]",
  steps,
  currentStep,
  showStepper = true,
  hasUnsavedChanges = false,
  confirmDiscardMessage = "Discard your unsaved changes?",
  error,
  success = false,
  successConfig,
  footer,
  onClose,
  children,
}: MultiStepWorkflowDialogProps) {
  const handleDismiss = useCallback(() => {
    if (
      !success &&
      hasUnsavedChanges &&
      !window.confirm(confirmDiscardMessage)
    ) {
      return;
    }
    onClose();
  }, [confirmDiscardMessage, hasUnsavedChanges, onClose, success]);

  const { handleBackdropClick } = useDialogDismiss({
    open: open && success,
    onDismiss: onClose,
  });

  if (!open) return null;

  if (success && successConfig) {
    return (
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby={successConfig.titleId}
        onClick={handleBackdropClick}
      >
        <div className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <SuccessDialogContent
            title={successConfig.title}
            titleId={successConfig.titleId}
            description={successConfig.description}
            closeLabel={successConfig.closeLabel}
            actionLabel={successConfig.actionLabel}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  return (
    <ModalShell
      open={open}
      title={title}
      subtitle={subtitle}
      badge={badge}
      closeLabel={closeLabel ?? `Close ${title}`}
      maxWidthClassName={maxWidthClassName}
      onClose={handleDismiss}
      footer={footer}
    >
      <div className="space-y-6">
        {showStepper && steps && typeof currentStep === "number" && (
          <WorkflowStepper steps={steps} currentStep={currentStep} />
        )}

        {children}

        {error && (
          <p role="alert" className="text-xs text-[#D4001A]">
            {error}
          </p>
        )}
      </div>
    </ModalShell>
  );
}

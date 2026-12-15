"use client";

export interface WorkflowStepItem {
  step: number;
  label: string;
}

interface WorkflowStepperProps {
  steps: WorkflowStepItem[];
  currentStep: number;
  className?: string;
}

export function WorkflowStepper({
  steps,
  currentStep,
  className = "",
}: WorkflowStepperProps) {
  return (
    <div
      className={`mx-auto flex w-full max-w-[520px] items-start justify-between ${className}`}
    >
      {steps.map((item, idx) => {
        const isActive = currentStep === item.step;
        const isCompleted = currentStep > item.step;
        const isHighlighted = isActive || isCompleted;

        return (
          <div
            key={item.step}
            className={`flex items-center ${
              idx < steps.length - 1 ? "flex-1" : "shrink-0"
            }`}
          >
            <div className="flex flex-col items-center">
              <div className="flex h-9 items-center">
                <span
                  className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-[15px] font-normal ${
                    isHighlighted
                      ? "bg-[#365852] text-white"
                      : "border border-[#EAEAEA] bg-[#FCFCFC] text-[#858585]"
                  }`}
                >
                  {item.step}
                </span>
              </div>
              <span
                className={`mt-2.5 text-[15px] font-normal ${
                  isHighlighted ? "text-[#365852]" : "text-[#858585]"
                }`}
              >
                {item.label}
              </span>
            </div>

            {idx < steps.length - 1 && (
              <div
                className={`-mx-9 mb-[30px] h-[1px] flex-1 ${
                  isCompleted ? "bg-[#365852]" : "bg-[#EAEAEA]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

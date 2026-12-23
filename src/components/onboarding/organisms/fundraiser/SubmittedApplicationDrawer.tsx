"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/styles";
import { FundraiserReview, FundraiserReviewData } from "@/components/onboarding/organisms/fundraiser/FundraiserReview";


interface SubmittedApplicationDrawerProps {
    isOpen: boolean;
    applicationReference: string;
    reviewData?: FundraiserReviewData;
    onClose: () => void;
}

export function SubmittedApplicationDrawer({
    isOpen,
    applicationReference,
    reviewData,
    onClose,
}: SubmittedApplicationDrawerProps) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="submitted-application-drawer-title"
        >
            <aside
                className="relative w-full max-w-[540px] h-full bg-white shadow-2xl border-l border-[#EAEAEA] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Sticky Header */}
                <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#EAEAEA] bg-white shrink-0">
                    <div>
                        <h2
                            id="submitted-application-drawer-title"
                            className="text-[24px] text-[#1B1B1B]"
                            style={TYPOGRAPHY.heading}
                        >
                            Submitted Application
                        </h2>
                        <p className="text-[16px] text-[#505050] mt-0.5" style={TYPOGRAPHY.body}>
                            {applicationReference ? `${applicationReference} · read only` : "Read only"}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close submitted application drawer"
                        className="p-1.5 rounded-lg text-[#4B5563] hover:text-[#1B1B1B] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto px-6 pt-6 pb-20 scrollbar-hide">
                    <FundraiserReview readOnly data={reviewData} />
                </div>
            </aside>
        </div>
    );
}
"use client"

import type { ReactNode } from "react";
import { ChevronUp } from "lucide-react";
import { UploadSection } from "@/components/onboarding/molecules/UploadSection";
import { TYPOGRAPHY } from "@/constants/styles";
import { cn } from "@/lib/utils";

interface CollapsibleProps {
    title: ReactNode;
    onUpload: (file: File | null) => void;
    isError: boolean;
    isOpen: boolean;
    onToggle: () => void;
    value: File | null;
    uploadedUrl?: string | null;
    uploading?: boolean;
    documentsOnly?: boolean;
    allowSvg?: boolean;
    minSquarePixels?: number;
    allowVideo?: boolean;
    helperText?: string;
    infoText?: string;
    maxFileSizeMb?: number;
    topBanner?: ReactNode;
}

export function CollapsibleUpload({
    title,
    onUpload,
    isError,
    isOpen,
    onToggle,
    value,
    uploadedUrl,
    uploading = false,
    documentsOnly = false,
    allowSvg = false,
    minSquarePixels,
    allowVideo = false,
    helperText,
    infoText,
    maxFileSizeMb,
    topBanner,
}: CollapsibleProps) {
    return (
        <div className="space-y-1 pt-4 border-b border-gray-50">
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={onToggle}
                className="w-full flex justify-between items-center cursor-pointer group text-left rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#042E27]"
            >
                <h3 className="text-[16px] text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                    {title}
                </h3>
                <div className="border border-[#EAEAEA] rounded p-1 group-hover:bg-gray-50 transition-colors">
                    <ChevronUp
                        className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${!isOpen ? "rotate-180" : ""}`}
                    />
                </div>
            </button>

            <div
                className={cn(
                    "transition-all duration-300 ease-in-out",
                    isOpen
                        ? topBanner
                            ? "opacity-100 mt-4 mb-4"
                            : "max-h-[500px] overflow-hidden opacity-100 mt-4 mb-4"
                        : "max-h-0 overflow-hidden opacity-0 invisible"
                )}
            >
                {topBanner && <div className="mb-4">{topBanner}</div>}
                <UploadSection
                    value={value}
                    uploadedUrl={uploadedUrl}
                    uploading={uploading}
                    onUpload={onUpload}
                    isError={isError}
                    documentsOnly={documentsOnly}
                    allowSvg={allowSvg}
                    minSquarePixels={minSquarePixels}
                    allowVideo={allowVideo}
                    helperText={helperText}
                    infoText={infoText}
                    maxFileSizeMb={maxFileSizeMb}
                />
            </div>
        </div>
    );
}
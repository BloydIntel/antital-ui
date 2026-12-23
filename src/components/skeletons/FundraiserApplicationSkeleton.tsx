"use client";

import { cn } from "@/lib/utils";

function SkeletonBlock({ className }: { className?: string }) {
    return (
        <div
            className={cn("rounded-md bg-[#EFEFEF] animate-pulse", className)}
            aria-hidden="true"
        />
    );
}

function CardHeaderSkeleton({ titleWidth = "w-36" }: { titleWidth?: string }) {
    return (
        <div className="border-b border-[#EAEAEA] p-4">
            <SkeletonBlock className={cn("h-5", titleWidth)} />
        </div>
    );
}

function OverviewCardSkeleton() {
    return (
        <section className="bg-white rounded-lg border border-[#ECECEC]">
            <CardHeaderSkeleton titleWidth="w-40" />
            <div className="p-4 space-y-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4">
                        <SkeletonBlock className="h-4 w-28" />
                        <SkeletonBlock className="h-4 w-36" />
                    </div>
                ))}
                <div className="h-14 w-full rounded-lg bg-[#F5F5F5] animate-pulse mt-2" />
                <div className="h-12 w-full rounded-lg bg-[#F5F5F5] animate-pulse" />
            </div>
        </section>
    );
}

function KycCardSkeleton() {
    return (
        <section className="bg-white rounded-lg border border-[#ECECEC]">
            <CardHeaderSkeleton titleWidth="w-36" />
            <div className="p-4 space-y-4">
                {Array.from({ length: 2 }).map((_, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <SkeletonBlock className="h-4 w-40" />
                            <SkeletonBlock className="h-3 w-28" />
                        </div>
                        <SkeletonBlock className="h-6 w-24 rounded-md" />
                    </div>
                ))}
            </div>
        </section>
    );
}

function StatusGuideCardSkeleton() {
    return (
        <section className="bg-white rounded-lg border border-[#ECECEC]">
            <CardHeaderSkeleton titleWidth="w-28" />
            <div className="p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="rounded-lg border border-[#F3F4F6] p-2 flex items-center gap-3.5"
                    >
                        <SkeletonBlock className="h-6 w-[143px] shrink-0 rounded-md" />
                        <SkeletonBlock className="h-4 flex-1" />
                    </div>
                ))}
            </div>
        </section>
    );
}

function ApplicationSummaryCardSkeleton() {
    return (
        <section className="bg-white rounded-lg border border-[#ECECEC]">
            <CardHeaderSkeleton titleWidth="w-40" />
            <div className="p-4 space-y-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4">
                        <SkeletonBlock className="h-4 w-32" />
                        <SkeletonBlock className="h-4 w-28" />
                    </div>
                ))}
                <SkeletonBlock className="h-11 w-full rounded-lg mt-2" />
            </div>
        </section>
    );
}

function ApplicationHistoryCardSkeleton() {
    return (
        <section className="bg-white rounded-lg border border-[#ECECEC]">
            <CardHeaderSkeleton titleWidth="w-20" />
            <div className="p-4 space-y-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="flex items-start gap-3.5">
                        <div className="flex flex-col items-center pt-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#EAEAEA] shrink-0" />
                            {idx < 2 && <span className="w-[1px] h-7 bg-[#EAEAEA] my-1" />}
                        </div>
                        <div className="space-y-1.5 flex-1">
                            <SkeletonBlock className="h-4 w-44" />
                            <SkeletonBlock className="h-3 w-28" />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

export function FundraiserApplicationSkeleton() {
    return (
        <div className="space-y-6" role="status" aria-label="Loading application status">
            <div className="space-y-1.5">
                <SkeletonBlock className="h-7 w-48" />
                <SkeletonBlock className="h-4 w-64" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div className="lg:col-span-1 space-y-6">
                    <OverviewCardSkeleton />
                    <KycCardSkeleton />
                    <StatusGuideCardSkeleton />
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <ApplicationSummaryCardSkeleton />
                    <ApplicationHistoryCardSkeleton />
                </div>
            </div>
        </div>
    );
}
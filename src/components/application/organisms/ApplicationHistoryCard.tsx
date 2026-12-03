"use client";

import { TYPOGRAPHY } from "@/constants/styles";
import type { FundraiserApplicationHistoryItem } from "@/types/fundraiser-application";

interface ApplicationHistoryCardProps {
    items: FundraiserApplicationHistoryItem[];
}

export function ApplicationHistoryCard({ items }: ApplicationHistoryCardProps) {
    return (
        <section className="bg-white rounded-2xl border border-[#ECECEC] p-6 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                History
            </h2>

            {items.length === 0 ? (
                <p className="text-[13px] text-[#6B7280]" style={TYPOGRAPHY.body}>
                    No status updates recorded yet.
                </p>
            ) : (
                <ol className="relative space-y-4 pl-5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[1px] before:bg-[#E5E7EB]">
                    {items.map((item, idx) => (
                        <li key={item.id} className="relative">
                            <span
                                className={
                                    idx === 0
                                        ? "absolute -left-5 top-1.5 w-2.5 h-2.5 rounded-full bg-[#A7B832] ring-4 ring-[#F4F8EC]"
                                        : "absolute -left-5 top-1.5 w-2.5 h-2.5 rounded-full bg-[#D1D5DB]"
                                }
                            />
                            <p className="text-[13px] font-medium text-[#1B1B1B]" style={TYPOGRAPHY.body}>
                                {item.title}
                            </p>
                            {item.timestamp && (
                                <p className="text-[11px] text-[#9CA3AF] mt-0.5">{item.timestamp}</p>
                            )}
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
}
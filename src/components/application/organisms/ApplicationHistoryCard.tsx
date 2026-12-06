"use client";

import { TYPOGRAPHY } from "@/constants/styles";
import type { FundraiserApplicationHistoryItem } from "@/types/fundraiser-application";

interface ApplicationHistoryCardProps {
    items: FundraiserApplicationHistoryItem[];
}

export function ApplicationHistoryCard({ items }: ApplicationHistoryCardProps) {
    return (
        <section className="bg-white rounded-lg border border-[#ECECEC] space-y-4">
            <h2
                className="text-[16px] text-[#1B1B1B] border-b border-[#EAEAEA] p-4"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
            >
                History
            </h2>

            <div className="p-4">
                {items.length === 0 ? (
                    <p className="text-[13px] text-[#6B7280]" style={TYPOGRAPHY.body}>
                        No status updates recorded yet.
                    </p>
                ) : (
                    <ol className="space-y-1">
                        {items.map((item, idx) => {
                            const isLast = idx === items.length - 1;

                            return (
                                <li key={item.id} className="flex items-stretch gap-3.5">
                                    <div className="flex flex-col items-center pt-1">
                                        <span className="w-2.5 h-2.5 rounded-full bg-[#EAEAEA] shrink-0" />
                                        <span className="w-[1px] flex-1 bg-[#EAEAEA] my-1 min-h-[24px]" />
                                    </div>

                                    <div className={isLast ? "pb-1" : "pb-3.5"}>
                                        <p className="text-[14px] text-[#1B1B1B] leading-snug" style={TYPOGRAPHY.body}>
                                            {item.title}
                                        </p>
                                        {item.timestamp && (
                                            <p className="text-[12px] text-[#858585] mt-0.5">
                                                {item.timestamp}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                )}
            </div>
        </section>
    );
}
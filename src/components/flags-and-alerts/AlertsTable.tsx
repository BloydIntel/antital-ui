import { AlertItem } from "@/types/flags-and-alerts";
import { SeverityBadge } from "./SeverityBadge";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";

interface AlertsTableProps {
    alerts: AlertItem[];
    onInvestigate: (alert: AlertItem) => void;
    onLoadMore?: () => void;
}

export function AlertsTable({ alerts, onInvestigate, onLoadMore }: AlertsTableProps) {
    return (
        <div className="bg-white rounded-b-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto w-full scrollbar-hide">
                <table className="admin-table w-full min-w-[850px] text-left border-collapse">
                    <thead className="bg-[#FFFFFF] border-b border-gray-100">
                        <tr className="admin-table-header text-[#64748B]">
                            <th className="admin-table-header-cell">Flag ID & Time</th>
                            <th className="admin-table-header-cell">Type & Severity</th>
                            <th className="admin-table-header-cell">Entity Affected</th>
                            <th className="admin-table-header-cell">Description</th>
                            <th className="admin-table-header-cell text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                        {alerts.map((alert) => (
                            <tr key={alert.id} className="hover:bg-gray-50/50 transition-colors">
                                {/* Flag ID & Time */}
                                <td className="admin-table-cell whitespace-nowrap">
                                    <div className="text-[#2C2C2C]">{alert.flagId}</div>
                                    <div className="admin-table-meta text-[#A8A8A8]">{alert.timeAgo}</div>
                                </td>

                                {/* Type & Severity */}
                                <td className="admin-table-cell whitespace-nowrap">
                                    <div className="mb-1 text-[#1F1F1F]">{alert.type}</div>
                                    <SeverityBadge severity={alert.severity} />
                                </td>

                                {/* Entity Affected */}
                                <td className="admin-table-cell text-[#1F1F1F] whitespace-nowrap">
                                    {alert.entityAffected}
                                </td>

                                {/* Description */}
                                <td className="admin-table-cell text-[#858585] max-w-sm whitespace-nowrap">
                                    {alert.description}
                                </td>

                                {/* Action */}
                                <td className="admin-table-cell whitespace-nowrap">
                                    <div className="flex justify-end">
                                        <OnboardingButton
                                            variant="plain"
                                            size="table-action"
                                            type="button"
                                            label="Investigate"
                                            onClick={() => onInvestigate(alert)}
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Load More Footer */}
            {onLoadMore && (
                <div className="py-3 text-center border-t border-gray-100 bg-white">
                    <button
                        onClick={onLoadMore}
                        className="text-sm text-[#A7B832] hover:underline transition-all cursor-pointer"
                    >
                        Load More Alerts
                    </button>
                </div>
            )}
        </div>
    );
}

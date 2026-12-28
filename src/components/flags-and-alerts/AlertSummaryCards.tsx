import { AlertSummary } from "@/types/flags-and-alerts";

interface AlertSummaryCardsProps {
    summary: AlertSummary;
}

export function AlertSummaryCards({ summary }: AlertSummaryCardsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Critical Alerts */}
                <div className="min-h-[150px] rounded-lg border border-gray-100 bg-white p-4">
                <p className="admin-card-label text-gray-500 mb-2">Critical Alerts</p>
                <p className="admin-card-value text-[#DC2626]">
                    {summary.criticalAlerts}
                </p>
            </div>

            {/* Warnings */}
                <div className="min-h-[150px] rounded-lg border border-gray-100 bg-white p-4">
                <p className="admin-card-label text-gray-500 mb-2">Warnings</p>
                <p className="admin-card-value text-[#D97706]">
                    {summary.warnings}
                </p>
            </div>

            {/* Actioned Today */}
                <div className="min-h-[150px] rounded-lg border border-gray-100 bg-white p-4">
                <p className="admin-card-label text-gray-500 mb-2">Actioned Today</p>
                <p className="admin-card-value text-[#042E27]">
                    {summary.actionedToday}
                </p>
            </div>
        </div>
    );
}

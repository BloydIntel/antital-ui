import { AdminTabs } from "@/components/admin/molecules/AdminTabs";

interface AlertTabsProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}
const TABS = ["All Alerts", "AML/Fraud", "Regulatory", "Operational"];

export function AlertTabs({ activeTab, onTabChange }: AlertTabsProps) {
    return (
        <AdminTabs
            options={TABS.map((tab) => ({ value: tab, label: tab }))}
            value={activeTab}
            onChange={onTabChange}
            className="rounded-t-xl bg-white"
        />
    );
}

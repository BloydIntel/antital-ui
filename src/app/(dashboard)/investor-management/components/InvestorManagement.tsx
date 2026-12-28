"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { AdminHeaderActions } from "@/components/admin/molecules/AdminHeaderActions";
import { AdminHeaderFilter } from "@/components/admin/molecules/AdminHeaderFilter";
import { AdminTabs } from "@/components/admin/molecules/AdminTabs";
import { InvestorMetrics } from "@/components/investor-management/molecules/InvestorMetrics";
import { InvestorTable } from "@/components/investor-management/molecules/InvestorTable";
import { TablePagination } from "@/components/watchlist/molecules/TablePagination";
import { useAdminInvestors } from "@/hooks/use-admin-investors";
import type { Investor } from "@/types/investor";
import type { AdminInvestorItem } from "@/types/admin-investors-api";

const TABS = [
    "All Investors",
    "Pending KYC",
    "Suspended",
    "High Net Worth",
] as const;

const DATE_RANGE_OPTIONS = [
    "All Time",
    "Last 7 Days",
    "Last 30 Days",
    "Last Month",
    "Last 90 Days",
    "Year to Date",
] as const;

type DateRange = (typeof DATE_RANGE_OPTIONS)[number];
type SortBy = "name" | "wallet" | "joinedDate";

const money = (value: number) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 2,
    }).format(value);

const mapInvestor = (item: AdminInvestorItem): Investor => ({
    id: item.investorId,
    name: `${item.firstName} ${item.lastName}`,
    email: item.email,
    initials: `${item.firstName[0] ?? ""}${item.lastName[0] ?? ""}`,
    walletBalance: money(item.walletBalance),
    joinedDate: new Date(item.joinedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
    }),
    status:
        item.accountStatus === "Suspended"
            ? "Suspended"
            : item.kycStatus === "Pending"
                ? "Pending KYC"
                : item.kycStatus === "DocumentsRequested"
                    ? "Info Requested"
                    : item.kycStatus === "Rejected"
                        ? "Rejected"
                        : "Active",
    investorCategory: item.walletBalance >= 1_000_000 ? "hni" : "ordinary",
});

export default function InvestorManagementPage() {
    const router = useRouter();
    const [tab, setTab] = useState<(typeof TABS)[number]>("All Investors");
    const [dateRange, setDateRange] = useState<DateRange | "">("");
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState<SortBy>("joinedDate");
    const [descending, setDescending] = useState(true);
    const [page, setPage] = useState(1);
    const pageSize = 7;

    const params = useMemo(() => {
        const now = new Date();
        const from =
            dateRange === "Last 7 Days"
                ? new Date(now.getTime() - 7 * 86400000)
                : dateRange === "Last 30 Days"
                    ? new Date(now.getTime() - 30 * 86400000)
                    : dateRange === "Last 90 Days"
                        ? new Date(now.getTime() - 90 * 86400000)
                        : dateRange === "Year to Date"
                            ? new Date(now.getFullYear(), 0, 1)
                            : undefined;

        return {
            page,
            pageSize,
            sortBy,
            descending,
            ...(search.trim() ? { search: search.trim() } : {}),
            ...(from ? { from: from.toISOString() } : {}),
            ...(tab === "Pending KYC" ? { kycStatus: "Pending" } : {}),
            ...(tab === "Suspended" ? { status: "Suspended" } : {}),
            ...(tab === "High Net Worth" ? { highNetWorth: true } : {}),
        };
    }, [page, tab, dateRange, search, sortBy, descending]);

    const { data, isLoading, isError, refetch } = useAdminInvestors(params);
    const investors = (data?.items ?? []).map(mapInvestor);

    const metrics = data
        ? [
            {
                title: "Total Investors",
                value: data.summary.totalInvestors.toLocaleString(),
                changeValue: 0,
                subtext: "",
            },
            {
                title: "Pending KYC",
                value: data.summary.pendingKyc.toLocaleString(),
                subtext: "Requires manual review",
            },
            {
                title: "Suspended Accounts",
                value: data.summary.suspendedAccounts.toLocaleString(),
                subtext: "AML/Fraud locked",
            },
            {
                title: "Total Wallet Balance",
                value: money(data.summary.totalWalletBalance),
                subtext: "Access all accounts",
            },
        ]
        : [];

    const exportCsv = () => {
        const rows = [
            ["Investor ID", "Name", "Email", "Wallet Balance", "Joined Date", "Status"],
            ...investors.map((x) => [
                x.id,
                x.name,
                x.email,
                x.walletBalance,
                x.joinedDate,
                x.status,
            ]),
        ];
        const blob = new Blob(
            [
                "\uFEFF" +
                rows
                    .map((r) =>
                        r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
                    )
                    .join("\n"),
            ],
            { type: "text/csv;charset=utf-8;" }
        );
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `investors-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1
                        className="text-page-title text-[#040C17] mb-1"
                    >
                        Investor Management
                    </h1>
                    <p className="text-page-subtitle text-[#666666]">
                        Manage user profiles, review KYC, and monitor account health
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <AdminHeaderActions
                        filterValue={dateRange}
                        filterPlaceholder="Filter by Date"
                        filterOptions={DATE_RANGE_OPTIONS.map((value) => ({ value, label: value }))}
                        onFilterChange={(value) => {
                            setDateRange(value as DateRange);
                            setPage(1);
                        }}
                        onExport={exportCsv}
                    />
                </div>
            </div>

            {/* Metrics */}
            {metrics.length > 0 && (
                <InvestorMetrics
                    metrics={metrics}
                    dateRangeLabel={dateRange ? dateRange.toLowerCase() : "this period"}
                />
            )}

            {/* Table Container Card */}
            <div className="bg-white rounded-xl border border-[#EAEAEA] px-4">
                {/* Controls Bar: Search & Sort */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAEAEA] py-3">
                    <div className="flex items-center gap-2 border border-[#EAEAEA] rounded-lg px-3 h-10 w-full max-w-sm">
                        <Search className="w-4 h-4 text-[#858585]" />
                        <input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search investors"
                            className="w-full outline-none text-sm"
                            aria-label="Search investors"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <AdminHeaderFilter
                            value={sortBy}
                            placeholder="Sort investors"
                            options={[
                                { value: "joinedDate", label: "Joined date" },
                                { value: "name", label: "Name" },
                                { value: "wallet", label: "Wallet balance" },
                            ]}
                            onChange={(value) => {
                                setSortBy(value as SortBy);
                                setPage(1);
                            }}
                        />

                        <button
                            type="button"
                            className="h-[42px] min-w-[150px] rounded-lg border border-[#EAEAEA] bg-white px-3 text-[14px] transition-colors hover:!bg-[#B9C65B] hover:!text-[#11110F]"
                            onClick={() => {
                                setDescending((value) => !value);
                                setPage(1);
                            }}
                            aria-label="Toggle sort direction"
                        >
                            {descending ? "Newest first" : "Oldest first"}
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <AdminTabs
                    options={TABS.map((value) => ({ value, label: value }))}
                    value={tab}
                    onChange={(value) => {
                        setTab(value as (typeof TABS)[number]);
                        setPage(1);
                    }}
                    className="-mx-4"
                />

                {/* Table Content */}
                {isLoading ? (
                    <div className="p-10 text-center text-[#858585]">Loading investors…</div>
                ) : isError ? (
                    <div className="p-10 text-center text-[#858585]">
                        Unable to load investors.{" "}
                        <button className="underline text-[#7BA147]" onClick={() => refetch()}>
                            Retry
                        </button>
                    </div>
                ) : (
                    <InvestorTable
                        investors={investors}
                        onViewProfile={(x) =>
                            router.push(`/investor-profile/${x.id}?from=investor-management`)
                        }
                        onReviewDocument={(x) =>
                            router.push(
                                `/investor-management/kyc-document-review/${x.id}?from=investor-management`
                            )
                        }
                        onReviewCase={(x) =>
                            router.push(
                                `/investor-management/review-case/${x.id}?from=investor-management`
                            )
                        }
                    />
                )}

                {/* Pagination */}
                {data && (
                    <TablePagination
                        variant="detailed"
                        currentPage={page}
                        totalPages={data.totalPages}
                        totalRecords={data.totalCount}
                        pageSize={pageSize}
                        onPageChange={setPage}
                    />
                )}
            </div>
        </div>
    );
}

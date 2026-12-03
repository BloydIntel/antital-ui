"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  MoreVertical,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { useAdminFundraiserApplications } from "@/hooks/use-admin-fundraiser-applications";
import {
  formatDate,
  formatMoney,
  formatStatus,
  type IntakeStatus,
} from "@/services/adminFundraiserApplicationsService";

const PAGE_SIZE = 7;
const statusTabs: Array<{ label: string; value: IntakeStatus }> = [
  { label: "All", value: "All" },
  { label: "Pending Screening", value: "Pending Screening" },
  { label: "Information Requested", value: "Information Requested" },
  { label: "Pre-Approved", value: "Pre-approved" },
  { label: "Rejected", value: "Rejected" },
];

function statusClass(status: IntakeStatus) {
  if (status === "Pre-approved")
    return "border-[#BCE8B7] bg-[#F6FFF4] text-[#36A72E]";
  if (status === "Rejected")
    return "border-[#F1C6C6] bg-[#FFF9F9] text-[#D11313]";
  if (status === "Information Requested")
    return "border-[#DDCFF4] bg-[#FBF9FF] text-[#A790CE]";
  return "border-[#F3DFB3] bg-[#FFFDF5] text-[#E9AA31]";
}

function StatusBadge({ status }: { status: IntakeStatus }) {
  return (
    <Badge
      variant="outline"
      className={`rounded-md px-2 py-1 text-[11px] font-normal ${statusClass(status)}`}
    >
      {status}
    </Badge>
  );
}

export function FundraiserManagementPage() {
  const router = useRouter();
  const [status, setStatus] = useState<IntakeStatus>("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const query = useAdminFundraiserApplications({
    status,
    search: search.trim(),
    page,
    pageSize: PAGE_SIZE,
  });
  const data = query.data;

  useEffect(() => {
    setPage(1);
  }, [status, search]);

  const selectStatus = (nextStatus: IntakeStatus) => {
    setStatus(nextStatus);
    setFilterOpen(false);
    setMoreOpen(false);
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 text-[#11110F]">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[#1B1B1B]">
          Fundraiser Management
        </h1>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-[#5D5D5D]">
          Screen company onboarding applications. Pre-approval only lets a
          company prepare a fundraising application. It does not approve a
          fundraise or publish a campaign.
        </p>
      </div>
      <section
        className="overflow-hidden rounded-xl border border-[#DCE5F0] bg-white shadow-sm"
        aria-label="Fundraiser applications"
      >
        <div className="flex flex-col gap-4 border-b border-[#EBEEF2] px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-fit rounded-lg border border-[#E5E5E5] p-1">
            <button
              type="button"
              aria-pressed="true"
              className="rounded-md bg-[#A7B832] px-4 py-2 text-sm text-white"
            >
              Intake Review
            </button>
            <button
              type="button"
              aria-disabled="true"
              disabled
              className="cursor-not-allowed rounded-md px-4 py-2 text-sm text-[#B5B5B5]"
            >
              Fundraisers
            </button>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-[370px]">
              <Input
                aria-label="Search applications"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search"
                className="h-10 bg-white pr-10 text-sm"
              />
              <Search className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#252525]" />
            </div>
            <div className="relative">
              <button
                type="button"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((value) => !value)}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D0D0D0] px-4 text-sm hover:bg-[#FAFAFA]"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter
                <ChevronDown
                  className={`h-4 w-4 transition ${filterOpen ? "rotate-180" : ""}`}
                />
              </button>
              {filterOpen && (
                <div className="absolute right-0 top-12 z-20 w-56 rounded-lg border border-[#E3E3E3] bg-white p-2 shadow-lg">
                  <p className="px-2 py-1 text-xs text-[#858585]">
                    Quick filters
                  </p>
                  {statusTabs.map((option) => (
                    <button
                      type="button"
                      key={option.value}
                      onClick={() => selectStatus(option.value)}
                      className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-[#F5F7F1]"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="relative">
              <button
                type="button"
                aria-label="More fundraiser management actions"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((value) => !value)}
                className="rounded p-2 text-[#303030] hover:bg-[#F4F4F4]"
              >
                <MoreVertical className="h-5 w-5" />
              </button>
              {moreOpen && (
                <div
                  className="absolute right-0 top-12 z-20 w-52 rounded-lg border border-[#E3E3E3] bg-white p-2 shadow-lg"
                  role="menu"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setMoreOpen(false)}
                    className="block w-full rounded px-2 py-2 text-left text-sm text-[#A0A0A0]"
                  >
                    Export unavailable
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setStatus("All");
                      setSearch("");
                      setMoreOpen(false);
                    }}
                    className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-[#F5F7F1]"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[1060px]">
            <div className="flex gap-8 border-b border-[#EBEEF2] px-4 pt-1">
              {statusTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  aria-current={status === tab.value ? "page" : undefined}
                  onClick={() => selectStatus(tab.value)}
                  className={`relative whitespace-nowrap px-2 py-4 text-sm ${status === tab.value ? "font-medium text-[#064338]" : "text-[#858585] hover:text-[#064338]"}`}
                >
                  {tab.label}
                  {status === tab.value && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#A7B832]" />
                  )}
                </button>
              ))}
            </div>
            {query.isLoading ? (
              <div
                className="px-4 py-16 text-center text-sm text-[#858585]"
                role="status"
              >
                Loading applications…
              </div>
            ) : query.isError ? (
              <div
                className="px-4 py-16 text-center text-sm text-[#D11313]"
                role="alert"
              >
                Unable to load Intake Review applications.
              </div>
            ) : (
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E9E9E9] text-left text-xs text-[#272727]">
                    <th className="px-4 py-4 font-medium">Company Name</th>
                    <th className="px-4 py-4 font-medium">Business Sector</th>
                    <th className="px-4 py-4 font-medium">Funding Target</th>
                    <th className="px-4 py-4 font-medium">Investment Type</th>
                    <th className="px-4 py-4 text-center font-medium">
                      Submission Date
                    </th>
                    <th className="px-4 py-4 text-center font-medium">
                      Screening Status
                    </th>
                    <th className="px-4 py-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.items.map((application) => {
                    const applicationStatus = formatStatus(application.status);
                    return (
                      <tr
                        key={application.id}
                        className="border-b border-[#EAEAEA] last:border-b-0"
                      >
                        <td className="px-4 py-4">
                          <div className="flex min-w-[190px] items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEEEEE] text-sm font-medium text-[#252525]">
                              {application.companyName
                                .split(/\s+/)
                                .map((word) => word[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                            </span>
                            <div>
                              <p className="font-medium text-[#1B1B1B]">
                                {application.companyName}
                              </p>
                              <p className="mt-1 text-xs text-[#858585]">
                                {application.registrationNumber ||
                                  application.applicationReference}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          {application.businessSector || "—"}
                        </td>
                        <td className="px-4 py-4">
                          {formatMoney(application.fundingTarget)}
                        </td>
                        <td className="px-4 py-4">
                          {application.instrumentType || "—"}
                        </td>
                        <td className="px-4 py-4 text-center">
                          {formatDate(application.submittedAtUtc)}
                        </td>
                        <td className="px-4 py-4 text-center">
                          <StatusBadge status={applicationStatus} />
                        </td>
                        <td className="px-4 py-4 text-right">
                          <OnboardingButton
                            variant="plain"
                            label="View Application"
                            onClick={() =>
                              router.push(
                                `/fundraiser-management/applications/${application.id}`,
                              )
                            }
                            className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
                          />
                        </td>
                      </tr>
                    );
                  })}
                  {data?.items.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-12 text-center text-sm text-[#858585]"
                      >
                        No applications match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-[#EBEEF2] px-4 py-4 text-sm text-[#858585] sm:flex-row sm:items-center sm:justify-between">
          <span>
            {data
              ? data.totalCount === 0
                ? "Showing 0 of 0 records"
                : `Showing ${(data.page - 1) * data.pageSize + 1}-${Math.min(data.page * data.pageSize, data.totalCount)} of ${data.totalCount} records`
              : "Loading records…"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={!data || page === 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="rounded-lg border border-[#E6E6E6] px-4 py-2 text-[#064338] disabled:opacity-40"
            >
              Previous
            </button>
            {Array.from(
              { length: data?.totalPages ?? 0 },
              (_, index) => index + 1,
            ).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                aria-current={page === pageNumber ? "page" : undefined}
                onClick={() => setPage(pageNumber)}
                className={`rounded-lg border px-4 py-2 ${page === pageNumber ? "border-[#064338] bg-[#064338] text-white" : "border-[#E6E6E6] text-[#064338]"}`}
              >
                {pageNumber}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={!data || page >= data.totalPages}
              onClick={() =>
                setPage((value) =>
                  Math.min(data?.totalPages ?? value, value + 1),
                )
              }
              className="rounded-lg border border-[#E6E6E6] px-4 py-2 text-[#064338] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

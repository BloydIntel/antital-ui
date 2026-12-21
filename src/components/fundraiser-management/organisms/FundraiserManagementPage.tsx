"use client";

import { useState, useTransition } from "react";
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
import {
  useAdminFundraiserApplications,
  useAdminFundraisers,
} from "@/hooks/use-admin-fundraiser-applications";
import {
  formatDate,
  formatMoney,
  formatStatus,
  type FundraiserStatus,
  type IntakeStatus,
} from "@/services/adminFundraiserApplicationsService";
import type { FundraiserManagementView } from "@/data/fundraiserManagementMock";

const PAGE_SIZE = 7;
const intakeStatusTabs: Array<{ label: string; value: IntakeStatus }> = [
  { label: "All", value: "All" },
  { label: "Pending Screening", value: "Pending Screening" },
  { label: "Information Requested", value: "Information Requested" },
  { label: "Pre-Approved", value: "Pre-approved" },
  { label: "Rejected", value: "Rejected" },
];
const fundraiserStatusTabs: FundraiserStatus[] = [
  "All Applications",
  "Pending Review",
  "In-Review",
  "Information Requested",
  "Approved",
  "Rejected",
];
type FundraiserStatusTab = FundraiserStatus;

function intakeStatusClass(status: IntakeStatus) {
  if (status === "Pre-approved")
    return "border-[#BCE8B7] bg-[#F6FFF4] text-[#36A72E]";
  if (status === "Rejected")
    return "border-[#F1C6C6] bg-[#FFF9F9] text-[#D11313]";
  if (status === "Information Requested")
    return "border-[#DDCFF4] bg-[#FBF9FF] text-[#A790CE]";
  return "border-[#F3DFB3] bg-[#FFFDF5] text-[#E9AA31]";
}

function fundraiserStatusClass(
  status: Exclude<FundraiserStatus, "All Applications">,
) {
  if (status === "Approved")
    return "border-[#BCE8B7] bg-[#F6FFF4] text-[#36A72E]";
  if (status === "Rejected")
    return "border-[#F1C6C6] bg-[#FFF9F9] text-[#D11313]";
  if (status === "Information Requested")
    return "border-[#DDCFF4] bg-[#FBF9FF] text-[#A790CE]";
  if (status === "In-Review")
    return "border-[#CFE2F8] bg-[#F7FBFF] text-[#448DD5]";
  return "border-[#F3DFB3] bg-[#FFFDF5] text-[#E9AA31]";
}

export function FundraiserManagementPage() {
  const router = useRouter();
  const [view, setView] = useState<FundraiserManagementView>("intakeReview");
  const [intakeStatus, setIntakeStatus] = useState<IntakeStatus>("All");
  const [fundraiserStatus, setFundraiserStatus] =
    useState<FundraiserStatusTab>("All Applications");
  const [search, setSearch] = useState("");
  const [assignment, setAssignment] = useState<
    "all" | "assigned" | "unassigned"
  >("all");
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const isFundraisers = view === "fundraisers";
  const intakeQuery = useAdminFundraiserApplications(
    { status: intakeStatus, search: search.trim(), page, pageSize: PAGE_SIZE },
    !isFundraisers,
  );
  const fundraiserQuery = useAdminFundraisers(
    {
      status: fundraiserStatus,
      search: search.trim(),
      assignment,
      page,
      pageSize: PAGE_SIZE,
    },
    isFundraisers,
  );
  const resetPage = () => setPage(1);
  const selectView = (nextView: FundraiserManagementView) => {
    setView(nextView);
    setPage(1);
    setFilterOpen(false);
    setMoreOpen(false);
  };
  const resetFilters = () => {
    setSearch("");
    setAssignment("all");
    setIntakeStatus("All");
    setFundraiserStatus("All Applications");
    resetPage();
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
              aria-pressed={!isFundraisers}
              onClick={() => selectView("intakeReview")}
              className={`rounded-md px-4 py-2 text-sm ${!isFundraisers ? "bg-[#A7B832] text-white" : "text-[#858585] hover:bg-[#F5F7F1]"}`}
            >
              Intake Review
            </button>
            <button
              type="button"
              aria-pressed={isFundraisers}
              onClick={() => selectView("fundraisers")}
              className={`rounded-md px-4 py-2 text-sm ${isFundraisers ? "bg-[#A7B832] text-white" : "text-[#858585] hover:bg-[#F5F7F1]"}`}
            >
              Fundraisers
            </button>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-[370px]">
              <Input
                aria-label="Search applications"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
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
                <div
                  className="absolute right-0 top-12 z-20 w-56 rounded-lg border border-[#E3E3E3] bg-white p-2 shadow-lg"
                  role="menu"
                >
                  <p className="px-2 py-1 text-xs text-[#858585]">
                    {isFundraisers ? "Assignment" : "Quick filters"}
                  </p>
                  {isFundraisers
                    ? (
                        [
                          ["all", "All applications"],
                          ["assigned", "Assigned"],
                          ["unassigned", "Unassigned"],
                        ] as const
                      ).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          role="menuitemradio"
                          aria-checked={assignment === value}
                          onClick={() => {
                            setAssignment(value);
                            setFilterOpen(false);
                            resetPage();
                          }}
                          className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-[#F5F7F1]"
                        >
                          {label}
                        </button>
                      ))
                    : intakeStatusTabs.map((option) => (
                        <button
                          type="button"
                          key={option.value}
                          onClick={() => {
                            setIntakeStatus(option.value);
                            setFilterOpen(false);
                            resetPage();
                          }}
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
                    onClick={resetFilters}
                    className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-[#F5F7F1]"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        {isFundraisers ? (
          <FundraisersTable
            query={fundraiserQuery}
            page={page}
            setPage={setPage}
            status={fundraiserStatus}
            setStatus={(value) => {
              setFundraiserStatus(value);
              resetPage();
            }}
            router={router}
          />
        ) : (
          <IntakeReviewTable
            query={intakeQuery}
            status={intakeStatus}
            setStatus={(value) => {
              setIntakeStatus(value);
              resetPage();
            }}
            page={page}
            setPage={setPage}
            router={router}
          />
        )}
      </section>
    </main>
  );
}

function IntakeReviewTable({
  query,
  status,
  setStatus,
  page,
  setPage,
  router,
}: {
  query: ReturnType<typeof useAdminFundraiserApplications>;
  status: IntakeStatus;
  setStatus: (value: IntakeStatus) => void;
  page: number;
  setPage: (value: number) => void;
  router: ReturnType<typeof useRouter>;
}) {
  const [isNavigating, startNavigation] = useTransition();
  const data = query.data;
  const items = data?.items ?? [];
  return (
    <>
      <div className="overflow-x-auto">
        <div className="min-w-[1060px]">
          <div className="flex gap-8 border-b border-[#EBEEF2] px-4 pt-1">
            {intakeStatusTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-current={status === tab.value ? "page" : undefined}
                onClick={() => setStatus(tab.value)}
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
                  <th className="px-4 py-4 text-center font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((application) => {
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
                        <Badge
                          variant="outline"
                          className={`rounded-md px-2 py-1 text-[11px] font-normal ${intakeStatusClass(applicationStatus)}`}
                        >
                          {applicationStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <OnboardingButton
                          variant="plain"
                          label={isNavigating ? "Loading…" : "View Application"}
                          loading={isNavigating}
                          disabled={isNavigating}
                          onClick={() =>
                            startNavigation(() =>
                              router.push(
                                `/fundraiser-management/applications/${application.id}`,
                              ),
                            )
                          }
                          className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
                        />
                      </td>
                    </tr>
                  );
                })}
                {items.length === 0 && (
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
      <IntakePagination data={data} page={page} setPage={setPage} />
    </>
  );
}

function IntakePagination({
  data,
  page,
  setPage,
}: {
  data?: {
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  page: number;
  setPage: (value: number) => void;
}) {
  return (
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
          onClick={() => setPage(Math.max(1, page - 1))}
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
          onClick={() => setPage(Math.min(data?.totalPages ?? page, page + 1))}
          className="rounded-lg border border-[#E6E6E6] px-4 py-2 text-[#064338] disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function FundraisersTable({
  query,
  page,
  setPage,
  status,
  setStatus,
  router,
}: {
  query: ReturnType<typeof useAdminFundraisers>;
  page: number;
  setPage: (value: number) => void;
  status: FundraiserStatusTab;
  setStatus: (value: FundraiserStatusTab) => void;
  router: ReturnType<typeof useRouter>;
}) {
  const data = query.data;
  const items = data?.items ?? [];
  return (
    <>
      <div className="overflow-x-auto">
        <div className="min-w-[1060px]">
          <div className="flex gap-8 border-b border-[#EBEEF2] px-4 pt-1">
            {fundraiserStatusTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                aria-current={status === tab ? "page" : undefined}
                onClick={() => setStatus(tab)}
                className={`relative whitespace-nowrap px-2 py-4 text-sm ${status === tab ? "font-medium text-[#064338]" : "text-[#858585] hover:text-[#064338]"}`}
              >
                {tab}
                {status === tab && (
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
              Loading fundraisers…
            </div>
          ) : query.isError ? (
            <div
              className="px-4 py-16 text-center text-sm text-[#D11313]"
              role="alert"
            >
              Unable to load Fundraisers.
            </div>
          ) : (
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E9E9E9] text-left text-xs text-[#272727]">
                  <th className="px-4 py-4 font-medium">Company Name</th>
                  <th className="px-4 py-4 font-medium">Investment Type</th>
                  <th className="px-4 py-4 font-medium">Funding Target</th>
                  <th className="px-4 py-4 font-medium">Submission Date</th>
                  <th className="px-4 py-4 font-medium">Review Stage</th>
                  <th className="px-4 py-4 text-center font-medium">
                    Application Status
                  </th>
                  <th className="px-4 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((application) => (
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
                      {application.instrumentType || "—"}
                    </td>
                    <td className="px-4 py-4">
                      {formatMoney(application.fundingTarget)}
                    </td>
                    <td className="px-4 py-4">
                      {formatDate(application.submittedAtUtc)}
                    </td>
                    <td className="px-4 py-4">
                      <p>{application.reviewStage}</p>
                      <p className="mt-1 text-xs text-[#858585]">
                        {application.assignee}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Badge
                        variant="outline"
                        className={`rounded-md px-2 py-1 text-[11px] font-normal ${fundraiserStatusClass(application.status)}`}
                      >
                        {application.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/fundraiser-management/due-diligence/${application.id}`,
                          )
                        }
                        className="rounded-lg border border-[#064338] px-5 py-3 text-sm text-[#064338] transition hover:bg-[#064338] hover:text-white"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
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
      <AdminPagination data={data} page={page} setPage={setPage} />
    </>
  );
}

function AdminPagination({
  data,
  page,
  setPage,
}: {
  data?: {
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  page: number;
  setPage: (value: number) => void;
}) {
  return (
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
          onClick={() => setPage(Math.max(1, page - 1))}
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
          onClick={() => setPage(Math.min(data?.totalPages ?? page, page + 1))}
          className="rounded-lg border border-[#E6E6E6] px-4 py-2 text-[#064338] disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

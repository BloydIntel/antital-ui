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
import { AdminTabs } from "@/components/admin/molecules/AdminTabs";
import { TablePagination } from "@/components/watchlist/molecules/TablePagination";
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

type FundraiserManagementView = "intakeReview" | "fundraisers";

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
        <h1 className="text-page-title text-[#1B1B1B]">
          Fundraiser Management
        </h1>
        <p className="text-page-subtitle mt-2 max-w-4xl text-[#5D5D5D]">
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
          <AdminTabs
            options={[
              { value: "intakeReview", label: "Intake Review" },
              { value: "fundraisers", label: "Fundraisers" },
            ]}
            value={view}
            onChange={(value) => selectView(value as FundraiserManagementView)}
            className="w-fit border-0"
          />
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
          <AdminTabs
            options={intakeStatusTabs}
            value={status}
            onChange={(value) => setStatus(value as IntakeStatus)}
            className="px-4"
          />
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
            <table className="admin-table w-full border-collapse">
              <thead>
                <tr className="admin-table-header border-b border-[#E9E9E9] text-left text-[#272727]">
                  <th className="admin-table-header-cell">Company Name</th>
                  <th className="admin-table-header-cell">Business Sector</th>
                  <th className="admin-table-header-cell">Funding Target</th>
                  <th className="admin-table-header-cell">Investment Type</th>
                  <th className="admin-table-header-cell text-center">
                    Submission Date
                  </th>
                  <th className="admin-table-header-cell text-center">
                    Screening Status
                  </th>
                  <th className="admin-table-header-cell text-center">Action</th>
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
                      <td className="admin-table-cell">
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
                            <p className="admin-table-primary text-[#1B1B1B]">
                              {application.companyName}
                            </p>
                            <p className="mt-1 text-xs text-[#858585]">
                              {application.registrationNumber ||
                                application.applicationReference}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="admin-table-cell">
                        {application.businessSector || "—"}
                      </td>
                      <td className="admin-table-cell">
                        {formatMoney(application.fundingTarget)}
                      </td>
                      <td className="admin-table-cell">
                        {application.instrumentType || "—"}
                      </td>
                      <td className="admin-table-cell text-center">
                        {formatDate(application.submittedAtUtc)}
                      </td>
                      <td className="admin-table-cell text-center">
                        <Badge
                          variant="outline"
                          className={`rounded-md px-2 py-1 text-[11px] font-normal ${intakeStatusClass(applicationStatus)}`}
                        >
                          {applicationStatus}
                        </Badge>
                      </td>
                      <td className="admin-table-cell text-center">
                        <OnboardingButton
                          variant="plain"
                          size="table-action"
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
      {data && (
        <TablePagination
          variant="detailed"
          currentPage={page}
          totalPages={data.totalPages}
          totalRecords={data.totalCount}
          pageSize={data.pageSize ?? PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
    </>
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
          <AdminTabs
            options={fundraiserStatusTabs.map((tab) => ({ value: tab, label: tab }))}
            value={status}
            onChange={(value) => setStatus(value as FundraiserStatusTab)}
            className="px-4"
          />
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
            <table className="admin-table w-full border-collapse">
              <thead>
                <tr className="admin-table-header border-b border-[#E9E9E9] text-left text-[#272727]">
                  <th className="admin-table-header-cell">Company Name</th>
                  <th className="admin-table-header-cell">Investment Type</th>
                  <th className="admin-table-header-cell">Funding Target</th>
                  <th className="admin-table-header-cell">Submission Date</th>
                  <th className="admin-table-header-cell">Review Stage</th>
                  <th className="admin-table-header-cell text-center">
                    Application Status
                  </th>
                  <th className="admin-table-header-cell text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((application) => (
                  <tr
                    key={application.id}
                    className="border-b border-[#EAEAEA] last:border-b-0"
                  >
                    <td className="admin-table-cell">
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
                          <p className="admin-table-primary text-[#1B1B1B]">
                            {application.companyName}
                          </p>
                          <p className="mt-1 text-xs text-[#858585]">
                            {application.registrationNumber ||
                              application.applicationReference}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="admin-table-cell">
                      {application.instrumentType || "—"}
                    </td>
                    <td className="admin-table-cell">
                      {formatMoney(application.fundingTarget)}
                    </td>
                    <td className="admin-table-cell">
                      {formatDate(application.submittedAtUtc)}
                    </td>
                    <td className="admin-table-cell">
                      <p className="admin-table-primary">{application.reviewStage}</p>
                      <p className="admin-table-meta mt-1 text-[#858585]">
                        {application.assignee}
                      </p>
                    </td>
                    <td className="admin-table-cell text-center">
                      <Badge
                        variant="outline"
                        className={`rounded-md px-2 py-1 text-[11px] font-normal ${fundraiserStatusClass(application.status)}`}
                      >
                        {application.status}
                      </Badge>
                    </td>
                    <td className="admin-table-cell text-right">
                      <OnboardingButton
                        variant="plain"
                        size="table-action"
                        label="Review"
                        onClick={() =>
                          router.push(
                            `/fundraiser-management/due-diligence/${application.id}`,
                          )
                        }
                      />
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
      {data && (
        <div className="pl-4">
          <TablePagination
            variant="detailed"
            currentPage={page}
            totalPages={data.totalPages}
            totalRecords={data.totalCount}
            pageSize={data.pageSize ?? PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      )}
    </>
  );
}

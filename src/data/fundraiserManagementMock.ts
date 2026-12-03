export type FundraiserManagementView = "intakeReview" | "fundraisers";
export type FundraiserListStatus =
  | "Pending Review"
  | "In-Review"
  | "Information Requested"
  | "Approved"
  | "Rejected";

export interface FundraiserManagementMockRow {
  id: string;
  companyName: string;
  initials: string;
  registrationNumber: string;
  investmentType: string;
  fundingTarget: string;
  submissionDate: string;
  reviewStage: string;
  assignee: string;
  status: FundraiserListStatus;
  view: FundraiserManagementView;
}

const rows: FundraiserManagementMockRow[] = [
  ["1", "Techub Solutions", "TS", "RC-37638", "Equity", "₦450,000,000", "Jun 12, 2026", "Stage 1", "Unassigned", "Pending Review", "fundraisers"],
  ["2", "Solaris Grid", "SG", "RC-79493", "Equity", "₦120,000,000", "Aug 1, 2026", "Stage 2", "Assigned to Mayowa Rita", "Information Requested", "fundraisers"],
  ["3", "MedPlace Diagnostics", "MD", "RC-79494", "Equity", "₦300,000,000", "Apr 7, 2026", "Stage 2", "Assigned to Mayowa Rita", "Approved", "fundraisers"],
  ["4", "SwiftLogic", "SL", "RC-79495", "Convertible Note", "₦200,000,000", "Apr 6, 2026", "Stage 2", "Assigned to Mayowa Rita", "Approved", "fundraisers"],
  ["5", "Payflex9ja", "PF", "RC-79496", "Equity", "₦250,000,000", "Apr 5, 2026", "Stage 2", "Assigned to Mayowa Rita", "Approved", "fundraisers"],
  ["6", "Brightpath EdTech", "BE", "RC-76543", "Equity", "₦220,000,000", "Apr 5, 2026", "Stage 2", "Assigned to Mayowa Rita", "Rejected", "fundraisers"],
  ["7", "Lumina Diagnostics", "LD", "RC-79497", "Debt (Notes)", "₦115,000,000", "Apr 5, 2026", "Stage 2", "Assigned to Mayowa Rita", "In-Review", "fundraisers"],
  ["8", "Urban Nesting Realty", "UN", "RC-79498", "Equity", "₦150,000,000", "Apr 4, 2026", "Stage 2", "Assigned to Mayowa Rita", "In-Review", "fundraisers"],
  ["9", "Greenline Foods", "GF", "RC-79501", "Equity", "₦180,000,000", "Apr 3, 2026", "Stage 1", "Unassigned", "Pending Review", "fundraisers"],
  ["10", "Nexa Mobility", "NM", "RC-79502", "Convertible Note", "₦275,000,000", "Apr 2, 2026", "Stage 1", "Unassigned", "Pending Review", "fundraisers"],
  ["11", "Aster Health", "AH", "RC-79503", "Equity", "₦95,000,000", "Apr 1, 2026", "Stage 2", "Assigned to Mayowa Rita", "Information Requested", "fundraisers"],
  ["12", "HarborPay", "HP", "RC-79504", "Debt (Notes)", "₦340,000,000", "Mar 30, 2026", "Stage 2", "Assigned to Mayowa Rita", "Rejected", "fundraisers"],
  ["13", "Kora Learning", "KL", "RC-79505", "Equity", "₦80,000,000", "Mar 29, 2026", "Stage 1", "Unassigned", "Pending Review", "intakeReview"],
  ["14", "MediBridge", "MB", "RC-79506", "Equity", "₦210,000,000", "Mar 28, 2026", "Stage 2", "Assigned to Mayowa Rita", "In-Review", "intakeReview"],
].map(([id, companyName, initials, registrationNumber, investmentType, fundingTarget, submissionDate, reviewStage, assignee, status, view]) => ({
  id,
  companyName,
  initials,
  registrationNumber,
  investmentType,
  fundingTarget,
  submissionDate,
  reviewStage,
  assignee,
  status: status as FundraiserListStatus,
  view: view as FundraiserManagementView,
}));

export const fundraiserManagementMock = rows;

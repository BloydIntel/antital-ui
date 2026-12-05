import { expect, test, type Page } from "@playwright/test";

const applicationId = 101;

const initialPipeline = {
  applicationId,
  company: {
    name: "Techhub Solutions",
    registrationNumber: "RC-37638",
    industry: "Manufacturing",
    submittedAtUtc: "2026-10-30T00:00:00Z",
    status: "Pending Review",
  },
  currentStage: "LegalCompliance",
  stages: [
    { key: "LegalCompliance", name: "Legal & Compliance Review", status: "NotStarted", assignedReviewer: null, reviewDate: null, decision: null, canStart: true },
    { key: "BusinessFinancial", name: "Business & Financial Review", status: "Locked", assignedReviewer: null, reviewDate: null, decision: null, canStart: false },
    { key: "Management", name: "Management Review", status: "Locked", assignedReviewer: null, reviewDate: null, decision: null, canStart: false },
    { key: "InvestmentCommittee", name: "Investment Committee Approval", status: "Locked", assignedReviewer: null, reviewDate: null, decision: null, canStart: false },
    { key: "RegulatoryClearance", name: "Regulatory Clearance", status: "Locked", assignedReviewer: null, reviewDate: null, decision: null, canStart: false },
  ],
};

const startedPipeline = {
  ...initialPipeline,
  company: { ...initialPipeline.company, status: "Pending Review" },
  stages: initialPipeline.stages.map((stage) =>
    stage.key === "LegalCompliance"
      ? {
          ...stage,
          status: "InReview",
          assignedReviewer: "Daniel Okafor",
          reviewStartedAtUtc: "2026-12-04T12:00:00Z",
          reviewDate: "2026-12-04T12:00:00Z",
        }
      : stage,
  ),
};

function apiResponse<T>(value: T) {
  return {
    value,
    isSuccess: true,
    errors: [],
    validationErrors: {},
    successes: ["Success Action!"],
  };
}

async function mockAdminSession(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("access_token", "due-diligence-test-token");
    localStorage.setItem("refresh_token", "due-diligence-test-refresh-token");
    localStorage.setItem("remember_me", "true");
    localStorage.setItem(
      "user-auth-storage",
      JSON.stringify({ state: { userType: "admin", userId: "99" }, version: 0 }),
    );
  });

  await page.route("**/api/**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes("/api/users/me")) {
      await route.fulfill({
        json: apiResponse({ id: 99, email: "admin@example.test", userType: "Admin", isEmailVerified: true }),
      });
      return;
    }

    if (url.includes(`/api/admin/fundraisers/${applicationId}/due-diligence/stages/LegalCompliance/start`) && method === "POST") {
      await route.fulfill({ json: apiResponse(startedPipeline) });
      return;
    }

    if (url.includes(`/api/admin/fundraisers/${applicationId}/due-diligence`) && method === "GET") {
      await route.fulfill({ json: apiResponse(initialPipeline) });
      return;
    }

    if (url.includes("/api/admin/fundraisers") && method === "GET") {
      await route.fulfill({
        json: apiResponse({
          items: [{
            id: applicationId,
            applicationReference: "RC-37638",
            companyName: "Techhub Solutions",
            registrationNumber: "RC-37638",
            instrumentType: "Equity",
            fundingTarget: 120000000,
            submittedAtUtc: "2026-10-30T00:00:00Z",
            reviewStage: "Stage 1",
            assignee: "Unassigned",
            status: "Pending Review",
          }],
          page: 1,
          pageSize: 7,
          totalCount: 1,
          totalPages: 1,
        }),
      });
      return;
    }

    await route.fulfill({ json: apiResponse({}) });
  });
}

test.describe("fundraiser due-diligence pipeline", () => {
  test("renders the selected fundraiser and locked sequential stages", async ({ page }) => {
    await mockAdminSession(page);

    await page.goto("/fundraiser-management/due-diligence/101");
    await expect(page).toHaveURL(/\/fundraiser-management\/due-diligence\/101$/);
    await expect(page.getByRole("heading", { name: "Techhub Solutions" })).toBeVisible();
    for (const [stageNumber, stageName] of [
      [1, "Legal & Compliance Review"],
      [2, "Business & Financial Review"],
      [3, "Management Review"],
      [4, "Investment Committee Approval"],
      [5, "Regulatory Clearance"],
    ] as const) {
      await expect(page.getByText(`${stageNumber}. ${stageName}`, { exact: true })).toBeVisible();
    }

    for (const stageName of [
      "Business & Financial Review",
      "Management Review",
      "Investment Committee Approval",
      "Regulatory Clearance",
    ]) {
      const row = page.getByRole("row").filter({ hasText: stageName });
      await expect(row.getByText("Locked", { exact: true })).toHaveCount(2);
    }
  });

  test("starts the current stage and reflects the persisted In Review state", async ({ page }) => {
    await mockAdminSession(page);

    await page.goto("/fundraiser-management/due-diligence/101");
    await expect(page.getByRole("button", { name: "Review", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Review", exact: true }).click();

    await expect(page.getByText("In Review", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue", exact: true })).toBeDisabled();
    await expect(page.getByText("Daniel Okafor", { exact: true })).toBeVisible();
  });
});

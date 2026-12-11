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
    { key: "BusinessFinancial", name: "Business & Financial Review", status: "NotStarted", assignedReviewer: null, reviewDate: null, decision: null, canStart: false },
    { key: "Management", name: "Management Review", status: "NotStarted", assignedReviewer: null, reviewDate: null, decision: null, canStart: false },
    { key: "InvestmentCommittee", name: "Investment Committee Approval", status: "NotStarted", assignedReviewer: null, reviewDate: null, decision: null, canStart: false },
    { key: "RegulatoryClearance", name: "Regulatory Clearance", status: "NotStarted", assignedReviewer: null, reviewDate: null, decision: null, canStart: false },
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
  let stageStarted = false;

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
      stageStarted = true;
      await route.fulfill({ json: apiResponse(startedPipeline) });
      return;
    }

    if (url.includes(`/api/admin/fundraisers/${applicationId}/due-diligence`) && method === "GET") {
      await route.fulfill({ json: apiResponse(stageStarted ? startedPipeline : initialPipeline) });
      return;
    }

    if (url.includes(`/api/admin/fundraiser-applications/${applicationId}`) && method === "GET") {
      await route.fulfill({
        json: apiResponse({
          id: applicationId,
          applicationReference: "RC-37638",
          status: "PreApproved",
          submittedAtUtc: "2026-10-30T00:00:00Z",
          statusChangedAtUtc: "2026-10-30T00:00:00Z",
          canCreateFundraise: true,
          companyName: "Techhub Solutions",
          registrationNumber: "RC-37638",
          documents: [],
          representativeKycDocuments: [],
          reviewNotes: [],
          informationRequests: [],
          statusHistory: [],
          auditTrail: [],
        }),
      });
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
  test("renders every stage as not started and locks only later actions", async ({ page }) => {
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
      await expect(row.getByText("Not Started", { exact: true })).toHaveCount(1);
      await expect(row.getByText("Locked", { exact: true })).toHaveCount(1);
    }
  });

  test("starts the current stage and opens its detail page", async ({ page }) => {
    await mockAdminSession(page);

    await page.goto("/fundraiser-management/due-diligence/101");
    await expect(page.getByRole("button", { name: "Review", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Review", exact: true }).click();

    await expect(page).toHaveURL(/\/fundraiser-management\/due-diligence\/101\/legal$/);

    await page.getByRole("button", { name: "Back to Applications", exact: true }).click();
    await expect(page).toHaveURL(/\/fundraiser-management\/due-diligence\/101$/);
    await page.reload();
    await expect(page.getByText("In Review", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue", exact: true })).toBeVisible();
    await expect(page.getByText("Daniel Okafor", { exact: true })).toBeVisible();
  });

  test("activates Business & Financial Review after the mock legal approval", async ({ page }) => {
    await mockAdminSession(page);
    await page.addInitScript(() => {
      if (!localStorage.getItem("mock-due-diligence-transition:101")) {
        localStorage.setItem("mock-due-diligence-transition:101", "BusinessFinancial");
      }
    });

    await page.goto(`/fundraiser-management/due-diligence/${applicationId}`);
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Legal & Compliance Review" })
        .getByText("Approved", { exact: true })
        .first(),
    ).toBeVisible();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Legal & Compliance Review" })
        .getByRole("button", { name: "View", exact: true }),
    ).toBeVisible();
    const businessRow = page
      .getByRole("row")
      .filter({ hasText: "Business & Financial Review" });
    await expect(businessRow.getByText("Not Started", { exact: true })).toBeVisible();
    await expect(
      businessRow.getByRole("button", { name: "Review", exact: true }),
    ).toBeVisible();
    await businessRow.getByRole("button", { name: "Review", exact: true }).click();
    await expect(page).toHaveURL(
      /\/fundraiser-management\/due-diligence\/101\/business-financial$/,
    );
    await page.getByRole("link", { name: "Back to Applications", exact: true }).click();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Business & Financial Review" })
        .getByText("In Review", { exact: true }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Business & Financial Review" })
        .getByRole("button", { name: "Continue", exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Business & Financial Review" })
        .getByText("In Review", { exact: true }),
    ).toBeVisible();
  });

  test("shows Business & Financial completed and Management available after mock Stage 2 approval", async ({ page }) => {
    await mockAdminSession(page);
    await page.addInitScript(() => {
      localStorage.setItem(
        "mock-due-diligence-transition:101",
        "Management",
      );
    });

    await page.goto(`/fundraiser-management/due-diligence/${applicationId}`);

    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Business & Financial Review" })
        .getByText("Approved", { exact: true })
        .first(),
    ).toBeVisible();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Business & Financial Review" })
        .getByRole("button", { name: "View", exact: true }),
    ).toBeVisible();

    const managementRow = page
      .getByRole("row")
      .filter({ hasText: "Management Review" });
    await expect(managementRow.getByText("Not Started", { exact: true })).toBeVisible();
    await expect(
      managementRow.getByRole("button", { name: "Review", exact: true }),
    ).toBeVisible();
    await managementRow.getByRole("button", { name: "Review", exact: true }).click();
    await expect(page).toHaveURL(
      /\/fundraiser-management\/due-diligence\/101\/management$/,
    );
    await page.getByRole("button", { name: "Back to Applications", exact: true }).click();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Management Review" })
        .getByText("In Review", { exact: true }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Management Review" })
        .getByRole("button", { name: "Continue", exact: true }),
    ).toBeVisible();
  });
});

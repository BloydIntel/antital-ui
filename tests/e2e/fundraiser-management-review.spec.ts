import { expect, test } from "@playwright/test"

const route = "/fundraiser-management/due-diligence/101/management"
const applicationDetail = {
  id: 101,
  applicationReference: "RC-37638",
  status: "PendingScreening",
  submittedAtUtc: "2026-10-30T00:00:00Z",
  statusChangedAtUtc: "2026-10-30T00:00:00Z",
  canCreateFundraise: false,
  companyName: "Techhub Solutions",
  brandName: "Okra Threads",
  registrationNumber: "RC-37638",
  dateOfRegistration: "2021-01-01T00:00:00Z",
  businessSector: "Manufacturing",
  businessSize: "Micro",
  fundingTarget: 120000000,
  instrumentType: "Equity",
  investmentRound: "Pre-seed",
  businessDescription: "We build mobile-first software to connect frontline field teams with central operations in real time, streamlining workflows and boosting operational efficiency.",
  companyEmail: "hello@techhubsolution.example",
  companyPhone: "+234 806 412 3757",
  website: "www.techhubsolution.example",
  linkedInUrl: "linkedin.com/company/techhubsolution",
  xUrl: "@techhubsolution",
  instagramUrl: "@techhubsolution",
  registeredAddress: "21 Independence Avenue, Kano, Nigeria",
  businessAddress: "21 Independence Avenue, Kano, Nigeria",
  representativeName: "Funke Adeyemi",
  representativeJobTitle: "Founder",
  representativeEmail: "funke.adeyemi@savanna.example",
  representativePhone: "+234 815 555 1185",
  identityType: "National ID (NIN)",
  maskedIdentityNumber: "•••• •••• 5386",
  documents: [],
  representativeKycDocuments: [
    { key: "identityDocument", name: "Identification Document", contentType: "application/pdf", reviewStatus: "PendingReview", available: true, fileName: "funke-adeyemi_id.pdf", sizeBytes: 820000 },
    { key: "proofOfAddress", name: "Proof of Address", contentType: "application/pdf", reviewStatus: "PendingReview", available: true, fileName: "funke-adeyemi_utility_bill.pdf", sizeBytes: 410000 },
  ],
  reviewNotes: [],
  informationRequests: [],
  statusHistory: [],
  auditTrail: [{ id: 1, action: "Management Review started", actorUserId: 99, actorName: "Olise Pietro", actorRole: "Super Admin", occurredAtUtc: "2026-11-01T14:05:00Z" }],
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("access_token", "management-review-test-token")
    localStorage.setItem("refresh_token", "management-review-test-refresh-token")
    localStorage.setItem("remember_me", "true")
    localStorage.setItem("user-auth-storage", JSON.stringify({ state: { userType: "admin", userId: "99" }, version: 0 }))
  })
  await page.route("**/api/**", async (route) => {
    const url = route.request().url()
    if (url.includes("/api/admin/fundraiser-applications/101/documents/") && route.request().method() === "GET") {
      await route.fulfill({ json: { value: { key: "identityDocument", name: "Identification Document", url: "https://example.test/identification-document.pdf", contentType: "application/pdf" }, isSuccess: true, errors: [], validationErrors: {}, successes: [] } })
      return
    }
    if (url.includes("/api/admin/fundraiser-applications/101") && route.request().method() === "GET") {
      await route.fulfill({ json: { value: applicationDetail, isSuccess: true, errors: [], validationErrors: {}, successes: [] } })
      return
    }
    await route.fulfill({ json: { value: { id: 99, email: "admin@example.test", userType: "Admin", isEmailVerified: true }, isSuccess: true, errors: [], validationErrors: {}, successes: [] } })
  })
})

test("renders the Management Review reference sections", async ({ page }) => {
  await page.goto(route)
  await expect(page.getByRole("heading", { name: "Management Review" })).toBeVisible()
  await expect(page.getByText("Stage 3 of 5", { exact: true })).toBeVisible()
  await expect(page.getByText("Application Overview", { exact: true })).toBeVisible()
  await expect(page.getByText("Company’s Details", { exact: true })).toBeVisible()
  await expect(page.getByText("Account Representative KYC", { exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "Management Documents", exact: true })).toBeVisible()
  await expect(page.getByText("Directors and Founders", { exact: true })).toBeVisible()
  await expect(page.getByText("Investment Memo", { exact: true })).toBeVisible()
  await expect(page.getByText("Review Notes", { exact: true })).toBeVisible()
  await expect(page.getByText("Audit Trail", { exact: true })).toBeVisible()
})

test("supports Management document tabs and actions", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Supporting Documents", exact: true }).click()
  await expect(page.getByText("CAC Registration Certificate", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Management Documents", exact: true }).click()
  await page.getByRole("button", { name: "Actions for Directors and Founders" }).click()
  await expect(page.getByRole("button", { name: "Approve Document", exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "Add Internal note", exact: true })).toBeVisible()
})

test("approves every Management document and the stage", async ({ page }) => {
  await page.goto(route)
  for (const name of ["Directors and Founders", "Beneficial Ownership", "Management Experience", "Governance Structure", "Key Personnel", "Interests and Conflicts", "Business Model", "Operational Information"]) {
    await page.getByRole("button", { name: `Actions for ${name}` }).click()
    await page.getByRole("button", { name: "Approve Document", exact: true }).click()
    const dialog = page.getByRole("dialog")
    await dialog.getByLabel("Internal Notes (Visible to reviewers only)").fill(`Approved ${name}.`)
    await dialog.getByRole("button", { name: "Next", exact: true }).click()
    await dialog.getByRole("button", { name: "Confirm Approval", exact: true }).click()
    await expect(dialog.getByText("Document approved successfully", { exact: true })).toBeVisible()
    await dialog.getByRole("button", { name: "Back to Applicant page", exact: true }).click()
  }
  await page.getByRole("button", { name: "Start", exact: true }).click()
  const memoDialog = page.getByRole("dialog")
  await memoDialog.locator("#memo-type").selectOption("Template")
  await memoDialog.locator("#memo-review-summary").fill("Management review completed.")
  await memoDialog.locator("#memo-key-findings").fill("Management structure and governance reviewed.")
  await memoDialog.locator("#memo-identified-risks").fill("No material management risks identified.")
  await memoDialog.locator("#memo-supporting-evidence").fill("Management documents reviewed.")
  await memoDialog.locator("#memo-reviewer").selectOption("Sarah Jenkins")
  await memoDialog.locator("#memo-rationale").fill("The management review is complete.")
  await memoDialog.getByRole("button", { name: "Submit Memo", exact: true }).click()
  await page.getByRole("button", { name: "Approve", exact: true }).click()
  const approvalDialog = page.getByRole("dialog")
  await approvalDialog.getByRole("button", { name: "Yes, I’m sure", exact: true }).click()
  await approvalDialog.getByLabel("Review Note").fill("Management review completed.")
  await approvalDialog.getByRole("button", { name: "Continue", exact: true }).click()
  await approvalDialog.getByRole("button", { name: "Confirm", exact: true }).click()
  await expect(approvalDialog.getByText("Review Approved successfully", { exact: true })).toBeVisible()
})

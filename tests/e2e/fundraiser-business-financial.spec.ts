import { expect, test } from "@playwright/test"

const route = "/fundraiser-management/due-diligence/101/business-financial"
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
  auditTrail: [{ id: 1, action: "Business & Financial Review started", actorUserId: 99, actorName: "Sarah Jenkins", actorRole: "Super Admin", occurredAtUtc: "2026-11-01T14:05:00Z" }],
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("access_token", "business-financial-test-token")
    localStorage.setItem("refresh_token", "business-financial-test-refresh-token")
    localStorage.setItem("remember_me", "true")
    localStorage.setItem("user-auth-storage", JSON.stringify({ state: { userType: "admin", userId: "99" }, version: 0 }))
  })
  await page.route("**/api/**", async (route) => {
    if (route.request().url().includes("/api/admin/fundraiser-applications/101/documents/") && route.request().method() === "GET") {
      await route.fulfill({ json: { value: { key: "identityDocument", name: "Identification Document", url: "https://example.test/identification-document.pdf", contentType: "application/pdf" }, isSuccess: true, errors: [], validationErrors: {}, successes: [] } })
      return
    }
    if (route.request().url().includes("/api/admin/fundraiser-applications/101") && route.request().method() === "GET") {
      await route.fulfill({ json: { value: applicationDetail, isSuccess: true, errors: [], validationErrors: {}, successes: [] } })
      return
    }
    await route.fulfill({ json: { value: { id: 99, email: "admin@example.test", userType: "Admin", isEmailVerified: true }, isSuccess: true, errors: [], validationErrors: {}, successes: [] } })
  })
})

test("renders the Business & Financial Review reference sections", async ({ page }) => {
  await page.goto(route)
  await expect(page.getByRole("heading", { name: "Business & Financial Review" })).toBeVisible()
  await expect(page.getByText("Stage 2 of 5", { exact: true })).toBeVisible()
  await expect(page.getByText("Application Overview", { exact: true })).toBeVisible()
  await expect(page.getByText("Company’s Details", { exact: true })).toBeVisible()
  await expect(page.getByText("Account Representative KYC", { exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "Financial Documents", exact: true })).toBeVisible()
  await expect(page.getByText("Historical Financial Statements", { exact: true })).toBeVisible()
  await expect(page.getByText("Investment Memo", { exact: true })).toBeVisible()
  await expect(page.getByText("Review Notes", { exact: true })).toBeVisible()
  await expect(page.getByText("Audit Trail", { exact: true })).toBeVisible()
  await page.screenshot({ path: "/tmp/business-financial-review-pass-1.png", fullPage: true })
})

test("supports document tabs and the action menu", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Supporting Documents", exact: true }).click()
  await expect(page.getByText("CAC Registration Certificate", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Financial Documents", exact: true }).click()
  await page.getByRole("button", { name: "Actions for Historical Financial Statements" }).click()
  await expect(page.getByRole("button", { name: "Approve Document", exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "Download", exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "Request Replacement", exact: true })).toBeVisible()
})

test("renders the shared empty Requests state", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Requests", exact: true }).click()

  await expect(page.getByText("0 Requests", { exact: true })).toBeVisible()
  await expect(page.getByText("Document Request (0)", { exact: true })).toBeVisible()
  await expect(page.getByText("No documents have been requested yet. Request documents from the issuer", { exact: true })).toBeVisible()
  await expect(page.getByText("Change Requests (0)", { exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "Request More Documents", exact: true })).toBeVisible()
})

test("keeps the document action menu anchored while the page scrolls", async ({ page }) => {
  await page.goto(route)
  const trigger = page.getByRole("button", { name: "Actions for Historical Financial Statements" })
  await trigger.click()
  const menu = page.locator("[data-document-menu]")
  await expect(menu).toBeVisible()

  await page.evaluate(() => window.scrollBy(0, 500))

  await expect.poll(async () => {
    const triggerBox = await trigger.boundingBox()
    const menuBox = await menu.boundingBox()
    if (!triggerBox || !menuBox) return null
    return Math.round(menuBox.y - (triggerBox.y + triggerBox.height))
  }).toBe(8)
})

test("closes the document action menu when clicking outside it", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Actions for Historical Financial Statements" }).click()
  const menu = page.locator("[data-document-menu]")
  await expect(menu).toBeVisible()

  await page.getByRole("heading", { name: "Business & Financial Review" }).click()
  await expect(menu).toBeHidden()
})

test("opens the mocked financial document in the shared viewer", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Actions for Historical Financial Statements" }).click()
  await page.getByRole("button", { name: "Preview", exact: true }).click()

  const dialog = page.getByRole("dialog")
  await expect(dialog.getByText("Historical Financial Statements", { exact: true })).toBeVisible()
  await expect(dialog.getByText("PDF Preview", { exact: true })).toBeVisible()
  await expect(dialog.getByText("Preview unavailable for Historical Financial Statements.", { exact: true })).toHaveCount(0)
})

test("approving the mocked financial document updates its row", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Actions for Historical Financial Statements" }).click()
  await page.getByRole("button", { name: "Approve Document", exact: true }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByLabel("Internal Notes (Visible to reviewers only)").fill("Financial statements reviewed and approved.")
  await dialog.getByRole("button", { name: "Next", exact: true }).click()
  await dialog.getByRole("button", { name: "Confirm Approval", exact: true }).click()

  await expect(dialog.getByText("Document approved successfully", { exact: true })).toBeVisible()
  await expect(page.getByText("Historical Financial Statements approved.", { exact: true })).toBeVisible()
  const row = page.getByRole("button", { name: "Actions for Historical Financial Statements" }).locator("..")
  await expect(row.getByText("Approved", { exact: true })).toBeVisible()
})

test("rejecting the mocked financial document updates its row", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Actions for Historical Financial Statements" }).click()
  await page.getByRole("button", { name: "Reject Document", exact: true }).click()

  const dialog = page.getByRole("dialog")
  await expect(dialog.getByText("What’s your reason?*", { exact: true })).toBeVisible()
  await dialog.getByLabel("What’s your reason?*").fill("The submitted statements are incomplete.")
  await dialog.getByRole("button", { name: "Next", exact: true }).click()
  await dialog.getByRole("button", { name: "Confirm Rejection", exact: true }).click()

  await expect(dialog.getByText("Document rejected successfully", { exact: true })).toBeVisible()
  await expect(page.getByText("Historical Financial Statements rejected.", { exact: true })).toBeVisible()
  const row = page.getByRole("button", { name: "Actions for Historical Financial Statements" }).locator("..")
  await expect(row.getByText("Rejected", { exact: true })).toBeVisible()
})

test("approving a document updates its mock status", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Actions for Historical Financial Statements" }).click()
  const approveMenuItem = page.getByRole("button", { name: "Approve Document", exact: true })
  const approveBox = await approveMenuItem.boundingBox()
  if (!approveBox) throw new Error("Approve menu item was not measurable")
  await page.mouse.click(approveBox.x + approveBox.width / 2, approveBox.y + approveBox.height / 2)
  await page.getByLabel("Internal Notes (Visible to reviewers only)").fill("Reviewed for Business & Financial Review")
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await page.getByRole("button", { name: "Confirm Approval", exact: true }).click()
  await expect(page.getByText("Historical Financial Statements approved.", { exact: true })).toBeVisible()
  await expect(page.getByText("Approved", { exact: true }).first()).toBeVisible()
})

test("keeps the audit trail bounded and opens the memo flow", async ({ page }) => {
  await page.goto(route)
  const audit = page.getByText("Audit Trail", { exact: true }).locator("..")
  await expect(audit).toBeVisible()
  await page.getByRole("button", { name: "Start", exact: true }).click()
  await expect(page.locator("#investment-memo-title")).toBeVisible()
})

test("enables and completes the Business & Financial stage approval flow", async ({ page }) => {
  await page.goto(route)

  const stageHeader = page.locator("section").first()
  await expect(stageHeader.getByRole("button", { name: "Approve", exact: true })).toBeDisabled()

  const documentNames = [
    "Historical Financial Statements",
    "Management Accounts",
    "Financial Projections",
    "Financial Models",
    "Debt Schedules",
    "Capitalisation and Indebtedness",
    "Proposed Use of Funds",
  ]
  for (const name of documentNames) {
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
  await memoDialog.locator("#memo-type").selectOption({ label: "Template" })
  await memoDialog.locator("#memo-review-summary").fill("Financial review completed.")
  await memoDialog.locator("#memo-key-findings").fill("Revenue and costs are supported.")
  await memoDialog.locator("#memo-identified-risks").fill("No material risks identified.")
  await memoDialog.locator("#memo-supporting-evidence").fill("Supporting financial documents reviewed.")
  await memoDialog.locator("#memo-reviewer").selectOption("Sarah Jenkins")
  await memoDialog.locator("#memo-rationale").fill("The financial review is complete.")
  await memoDialog.getByRole("button", { name: "Submit Memo", exact: true }).click()

  await expect(stageHeader.getByRole("button", { name: "Approve", exact: true })).toBeEnabled()
  await stageHeader.getByRole("button", { name: "Approve", exact: true }).click()
  const approvalDialog = page.getByRole("dialog")
  await expect(approvalDialog.getByRole("heading", { name: "Approve Business & Financial Review", exact: true })).toBeVisible()
  await approvalDialog.getByRole("button", { name: "Yes, I’m sure", exact: true }).click()
  await approvalDialog.getByLabel("Review Note").fill("Business and financial review completed.")
  await approvalDialog.getByRole("button", { name: "Continue", exact: true }).click()
  await approvalDialog.getByRole("button", { name: "Confirm", exact: true }).click()
  await expect(approvalDialog.getByText("Review Approved successfully", { exact: true })).toBeVisible()
  await approvalDialog.getByRole("button", { name: "Back to Applicant page", exact: true }).click()
  await expect(stageHeader.getByText("Approved", { exact: true })).toBeVisible()
  await expect(stageHeader.getByRole("button", { name: "Continue to Stage 3", exact: true })).toBeVisible()
})

test("opens the shared KYC document viewer", async ({ page }) => {
  await page.goto(route)
  const kyc = page.locator("section").filter({ hasText: "Account Representative KYC" }).first()
  await kyc.getByRole("button", { name: "View" }).first().click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(page.getByRole("dialog").getByText("Identification Document", { exact: true })).toBeVisible()
  await expect(page.getByText("Preview unavailable for Identification Document.", { exact: true })).toHaveCount(0)
})

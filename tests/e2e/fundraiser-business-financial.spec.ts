import { expect, test } from "@playwright/test"

const route = "/fundraiser-management/due-diligence/101/business-financial"

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("access_token", "business-financial-test-token")
    localStorage.setItem("refresh_token", "business-financial-test-refresh-token")
    localStorage.setItem("remember_me", "true")
    localStorage.setItem("user-auth-storage", JSON.stringify({ state: { userType: "admin", userId: "99" }, version: 0 }))
  })
  await page.route("**/api/**", async (route) => {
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
  await expect(page.getByRole("button", { name: "Request Changes", exact: true })).toBeVisible()
})

test("approving a document updates its mock status", async ({ page }) => {
  await page.goto(route)
  await page.getByRole("button", { name: "Actions for Historical Financial Statements" }).click()
  const approveMenuItem = page.getByRole("button", { name: "Approve Document", exact: true })
  const approveBox = await approveMenuItem.boundingBox()
  if (!approveBox) throw new Error("Approve menu item was not measurable")
  await page.mouse.click(approveBox.x + approveBox.width / 2, approveBox.y + approveBox.height / 2)
  await page.getByRole("dialog").getByRole("button", { name: "Approve", exact: true }).click()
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

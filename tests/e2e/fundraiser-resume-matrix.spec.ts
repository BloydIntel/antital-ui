import { expect, test, type Page } from "@playwright/test";

const authResponse = {
  value: {
    token: "test-access-token",
    refreshToken: "test-refresh-token",
    userId: 66,
    email: "fundraiser@example.com",
    userType: "FundRaiser",
    role: "User",
    isEmailVerified: true,
    requiresOtp: false,
    otpChallengeId: null,
  },
  isSuccess: true,
  errors: [],
  validationErrors: {},
  successes: ["Success Action!"],
};

function buildOnboardingResponse(
  currentStep: "InvestorCategory" | "InvestmentProfile" | "Kyc" | "Review" | "Submitted",
  status: "Draft" | "Submitted" = "Draft",
) {
  return {
    value: {
      currentStep,
      status,
      submittedAt: status === "Submitted" ? "2026-12-03T12:00:00Z" : null,
      applicationReference: status === "Submitted" ? "ANT-FR-TEST123" : null,
      personalInfo: null,
      locationInfo: null,
      investorProfile: null,
      kyc: null,
      corporateProfile: null,
      fundRaiserProfile: {
        company: {
          companyLegalName: "Lagos Fresh Produce Ltd",
          tradingBrandName: "Lagos Fresh",
        },
        representative: null,
        businessDocuments: null,
      },
    },
    isSuccess: true,
    errors: [],
    validationErrors: {},
    successes: ["Success Action!"],
  };
}

async function loginAsFundraiser(page: Page, onboarding: ReturnType<typeof buildOnboardingResponse>) {
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({ json: authResponse });
  });

  await page.route("**/api/auth/refresh", async (route) => {
    await route.fulfill({ json: authResponse });
  });

  await page.route("**/api/onboarding", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: onboarding });
      return;
    }

    await route.continue();
  });

  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("fundraiser@example.com");
  await page.getByRole("textbox", { name: "Password" }).fill("Password1!");
  await page.getByRole("button", { name: "Login" }).click();
}

test.describe("fundraiser onboarding resume matrix", () => {
  test("legacy company checkpoint resumes at business profile", async ({ page }) => {
    await loginAsFundraiser(page, buildOnboardingResponse("InvestorCategory"));

    await expect(page).toHaveURL(/\/onboarding\/fundraiser\/business-profile$/);
  });

  test("business profile checkpoint resumes at business profile", async ({ page }) => {
    await loginAsFundraiser(page, buildOnboardingResponse("InvestmentProfile"));

    await expect(page).toHaveURL(/\/onboarding\/fundraiser\/business-profile$/);
  });

  test("KYC checkpoint resumes at representative KYC", async ({ page }) => {
    await loginAsFundraiser(page, buildOnboardingResponse("Kyc"));

    await expect(page).toHaveURL(/\/onboarding\/fundraiser\/representative-kyc$/);
  });

  test("review checkpoint resumes at application review", async ({ page }) => {
    await loginAsFundraiser(page, buildOnboardingResponse("Review"));

    await expect(page).toHaveURL(/\/onboarding\/fundraiser\/review$/);
  });

  test("submitted fundraiser goes to the dashboard", async ({ page }) => {
    await loginAsFundraiser(page, buildOnboardingResponse("Submitted", "Submitted"));

    await expect(page).toHaveURL(/\/dashboard$/);
  });
});

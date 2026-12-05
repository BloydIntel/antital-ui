import { expect, test } from "@playwright/test";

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

const onboardingResponse = {
  value: {
    currentStep: "InvestmentProfile",
    status: "Draft",
    submittedAt: null,
    applicationReference: null,
    personalInfo: {
      fullName: "Lagos Fresh Produce Ltd",
      email: "fundraiser@example.com",
      preferredName: "Lagos Fresh",
      phoneNumber: "",
      dateOfBirth: "0001-01-01T00:00:00Z",
    },
    locationInfo: {
      nationality: "",
      countryOfResidence: "",
      stateOfResidence: "",
      residentialAddress: "",
    },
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

test("fundraiser resumes at business profile after login", async ({ page }) => {
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({ json: authResponse });
  });

  await page.route("**/api/auth/refresh", async (route) => {
    await route.fulfill({ json: authResponse });
  });

  await page.route("**/api/onboarding", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: onboardingResponse });
      return;
    }

    await route.continue();
  });

  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("fundraiser@example.com");
  await page.getByRole("textbox", { name: "Password" }).fill("Password1!");
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/\/onboarding\/fundraiser\/business-profile$/);
  await expect(
    page.getByRole("heading", { name: "Business Profile & Pitch Deck" })
  ).toBeVisible();
});

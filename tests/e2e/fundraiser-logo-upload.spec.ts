import { expect, test } from "@playwright/test";

const authResponse = {
  value: {
    token: "logo-test-access-token",
    refreshToken: "logo-test-refresh-token",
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

test("fundraiser logo upload shows an image preview and the new size guidance", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("access_token", "logo-test-access-token");
    localStorage.setItem("refresh_token", "logo-test-refresh-token");
    localStorage.setItem("remember_me", "true");
  });

  await page.route("**/api/auth/refresh", async (route) => {
    await route.fulfill({ json: authResponse });
  });

  await page.route("**/api/onboarding", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({
        json: {
          value: {
            currentStep: "InvestmentProfile",
            status: "Draft",
            personalInfo: null,
            locationInfo: null,
            investorProfile: null,
            kyc: null,
            corporateProfile: null,
            fundRaiserProfile: {
              company: { companyLegalName: "Test Company", tradingBrandName: "Test" },
              representative: null,
              businessDocuments: null,
            },
          },
          isSuccess: true,
          errors: [],
          validationErrors: {},
          successes: ["Success Action!"],
        },
      });
      return;
    }
    await route.continue();
  });

  await page.route("**/api/files/upload", async (route) => {
    await route.fulfill({
      json: {
        value: {
          url: "https://cdn.example.test/company-logo.png",
          publicId: "company-logo",
          bytes: 1024,
          contentType: "image/png",
          originalFileName: "company-logo.png",
          resourceType: "image",
        },
        isSuccess: true,
        errors: [],
        validationErrors: {},
        successes: ["Success Action!"],
      },
    });
  });

  await page.goto("/onboarding/fundraiser/business-profile");

  const logoInput = page.locator('input[type="file"]');
  await expect(logoInput).toHaveCount(1);
  await logoInput.setInputFiles("public/secondary_market_landing_page/what-is-the-antital-secondary-market-image.png");

  const preview = page.getByAltText("Company Logo preview");
  await expect(preview).toBeVisible();
  await expect.poll(async () => preview.evaluate((image) => {
    const element = image as HTMLImageElement;
    return [element.naturalWidth, element.naturalHeight];
  })).toEqual([512, 512]);
  await expect(page.getByText(/Minimum 256 x 256 pixels/i)).toBeVisible();
  await expect(page.getByText(/400 x 400/i)).toHaveCount(0);
});

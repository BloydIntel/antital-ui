import { expect, test } from "@playwright/test";

test("hides account actions without an active account session", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "user-auth-storage",
      JSON.stringify({
        state: { userId: "66", userType: "individual", isEmailVerified: false },
        version: 0,
      }),
    );
  });

  await page.goto("/onboarding/individual/personal");

  await expect(page.getByRole("button", { name: "Log out" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Delete account" })).toHaveCount(0);
});

test("shows account actions after signup creates an account", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "user-auth-storage",
      JSON.stringify({
        state: { userId: "66", userType: "individual", isEmailVerified: false },
        version: 0,
      }),
    );
    localStorage.setItem("remember_me", "true");
    const payload = btoa(JSON.stringify({ UserId: "66" }));
    localStorage.setItem("access_token", `header.${payload}.signature`);
  });

  await page.goto("/onboarding/individual/personal");

  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete account" })).toBeVisible();
});

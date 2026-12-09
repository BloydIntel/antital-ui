import { expect, test, type Page } from "@playwright/test";

const applicationId = 101;

const detail = {
  id: applicationId,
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
  businessDescription:
    "We build mobile-first software to connect frontline field teams with central operations in real time, streamlining workflows and boosting operational efficiency.",
  companyEmail: "hello@techhubsolution.example",
  companyPhone: "+234 806 412 3757",
  website: "www.techhubsolution.example",
  linkedInUrl: "linkedin.com/company/techhubsolution",
  xUrl: "@techhubsolution",
  instagramUrl: "@techhubsolution",
  companyLogoPathOrKey: undefined,
  registeredAddress: "21 Independence Avenue, Kano, Nigeria",
  businessAddress: "21 Independence Avenue, Kano, Nigeria",
  representativeName: "Funke Adeyemi",
  representativeJobTitle: "Founder",
  representativeEmail: "funke.adeyemi@savanna.example",
  representativePhone: "+234 815 555 1185",
  representativeNationality: "Nigerian",
  identityType: "National ID (NIN)",
  maskedIdentityNumber: "•••• •••• 5386",
  documents: [
    "CAC Certificate of Incorporation",
    "Pitch Deck",
    "Memorandum Articles",
    "Company Status Report",
    "Shareholder Information",
    "Board Resolutions",
    "Investment Agreements",
    "Security Documents",
    "Prospectus / Offering Disclosure",
  ].map((name, index) => ({
    key: `legal-${index}`,
    name,
    contentType: "application/pdf",
    reviewStatus: "PendingReview",
    available: true,
    fileName: `${name.toLowerCase().replace(/ /g, "-")}.pdf`,
    sizeBytes: 820000,
    uploadedAtUtc: "2026-10-30T00:00:00Z",
    ...(index === 0
      ? {
          revisions: [
            {
              id: 9001,
              version: 1,
              name: "CAC Certificate of Incorporation",
              contentType: "application/pdf",
              available: true,
              fileName: "cac-certificate-v1.pdf",
              sizeBytes: 410000,
              uploadedAtUtc: "2026-11-23T12:00:00Z",
            },
          ],
        }
      : {}),
  })),
  representativeKycDocuments: [
    {
      key: "identityDocument",
      name: "Identification Document",
      contentType: "application/pdf",
      reviewStatus: "PendingReview",
      available: true,
      fileName: "funke-adeyemi_id.pdf",
      sizeBytes: 820000,
    },
    {
      key: "proofOfAddress",
      name: "Proof of Address",
      contentType: "application/pdf",
      reviewStatus: "PendingReview",
      available: true,
      fileName: "funke-adeyemi_utility_bill.pdf",
      sizeBytes: 410000,
    },
  ],
  reviewNotes: [],
  informationRequests: [],
  statusHistory: [],
  auditTrail: [
    {
      id: 1,
      action: "Legal & Compliance Review started",
      actorUserId: 99,
      actorName: "Daniel Okafor",
      actorRole: "Super Admin",
      occurredAtUtc: "2026-11-01T14:05:00Z",
    },
  ],
};

const pipeline = {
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
    {
      key: "LegalCompliance",
      name: "Legal & Compliance Review",
      status: "InReview",
      assignedReviewer: "Daniel Okafor",
      reviewDate: "2026-11-01T14:05:00Z",
      decision: null,
      canStart: false,
    },
    {
      key: "BusinessFinancial",
      name: "Business & Financial Review",
      status: "Locked",
      assignedReviewer: null,
      reviewDate: null,
      decision: null,
      canStart: false,
    },
    {
      key: "Management",
      name: "Management Review",
      status: "Locked",
      assignedReviewer: null,
      reviewDate: null,
      decision: null,
      canStart: false,
    },
    {
      key: "InvestmentCommittee",
      name: "Investment Committee Approval",
      status: "Locked",
      assignedReviewer: null,
      reviewDate: null,
      decision: null,
      canStart: false,
    },
    {
      key: "RegulatoryClearance",
      name: "Regulatory Clearance",
      status: "Locked",
      assignedReviewer: null,
      reviewDate: null,
      decision: null,
      canStart: false,
    },
  ],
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

async function mockLegalSession(
  page: Page,
  reviewState: "Reviewed" | "Rejected" | undefined = undefined,
) {
  await page.addInitScript(() => {
    localStorage.setItem("access_token", "legal-stage-test-token");
    localStorage.setItem("refresh_token", "legal-stage-test-refresh-token");
    localStorage.setItem("remember_me", "true");
    localStorage.setItem(
      "user-auth-storage",
      JSON.stringify({
        state: { userType: "admin", userId: "99" },
        version: 0,
      }),
    );
  });

  await page.route("**/api/**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();
    if (url.includes("/api/users/me"))
      return route.fulfill({
        json: apiResponse({
          id: 99,
          email: "admin@example.test",
          userType: "Admin",
          isEmailVerified: true,
        }),
      });
    if (url.includes(`/api/admin/fundraisers/${applicationId}/due-diligence`))
      return route.fulfill({ json: apiResponse(pipeline) });
    if (
      url.includes(
        `/api/admin/fundraiser-applications/${applicationId}/documents/legal-0/revisions/9001/access`,
      ) &&
      method === "GET"
    )
      return route.fulfill({
        json: apiResponse({
          id: 9001,
          version: 1,
          name: "CAC Certificate of Incorporation",
          url: "https://example.test/cac-certificate-v1.pdf",
          contentType: "application/pdf",
          fileName: "cac-certificate-v1.pdf",
          sizeBytes: 410000,
          uploadedAtUtc: "2026-11-23T12:00:00Z",
        }),
      });
    if (
      url.includes(
        `/api/admin/fundraiser-applications/${applicationId}/documents/`,
      ) &&
      method === "GET"
    )
      return route.fulfill({
        json: apiResponse({
          key: "legal-0",
          name: "CAC Certificate of Incorporation",
          url: "https://example.test/document.pdf",
          contentType: "application/pdf",
        }),
      });
    if (
      url.includes(`/api/admin/fundraiser-applications/${applicationId}`) &&
      method === "GET"
    ) {
      const reviewedDetail = reviewState
        ? {
            ...detail,
            documents: detail.documents.map((document, index) =>
              index === 0
                ? {
                    ...document,
                    reviewStatus: reviewState,
                    reviewedAtUtc: "2026-11-02T14:05:00Z",
                    reviewerName: "Daniel Okafor",
                    reviewerRole: "Super Admin",
                    internalNotes:
                      reviewState === "Rejected"
                        ? "The submitted certificate is not a valid certified copy."
                        : "Registration number and company name match CAC records. No discrepancies found.",
                  }
                : document,
            ),
          }
        : detail;
      return route.fulfill({ json: apiResponse(reviewedDetail) });
    }
    if (
      url.includes(`/api/admin/fundraiser-applications/${applicationId}/`) &&
      method === "POST"
    )
      return route.fulfill({ json: apiResponse(detail) });
    return route.fulfill({ json: apiResponse({}) });
  });
}

test.describe("Legal & Compliance Review stage", () => {
  test("renders the reference page sections and document tabs", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await expect(
      page.getByRole("heading", { name: "Legal & Compliance Review" }),
    ).toBeVisible();
    await expect(
      page.getByText("Application Overview", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Company’s Details", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Account Representative KYC", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Legal Documents", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("CAC Certificate of Incorporation", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Investment Memo", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Review Notes", { exact: true })).toBeVisible();
    await expect(page.getByText("Audit Trail", { exact: true })).toBeVisible();

    await page
      .getByRole("button", { name: "Supporting Documents", exact: true })
      .click();
    await expect(
      page.getByText("No supporting documents available.", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Requests", exact: true }).click();
    await expect(
      page.getByText("Document Request (3)", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Shareholding Agreement", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Memorandum Articles 2026", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("CAC Certificate of Incorporation", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Not Uploaded", { exact: true })).toHaveCount(
      2,
    );
    await expect(page.getByText("Olise Pietro", { exact: true })).toHaveCount(
      4,
    );
    const viewRequestButton = page.getByRole("button", { name: "View", exact: true }).last();
    await expect(viewRequestButton).toBeVisible();
    await viewRequestButton.click();
    const documentRequestDialog = page.getByRole("dialog");
    await expect(
      documentRequestDialog.getByRole("heading", {
        name: "CAC Certificate of Incorporation",
        exact: true,
      }),
    ).toBeVisible();
    await expect(documentRequestDialog.getByText("Reviewed", { exact: true })).toBeVisible();
    await expect(documentRequestDialog.getByText("Requested Document 1", { exact: true })).toBeVisible();
    await expect(documentRequestDialog.getByText("Updated CAC Document", { exact: true })).toBeVisible();
    await expect(documentRequestDialog.getByText("Internal Notes", { exact: true })).toBeVisible();
    await documentRequestDialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(documentRequestDialog).toBeHidden();
    await expect(
      page.getByText("Change Requests (3)", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Change Requests \(3\)/ }).click();
    await expect(page.getByText("ICR-839837", { exact: true })).toHaveCount(3);
    await expect(
      page.getByText("Clarification", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Reassessment", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Additional Document", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Amina Liman", { exact: true })).toHaveCount(3);
    await expect(page.getByText("Open", { exact: true })).toHaveCount(2);
    await expect(page.getByText("Closed", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Review", exact: true }),
    ).toHaveCount(2);
    await page
      .getByRole("button", { name: "Review", exact: true })
      .first()
      .click();
    const changeRequestDialog = page.getByRole("dialog");
    await expect(
      changeRequestDialog.getByRole("heading", {
        name: "ICR-839837",
        exact: true,
      }),
    ).toBeVisible();
    await changeRequestDialog
      .getByRole("button", { name: "Continue", exact: true })
      .click();
    await changeRequestDialog
      .getByLabel("Response")
      .fill(
        "The registration details have been clarified and the supporting evidence is attached.",
      );
    await changeRequestDialog
      .getByRole("button", { name: "Continue", exact: true })
      .click();
    await expect(
      changeRequestDialog.getByText(
        "The registration details have been clarified and the supporting evidence is attached.",
        { exact: true },
      ),
    ).toBeVisible();
    await changeRequestDialog
      .getByRole("button", { name: "Submit", exact: true })
      .click();
    await expect(
      page
        .getByRole("dialog")
        .getByText("Response submitted successfully", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Back to Applicant page", exact: true })
      .click();
    await page
      .getByRole("button", { name: "View", exact: true })
      .last()
      .click();
    const changeRequestDetails = page.getByRole("dialog");
    await expect(
      changeRequestDetails.getByRole("heading", {
        name: "ICR-839837",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      changeRequestDetails.getByText("Change Request Type", { exact: true }),
    ).toBeVisible();
    await expect(
      changeRequestDetails.getByText("Review Stage", { exact: true }),
    ).toBeVisible();
    await expect(
      changeRequestDetails.getByText("Request Detail", { exact: true }),
    ).toBeVisible();
    await expect(
      changeRequestDetails.getByText("Response", { exact: true }),
    ).toBeVisible();
    await expect(
      changeRequestDetails.getByRole("button", {
        name: "Continue",
        exact: true,
      }),
    ).toHaveCount(0);
    await changeRequestDetails
      .getByRole("button", { name: "Close", exact: true })
      .click();
    await page.getByRole("button", { name: /Document Request \(3\)/ }).click();
    await page
      .getByRole("button", { name: "Cancel", exact: true })
      .first()
      .click();
    const cancelRequestDialog = page.getByRole("dialog");
    await expect(
      cancelRequestDialog.getByRole("heading", {
        name: "Cancel Request",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      cancelRequestDialog.getByText(
        "Are you sure you want to cancel this request?",
        { exact: true },
      ),
    ).toBeVisible();
    await cancelRequestDialog
      .getByRole("button", { name: "Yes, I’m sure", exact: true })
      .click();
    const cancelReason = cancelRequestDialog.getByLabel(
      "Why are you canceling this request?",
      { exact: true },
    );
    await expect(cancelReason).toBeVisible();
    await cancelReason.fill("This request is no longer needed.");
    await cancelRequestDialog
      .getByRole("button", { name: "Continue", exact: true })
      .click();
    await expect(
      cancelRequestDialog.getByText("This request is no longer needed.", {
        exact: true,
      }),
    ).toBeVisible();
    await cancelRequestDialog
      .getByRole("button", { name: "Confirm", exact: true })
      .click();
    await expect(
      page
        .getByRole("dialog")
        .getByText("Request Canceled successfully", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Back to Applicant page", exact: true })
      .click();
  });

  test("opens the Super Admin Change Reviewer flow beside the stage reviewer", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page
      .getByRole("button", { name: "Change Reviewer", exact: true })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("heading", { name: "Change Reviewer", exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByText("Change Reviewer", { exact: true }),
    ).toHaveCount(2);
    await dialog
      .getByLabel("Change Reviewer", { exact: true })
      .selectOption({ label: "Sarah Jenkins" });
    await dialog.getByRole("button", { name: "Continue", exact: true }).click();
    await dialog
      .getByLabel("Why are you changing?")
      .fill("Move this review to the compliance specialist.");
    await dialog.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(
      dialog.getByText("Move this review to the compliance specialist.", {
        exact: true,
      }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
    await expect(page.getByRole("status")).toContainText(
      "Reviewer changed to Sarah Jenkins.",
    );
    await expect(page.getByLabel("Stage Reviewer")).toHaveValue(
      "Sarah Jenkins",
    );
  });

  test("opens the Legal review flow and rejects a document", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    const actions = page.getByRole("button", {
      name: "Actions for CAC Certificate of Incorporation",
    });
    await expect(actions).toHaveCount(1);
    await actions.click();
    await page
      .getByRole("button", { name: "Reject Document", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(
      page.getByLabel("Internal Notes (Visible to reviewers only)"),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Reject", exact: true }),
    ).toHaveCount(0);
    await page
      .locator("#review-notes")
      .fill("Please provide a valid certified copy.");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    const confirmRejection = page.getByRole("button", {
      name: "Confirm Rejection",
      exact: true,
    });
    await expect(confirmRejection).toHaveCSS(
      "background-color",
      "rgb(255, 255, 255)",
    );
    await expect(confirmRejection).not.toHaveClass(/0C4037/);
    await confirmRejection.click();
    await expect(
      page.getByText("CAC Certificate of Incorporation rejected.", {
        exact: true,
      }),
    ).toBeVisible();
  });

  test("opens the full Legal review modal from Preview and advances Approve to Comments", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page
      .getByRole("button", {
        name: "Actions for CAC Certificate of Incorporation",
      })
      .click();
    await page.getByRole("button", { name: "Preview", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      page.getByText("Review Document", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Reject", exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Approve", exact: true }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(
      page.getByLabel("Internal Notes (Visible to reviewers only)"),
    ).toBeVisible();
    await expect(page.getByText("Comments", { exact: true })).toBeVisible();
    await page
      .getByLabel("Internal Notes (Visible to reviewers only)")
      .fill("CAC records verified.");
    await dialog.getByRole("button", { name: "Next", exact: true }).click();
    await expect(
      dialog.getByRole("button", { name: "Confirm Approval", exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByText("Added by Daniel Okafor", { exact: false }),
    ).toBeVisible();
    await dialog
      .getByRole("button", { name: "Confirm Approval", exact: true })
      .click();
    await expect(
      dialog.getByText("Document approved successfully", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", {
        name: "Back to Applicant page",
        exact: true,
      }),
    ).toBeVisible();
  });

  test("opens Approve Document directly on the Comments step", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page
      .getByRole("button", {
        name: "Actions for CAC Certificate of Incorporation",
      })
      .click();
    await page
      .getByRole("button", { name: "Approve Document", exact: true })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByLabel("Internal Notes (Visible to reviewers only)"),
    ).toBeVisible();
    await expect(dialog.getByText("Comments", { exact: true })).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Confirm Approval", exact: true }),
    ).toHaveCount(0);
    await expect(
      dialog.getByRole("button", { name: "Next", exact: true }),
    ).toBeVisible();
  });

  test("submits complete Request Changes details for a Legal document", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page
      .getByRole("button", { name: "Actions for Memorandum Articles" })
      .click();
    await page
      .getByRole("button", { name: "Request Replacement", exact: true })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("heading", { name: "Request Changes" }),
    ).toBeVisible();
    await expect(
      dialog.getByText(
        "Ask the fundraiser for a new version of Memorandum and Articles of Association. The current version is kept in the document history.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      dialog.getByText("Techhub Solutions", { exact: true }),
    ).toHaveCount(0);
    await expect(
      dialog.getByText("Memorandum Articles", { exact: true }),
    ).toHaveCount(0);
    await dialog
      .getByLabel("What needs to be corrected?")
      .fill("The certificate is missing the signature page.");
    await dialog
      .getByLabel("Reason")
      .fill("The current version cannot be accepted for legal review.");
    await dialog
      .getByLabel("Instruction to Applicant")
      .fill("Upload a complete certified copy.");
    await dialog
      .getByLabel("Internal Notes (Visible to reviewers only)")
      .fill("Follow up when the replacement arrives.");
    await dialog
      .getByRole("button", { name: "Send Request", exact: true })
      .click();
    await expect(
      dialog.getByText("Changes Requested Successfully", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByText(
        "You've successfully requested changes for “Memorandum and Articles of Association” document",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", {
        name: "Back to Applicant page",
        exact: true,
      }),
    ).toBeVisible();
  });

  test("opens a reviewed Legal document as read-only with notes and Close", async ({
    page,
  }) => {
    await mockLegalSession(page, "Reviewed");
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page
      .getByRole("button", {
        name: "Actions for CAC Certificate of Incorporation",
      })
      .click();
    await page.getByRole("button", { name: "Preview", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Reviewed", { exact: true })).toBeVisible();
    await expect(
      dialog.getByText("Internal Notes", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByText(
        "Registration number and company name match CAC records. No discrepancies found.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Close", exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Approve", exact: true }),
    ).toHaveCount(0);
    await expect(
      dialog.getByRole("button", { name: "Reject", exact: true }),
    ).toHaveCount(0);
  });

  test("loads and opens a previous reviewed-document revision", async ({
    page,
  }) => {
    await mockLegalSession(page, "Reviewed");
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page
      .getByRole("button", {
        name: "Actions for CAC Certificate of Incorporation",
      })
      .click();
    await page.getByRole("button", { name: "Preview", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByText("Previous Revisions", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByText("v1 • Nov 23, 2026", { exact: true }),
    ).toBeVisible();
    await dialog
      .getByRole("button", { name: "View revision 1", exact: true })
      .click();
    await expect(
      dialog.getByText("PDF Review · Revision 1", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", {
        name: "Back to current document",
        exact: true,
      }),
    ).toBeVisible();
  });

  test("shows the local Pitch Deck revision fixture in Legal preview", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page.getByRole("button", { name: "Actions for Pitch Deck" }).click();
    await page.getByRole("button", { name: "Preview", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByText("Previous Revisions", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByText("Pitch Deck 2026", { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByText("v1 • Nov 23, 2026", { exact: true }),
    ).toBeVisible();
  });

  test("opens a rejected Legal document as read-only with rejection details and Close", async ({
    page,
  }) => {
    await mockLegalSession(page, "Rejected");
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page
      .getByRole("button", {
        name: "Actions for CAC Certificate of Incorporation",
      })
      .click();
    await page.getByRole("button", { name: "Preview", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Rejected", { exact: true })).toBeVisible();
    await expect(
      dialog.getByText(
        "The submitted certificate is not a valid certified copy.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Close", exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Approve", exact: true }),
    ).toHaveCount(0);
    await expect(
      dialog.getByRole("button", { name: "Reject", exact: true }),
    ).toHaveCount(0);
  });

  test("keeps one document menu open, closes it with Escape or outside click, and keeps the last menu visible", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );

    const firstActions = page.getByRole("button", {
      name: "Actions for CAC Certificate of Incorporation",
    });
    const secondActions = page.getByRole("button", {
      name: "Actions for Memorandum Articles",
    });
    await firstActions.click();
    await expect(
      page.getByRole("button", { name: "Preview", exact: true }),
    ).toBeVisible();
    await secondActions.click();
    await expect(page.locator("[data-document-menu]")).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(page.locator("[data-document-menu]")).toHaveCount(0);
    await firstActions.click();
    await page
      .getByRole("heading", { name: "Legal & Compliance Review" })
      .click();
    await expect(page.locator("[data-document-menu]")).toHaveCount(0);

    const lastActions = page.getByRole("button", {
      name: "Actions for Prospectus / Offering Disclosure",
    });
    await lastActions.click();
    const menu = page.locator("[data-document-menu]");
    const menuBox = await menu.boundingBox();
    expect(menuBox).not.toBeNull();
    expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(
      (await page.viewportSize())!.height,
    );
  });

  test("saves notes, starts the memo, and requests more documents", async ({
    page,
  }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page
      .getByLabel("Add notes for this screening")
      .fill("Legal review is in progress.");
    await page.getByRole("button", { name: "Save Note", exact: true }).click();
    await expect(
      page.getByText("Review note saved.", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    const memoDialog = page.getByRole("dialog");
    await expect(
      memoDialog.getByRole("heading", { name: "Investment Memo", exact: true }),
    ).toBeVisible();
    await expect(memoDialog.getByLabel("Memo Title")).toHaveValue(
      "Techhub Solutions — legal review memo",
    );
    await memoDialog
      .locator("#memo-file")
      .setInputFiles({
        name: "legal-review-memo.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF-1.4"),
      });
    await memoDialog
      .getByLabel("Reviewer Recommendation")
      .selectOption({ label: "Daniel Okafor" });
    await memoDialog
      .getByLabel("Decision Rationale")
      .fill("Legal review memo is ready for review.");
    await memoDialog
      .getByRole("button", { name: "Submit Memo", exact: true })
      .click();
    await expect(
      page.getByText("Techhub Solutions — legal review memo", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Investment memo submitted for review.", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Request More Documents", exact: true })
      .click();
    const informationDialog = page.getByRole("dialog");
    await expect(
      informationDialog.getByText("Techhub Solutions", { exact: true }),
    ).toBeVisible();
    await expect(informationDialog.getByText(/RC-37638/)).toBeVisible();
    await page
      .getByLabel("Reason for Request")
      .fill("The supporting legal evidence is incomplete.");
    await page
      .getByLabel("Instruction to Applicant")
      .fill("Upload the missing certified document.");
    await page
      .getByLabel("Internal Notes (Visible to reviewers only)")
      .fill("Follow up during legal review.");
    await page
      .getByRole("button", { name: "Send Request", exact: true })
      .click();
    await expect(
      page.getByText("Request sent to fundraiser.", { exact: true }),
    ).toBeVisible();
  });

  test("supports the Template investment memo type", async ({ page }) => {
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );
    await page.getByRole("button", { name: "Start", exact: true }).click();
    const memoDialog = page.getByRole("dialog");
    await memoDialog
      .getByLabel("Memo type")
      .selectOption({ label: "Template" });
    await expect(memoDialog.getByLabel("Review Summary")).toBeVisible();
    await expect(memoDialog.getByLabel("Key Finding")).toBeVisible();
    await expect(memoDialog.getByLabel("Identified Risks")).toBeVisible();
    await expect(memoDialog.getByLabel("Supporting Evidence")).toBeVisible();
    await memoDialog
      .getByLabel("Review Summary")
      .fill("The business and legal documents were reviewed.");
    await memoDialog
      .getByLabel("Key Finding")
      .fill("The registration details are consistent.");
    await memoDialog
      .getByLabel("Identified Risks")
      .fill("No material risks identified.");
    await memoDialog
      .getByLabel("Supporting Evidence")
      .fill("CAC registration certificate and supporting records.");
    await memoDialog
      .getByLabel("Reviewer Recommendation")
      .selectOption({ label: "Daniel Okafor" });
    await memoDialog
      .getByLabel("Decision Rationale")
      .fill("The memo is ready for review.");
    await memoDialog
      .getByRole("button", { name: "Submit Memo", exact: true })
      .click();
    await expect(
      page.getByText("Investment memo submitted for review.", { exact: true }),
    ).toBeVisible();
  });

  test("completes the legal mock flow, views the submitted memo, and approves the stage", async ({
    page,
  }) => {
    const documentReviewRequests: string[] = [];
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        request.url().includes("/documents/") &&
        request.url().endsWith("/review")
      ) {
        documentReviewRequests.push(request.url());
      }
    });
    await mockLegalSession(page);
    await page.goto(
      `/fundraiser-management/due-diligence/${applicationId}/legal`,
    );

    const documentsToApprove = [
      "CAC Certificate of Incorporation",
      "Memorandum Articles",
      "Company Status Report",
      "Shareholder Information",
      "Board Resolutions",
      "Investment Agreements",
      "Security Documents",
      "Prospectus / Offering Disclosure",
    ];

    for (const name of documentsToApprove) {
      await page.getByRole("button", { name: `Actions for ${name}` }).click();
      await page
        .getByRole("button", { name: "Approve Document", exact: true })
        .click();
      const dialog = page.getByRole("dialog");
      await dialog
        .getByLabel("Internal Notes (Visible to reviewers only)")
        .fill(`${name} verified.`);
      await dialog.getByRole("button", { name: "Next", exact: true }).click();
      await dialog
        .getByRole("button", { name: "Confirm Approval", exact: true })
        .click();
      await expect(
        dialog.getByText("Document approved successfully", { exact: true }),
      ).toBeVisible();
      await dialog
        .getByRole("button", { name: "Back to Applicant page", exact: true })
        .click();
    }

    await expect(
      page.getByText("9 of 9 reviewed", { exact: true }),
    ).toBeVisible();
    expect(documentReviewRequests).toHaveLength(0);
    await page.getByRole("button", { name: "Start", exact: true }).click();
    const memoDialog = page.getByRole("dialog");
    await memoDialog
      .locator("#memo-file")
      .setInputFiles({
        name: "legal-review-memo.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF-1.4"),
      });
    await memoDialog
      .getByLabel("Reviewer Recommendation")
      .selectOption({ label: "Daniel Okafor" });
    await memoDialog
      .getByLabel("Decision Rationale")
      .fill("All legal documents are approved.");
    await memoDialog
      .getByRole("button", { name: "Submit Memo", exact: true })
      .click();

    await expect(page.getByText("Submitted", { exact: true })).toBeVisible();
    await page
      .getByRole("button", { name: "View", exact: true })
      .last()
      .click();
    const memoView = page.getByRole("dialog");
    await expect(
      memoView.getByRole("heading", {
        name: "Techhub Solutions — legal review memo",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      memoView.getByText("Complete", { exact: true }),
    ).toBeVisible();
    await expect(
      memoView.getByRole("heading", { name: "Memo Title *", exact: true }),
    ).toBeVisible();
    await expect(
      memoView.getByText("Techhub Solutions — financial review memo", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      memoView.getByRole("heading", {
        name: "Review Summary *",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      memoView.getByText(
        "Thorough legal and corporate compliance due diligence performed on Techhub Solutions. The evaluation covered corporate structure, cap table integrity, intellectual property (IP) assignments, pending or historical litigation, and material commercial agreements.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      memoView.getByText("Added by Temi Adisa · Just Now", { exact: true }),
    ).toBeVisible();
    await memoView.getByRole("button", { name: "Close", exact: true }).click();

    const approveStage = page
      .getByRole("button", { name: "Approve", exact: true })
      .last();
    await expect(approveStage).toBeEnabled();
    await approveStage.click();
    const approvalDialog = page.getByRole("dialog");
    await expect(
      approvalDialog.getByRole("heading", {
        name: "Approve Legal Review",
        exact: true,
      }),
    ).toBeVisible();
    await approvalDialog
      .getByRole("button", { name: "Yes, I’m sure", exact: true })
      .click();
    await approvalDialog
      .getByLabel("Review Note")
      .fill("Legal review cleared for approval.");
    await approvalDialog
      .getByRole("button", { name: "Continue", exact: true })
      .click();
    await expect(
      approvalDialog.getByText("Attached Document", { exact: true }),
    ).toBeVisible();
    await approvalDialog
      .getByRole("button", { name: "Confirm", exact: true })
      .click();
    await expect(
      approvalDialog.getByText("Review Approved successfully", { exact: true }),
    ).toBeVisible();
    await approvalDialog
      .getByRole("button", { name: "Back to Applicant page", exact: true })
      .click();
    await expect(
      page
        .getByRole("heading", { name: "Legal & Compliance Review" })
        .locator("..")
        .getByText("Approved", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Stage 2 (Business & Financial Review) is now available.", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue to Stage 2", exact: true }),
    ).toBeEnabled();
    await expect(page.getByRole("status")).toContainText(
      "Legal & Compliance Review approved.",
    );

    await page
      .getByRole("button", { name: "Continue to Stage 2", exact: true })
      .click();
    await expect(page).toHaveURL(
      /\/fundraiser-management\/due-diligence\/101\/business-financial$/,
    );

    await page.goto(`/fundraiser-management/due-diligence/${applicationId}`);
    await expect(
      page
        .getByRole("row")
        .filter({ hasText: "Legal & Compliance Review" })
        .getByText("Completed", { exact: true }),
    ).toBeVisible();
    const businessRow = page
      .getByRole("row")
      .filter({ hasText: "Business & Financial Review" });
    await expect(
      businessRow.getByText("Not Started", { exact: true }),
    ).toBeVisible();
    await expect(
      businessRow.getByRole("button", { name: "Review", exact: true }),
    ).toBeVisible();
  });
});

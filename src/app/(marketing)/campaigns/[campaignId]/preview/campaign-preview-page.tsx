"use client";

import { CampaignInvestorFacingPage } from "@/components/campaign-preview/campaign-investor-facing-page";
import { useFundraiserCampaignPreview } from "@/hooks/use-fundraiser-campaign";
import type { FundraiserCampaignSetupResponse } from "@/types/fundraiser-campaign-api";
import type { ContentBlock, FinancialMetric, InvestmentDetailBundle } from "@/types/investment";

function mapCampaignToInvestorPage(setup: FundraiserCampaignSetupResponse): InvestmentDetailBundle {
  const campaign = setup.campaign;
  const page = setup.investorFacingPage;
  const overview = page?.overview;
  const highlights = page?.highlights;
  const details = page?.details;
  const campaignSlug = `fundraiser-campaign-${campaign.id}`;
  const text = (value: string | null | undefined, fallback: string) => value?.trim() || fallback;

  const contentBlocks: ContentBlock[] = [
    {
      id: 1,
      blockType: "ProblemStatement",
      key: null,
      title: text(overview?.companyOfferingHeadline, campaign.name),
      summary: text(overview?.problemAndProposedSolution, "Campaign problem and proposed solution."),
      sortOrder: 1,
      items: [],
    },
    {
      id: 2,
      blockType: "Narrative",
      key: "proprietary-edge",
      title: "Business model and competitive advantage",
      summary: [highlights?.businessModel, highlights?.competitiveAdvantage, highlights?.proprietaryTechnology].filter(Boolean).join(" "),
      sortOrder: 2,
      items: [],
    },
    {
      id: 3,
      blockType: "Narrative",
      key: "market-traction",
      title: "Market opportunity and traction",
      summary: [highlights?.marketOpportunity, highlights?.targetCustomers, highlights?.marketSizeAndGrowthPotential, highlights?.tractionAndValidation].filter(Boolean).join(" "),
      sortOrder: 3,
      items: [],
    },
    {
      id: 4,
      blockType: "Tldr",
      key: null,
      title: null,
      summary: text(overview?.fundingObjectiveAndProposition, text(overview?.companyOfferingHeadline, campaign.name)),
      sortOrder: 4,
      items: [],
    },
  ];

  const highlightRows = [
    highlights?.marketOpportunity,
    highlights?.targetCustomers,
    highlights?.marketSizeAndGrowthPotential,
    highlights?.tractionAndValidation,
    highlights?.existingDebt,
    highlights?.businessModel,
    highlights?.competitiveAdvantage,
    highlights?.proprietaryTechnology,
    highlights?.goToMarketStrategy,
  ].filter((value): value is string => Boolean(value?.trim()));

  const keyMetrics = details?.keyMetrics ?? [];
  const highlightItems = [
    ...keyMetrics.map((metric, index) => ({ id: index + 1, kind: "stat" as const, headline: metric.value, body: metric.caption || metric.label || "", sortOrder: index + 1 })),
    ...highlightRows.map((body, index) => ({ id: 100 + index, kind: "bullet" as const, headline: null, body, sortOrder: 100 + index })),
  ];

  const financialMetrics: FinancialMetric[] = [
    ...(details?.historicalFinancialPerformance ?? []).flatMap((row, index) => [
      { id: index * 3 + 1, metricName: "Revenue", periodLabel: row.year || "Year", periodSortOrder: index, value: row.revenue, unit: "currency", currencyCode: "NGN", valueType: "currency" },
      { id: index * 3 + 2, metricName: "Gross Profit", periodLabel: row.year || "Year", periodSortOrder: index, value: row.grossProfit, unit: "currency", currencyCode: "NGN", valueType: "currency" },
      { id: index * 3 + 3, metricName: "Net Profit", periodLabel: row.year || "Year", periodSortOrder: index, value: row.netProfit, unit: "currency", currencyCode: "NGN", valueType: "currency" },
    ]),
    ...(details?.financialProjections ?? []).flatMap((row, index) => [
      { id: 200 + index * 2 + 1, metricName: "Projected Revenue", periodLabel: row.year || "Year", periodSortOrder: index, value: row.revenue, unit: "currency", currencyCode: "NGN", valueType: "currency" },
      { id: 200 + index * 2 + 2, metricName: "Projected Net Profit", periodLabel: row.year || "Year", periodSortOrder: index, value: row.netProfit, unit: "currency", currencyCode: "NGN", valueType: "currency" },
    ]),
  ];

  return {
    shell: {
      offering: { id: campaign.id, slug: campaignSlug, name: campaign.name, category: campaign.instrumentType, tagline: "", coverImageUrl: "", risk: "", daysLeft: Number.parseInt(setup.campaignDuration || "0", 10) || null, status: campaign.status },
      funding: { raisedAmount: 0, fundingGoal: campaign.fundingTarget, investorCount: 0, sharePrice: setup.investmentTerms.unitPrice ?? 0, targetRating: null, minInvestment: setup.investmentTerms.minimumInvestmentAmount ?? 0, maxInvestment: setup.investmentTerms.minimumDirectInvestment ?? 0, fundingProgressPercent: 0 },
      dealTerms: { totalSharesOffered: setup.investmentTerms.totalEquityOffered ?? 0, pricePerShare: setup.investmentTerms.unitPrice ?? 0, minimumInvestment: setup.investmentTerms.minimumInvestmentAmount ?? 0, maximumInvestment: setup.investmentTerms.minimumDirectInvestment ?? 0, minimumThreshold: setup.investmentTerms.minimumNomineeInvestment ?? 0, fundingGoal: campaign.fundingTarget, deadline: new Date(Date.now() + 86400000 * (Number.parseInt(setup.campaignDuration || "0", 10) || 60)).toISOString() },
      corporateProfile: null,
    },
    highlights: highlightItems,
    contentBlocks,
    team: (details?.managementTeam ?? []).map((member, index) => ({ id: index + 1, name: member.name || "Team member", title: member.role || "", bio: member.bio || "", imageUrl: member.avatarPath, sortOrder: index + 1 })),
    financials: { metrics: financialMetrics, useOfProceeds: setup.useOfFunds.map((item, index) => ({ id: index + 1, allocationPercent: item.percentage, category: item.label, description: item.label, sortOrder: index + 1 })) },
    risks: (details?.risks ?? []).map((risk, index) => ({ id: index + 1, category: risk.category || "Risk", description: risk.risk || "", mitigation: risk.mitigation || "", sortOrder: index + 1 })),
    documents: [],
    media: [],
    updates: { items: [], page: 1, pageSize: 20, totalCount: 0 },
    testimonials: [],
  };
}

export function CampaignPreviewPage({ campaignId }: { campaignId: number }) {
  const query = useFundraiserCampaignPreview(campaignId);
  if (query.isLoading) return <div className="mx-auto max-w-[1120px] px-6 py-16 text-[#858585]">Loading private preview…</div>;
  if (query.isError || !query.data) return <div className="mx-auto max-w-[1120px] px-6 py-16 text-red-700" role="alert">Unable to load this private preview.</div>;
  return <CampaignInvestorFacingPage detail={mapCampaignToInvestorPage(query.data.setup)} interactive={query.data.canInvest} />;
}

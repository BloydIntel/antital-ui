import { FundraiserInvestmentCommitteePage } from "@/components/fundraiser-management/organisms/FundraiserInvestmentCommitteePage";

interface PageProps {
  params: Promise<{ applicationId: string }>;
}

export default async function Page({ params }: PageProps) {
  const { applicationId } = await params;
  return <FundraiserInvestmentCommitteePage applicationId={applicationId} />;
}

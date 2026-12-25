import { FundraiserFinalDecisionPage } from "@/components/fundraiser-management/organisms/FundraiserFinalDecisionPage";

interface FinalDecisionPageProps {
  params: Promise<{ applicationId: string }>;
}

export default async function Page({ params }: FinalDecisionPageProps) {
  const { applicationId } = await params;
  return <FundraiserFinalDecisionPage applicationId={applicationId} />;
}

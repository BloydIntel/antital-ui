import { FundraiserRegulatoryClearancePage } from "@/components/fundraiser-management/organisms/FundraiserRegulatoryClearancePage";

interface RegulatoryClearancePageProps {
  params: Promise<{ applicationId: string }>;
}

export default async function RegulatoryClearancePage({
  params,
}: RegulatoryClearancePageProps) {
  const { applicationId } = await params;
  return <FundraiserRegulatoryClearancePage applicationId={applicationId} />;
}

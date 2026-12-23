import { FundraiserLegalCompliancePage } from "@/components/fundraiser-management/organisms/FundraiserLegalCompliancePage"

interface PageProps {
  params: Promise<{ applicationId: string }>
}

export default async function Page({ params }: PageProps) {
  const { applicationId } = await params
  return <FundraiserLegalCompliancePage applicationId={applicationId} />
}

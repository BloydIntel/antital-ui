import { FundraiserBusinessFinancialPage } from "@/components/fundraiser-management/organisms/FundraiserBusinessFinancialPage"

interface PageProps {
  params: Promise<{ applicationId: string }>
}

export default async function Page({ params }: PageProps) {
  const { applicationId } = await params
  return <FundraiserBusinessFinancialPage applicationId={applicationId} />
}

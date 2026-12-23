import { FundraiserManagementReviewPage } from "@/components/fundraiser-management/organisms/FundraiserManagementReviewPage"

interface PageProps {
  params: Promise<{ applicationId: string }>
}

export default async function Page({ params }: PageProps) {
  const { applicationId } = await params
  return <FundraiserManagementReviewPage applicationId={applicationId} />
}

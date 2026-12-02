import { FundraiserApplicationPage } from "@/components/fundraiser-management/organisms/FundraiserApplicationPage"
import { getFundraiserApplication } from "@/data/fundraiserManagementMock"
import { notFound } from "next/navigation"

interface PageProps {
  params: Promise<{ applicationId: string }>
}

export default async function Page({ params }: PageProps) {
  const { applicationId } = await params
  const application = getFundraiserApplication(applicationId)

  if (!application) notFound()

  return <FundraiserApplicationPage application={application} />
}

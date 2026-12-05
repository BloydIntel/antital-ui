import { FundraiserDueDiligencePage } from "@/components/fundraiser-management/organisms/FundraiserDueDiligencePage"

interface PageProps {
  params: Promise<{ applicationId: string }>
}

export default async function Page({ params }: PageProps) {
  const { applicationId } = await params
  return <FundraiserDueDiligencePage applicationId={applicationId} />
}

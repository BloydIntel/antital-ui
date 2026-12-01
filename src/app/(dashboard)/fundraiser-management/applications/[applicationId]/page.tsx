import { FundraiserApplicationPage } from "@/components/fundraiser-management/organisms/FundraiserApplicationPage"

interface PageProps {
  params: Promise<{ applicationId: string }>
}

export default async function Page({ params }: PageProps) {
  const { applicationId } = await params
  return <FundraiserApplicationPage applicationId={applicationId} />
}

import { CampaignPreviewPage } from "./campaign-preview-page";

export default async function CampaignPreviewRoute({ params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params;
  return <CampaignPreviewPage campaignId={Number(campaignId)} />;
}

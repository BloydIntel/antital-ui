import {
  FundraiserDetailCard,
  FundraiserDetailDefinition,
  FundraiserStatusBadge,
} from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";

interface FundraiserApplicationOverviewProps {
  companyName: string;
  registrationNumber: string;
  businessSector: string;
  businessSize: string;
  fundingTarget: string;
  investmentType: string;
  investmentRound: string;
  submissionDate: string;
  businessDescription: string;
  currentStatus?: string;
}

export function FundraiserApplicationOverview({
  companyName,
  registrationNumber,
  businessSector,
  businessSize,
  fundingTarget,
  investmentType,
  investmentRound,
  submissionDate,
  businessDescription,
  currentStatus,
}: FundraiserApplicationOverviewProps) {
  return (
    <FundraiserDetailCard title="Application Overview">
      <dl className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
        <FundraiserDetailDefinition label="Company Name" value={companyName} />
        <FundraiserDetailDefinition
          label="Registration Number"
          value={registrationNumber}
        />
        <FundraiserDetailDefinition
          label="Business Sector"
          value={businessSector}
        />
        <FundraiserDetailDefinition
          label="Business Size"
          value={businessSize}
        />
        <FundraiserDetailDefinition
          label="Intended Funding Target"
          value={fundingTarget}
        />
        <FundraiserDetailDefinition
          label="Proposed Investment Type"
          value={investmentType}
        />
        <FundraiserDetailDefinition
          label="Investment Round"
          value={investmentRound}
        />
        <FundraiserDetailDefinition
          label="Submission Date"
          value={submissionDate}
        />
        <FundraiserDetailDefinition
          label="Business Description"
          value={businessDescription}
          className="col-span-1 sm:col-span-2"
        />
        {currentStatus && (
          <FundraiserDetailDefinition
            label="Current Screening Status"
            value={
              <FundraiserStatusBadge status={currentStatus} variant="stage" />
            }
            className="col-span-1 sm:col-span-2"
          />
        )}
      </dl>
    </FundraiserDetailCard>
  );
}

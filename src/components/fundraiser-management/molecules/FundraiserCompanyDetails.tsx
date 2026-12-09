import { FundraiserCompanyLogo, FundraiserDetailCard, FundraiserDetailDefinition } from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives"
import { FundraiserSocialIcon, type FundraiserSocialKind } from "@/components/fundraiser-management/molecules/FundraiserSocialIcon"

interface FundraiserCompanyDetailsProps {
  logoUrl?: string
  initials: string
  legalName: string
  brandName: string
  registrationNumber: string
  industry: string
  dateOfRegistration: string
  registeredBusinessAddress: string
  companyEmail: string
  companyPhone: string
  website: string
  socials: Array<{ kind: FundraiserSocialKind; value: string }>
}

export function FundraiserCompanyDetails({ logoUrl, initials, legalName, brandName, registrationNumber, industry, dateOfRegistration, registeredBusinessAddress, companyEmail, companyPhone, website, socials }: FundraiserCompanyDetailsProps) {
  return <FundraiserDetailCard title="Company’s Details">
    <div className="flex items-center gap-3 border-b border-[#EEEEEE] pb-5"><FundraiserCompanyLogo src={logoUrl} fallback={<span className="text-sm font-medium text-[#35645C]">{initials}</span>} /><div><p className="text-xs text-[#858585]">Company logo</p><p className="mt-1 text-sm font-medium">{legalName}</p></div></div>
    <dl className="mt-5 space-y-5"><FundraiserDetailDefinition label="Legal Name" value={legalName} /><FundraiserDetailDefinition label="Brand Name" value={brandName} /><FundraiserDetailDefinition label="RC Number" value={registrationNumber} /><FundraiserDetailDefinition label="Industry" value={industry} /><FundraiserDetailDefinition label="Date of Registration" value={dateOfRegistration} /><FundraiserDetailDefinition label="Registered Business Address" value={registeredBusinessAddress} /><FundraiserDetailDefinition label="Company Email" value={companyEmail} /><FundraiserDetailDefinition label="Company Phone" value={companyPhone} /><FundraiserDetailDefinition label="Website" value={website} /></dl>
    <div className="mt-5"><p className="text-xs text-[#858585]">Social Media</p><div className="mt-3 space-y-3 text-sm">{socials.map((social) => <div key={`${social.kind}-${social.value}`} className="flex items-center gap-3"><FundraiserSocialIcon kind={social.kind} /><span>{social.value}</span></div>)}</div></div>
  </FundraiserDetailCard>
}

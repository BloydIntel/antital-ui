import { Eye, FileText } from "lucide-react"

import { FundraiserDetailCard, FundraiserDetailDefinition, FundraiserStatusBadge } from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives"

interface KycDocument {
  id: string
  name: string
  fileName?: string
  size?: string
  onView?: () => void
}

interface FundraiserRepresentativeKycProps {
  status: string
  representativeName: string
  role: string
  email: string
  phone: string
  identificationType: string
  identificationNumber: string
  documents: KycDocument[]
}

export function FundraiserRepresentativeKyc({ status, representativeName, role, email, phone, identificationType, identificationNumber, documents }: FundraiserRepresentativeKycProps) {
  return <FundraiserDetailCard title="Account Representative KYC" action={<FundraiserStatusBadge status={status} />}>
    <dl className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2"><FundraiserDetailDefinition label="Representative Name" value={representativeName} /><FundraiserDetailDefinition label="Registration Number" value={role} /><FundraiserDetailDefinition label="Email Address" value={email} /><FundraiserDetailDefinition label="Phone Number" value={phone} /><FundraiserDetailDefinition label="Identification Type" value={identificationType} /><FundraiserDetailDefinition label="Identification Number" value={identificationNumber} /></dl>
    <div className="mt-5 space-y-3">{documents.map((document) => <div key={document.id} className="flex items-center justify-between gap-3 rounded-lg border border-[#EEEEEE] p-3"><div className="flex min-w-0 items-center gap-3"><FileText className="h-5 w-5 shrink-0 text-[#858585]" /><div className="min-w-0"><p className="truncate text-sm font-medium">{document.name}</p>{(document.fileName || document.size) && <p className="mt-1 truncate text-xs text-[#858585]">{[document.fileName, document.size].filter(Boolean).join(" · ")}</p>}</div></div><button type="button" onClick={document.onView} className="inline-flex items-center gap-2 rounded border border-[#A8A8A8] px-3 py-2 text-xs hover:bg-[#B9C65B]"><Eye className="h-4 w-4" />View</button></div>)}</div>
  </FundraiserDetailCard>
}

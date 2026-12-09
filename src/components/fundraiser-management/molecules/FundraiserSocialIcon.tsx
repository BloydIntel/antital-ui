import { Instagram, Linkedin } from "lucide-react"

export type FundraiserSocialKind = "linkedin" | "x" | "instagram"

export function FundraiserSocialIcon({ kind }: { kind: FundraiserSocialKind }) {
  if (kind === "linkedin") {
    return <Linkedin aria-hidden="true" className="h-5 w-5 shrink-0 text-[#252525]" />
  }
  if (kind === "instagram") {
    return <Instagram aria-hidden="true" className="h-5 w-5 shrink-0 text-[#252525]" />
  }
  return <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center text-xl leading-none text-[#252525]">𝕏</span>
}

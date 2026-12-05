"use client"

import useLogout from "@/hooks/use-logout"
import { OnboardingDeleteAccountAction } from "@/components/onboarding/organisms/OnboardingDeleteAccountAction"
import { useUserStore } from "@/store/userStore"
import { getUserIdFromAccessToken } from "@/lib/jwt"
import { tokenStorage } from "@/lib/token-storage"

/** Mobile-only logout — desktop uses the onboarding sidebar control. */
export function OnboardingMobileLogout() {
  const logoutMutation = useLogout()
  const userId = useUserStore((state) => state.userId)

  if (userId == null || getUserIdFromAccessToken(tokenStorage.getAccessToken()) == null) return null

  return (
    <div className="lg:hidden w-full flex justify-end gap-4 px-4 pt-4">
      <OnboardingDeleteAccountAction
        className="text-sm text-[#8B1E2D] hover:underline disabled:opacity-60 font-[family-name:var(--font-dm-sans)] cursor-pointer"
      />
      <button
        type="button"
        onClick={() => logoutMutation.mutate()}
        disabled={logoutMutation.isPending}
        className="text-sm text-[#042E27] hover:underline disabled:opacity-60 font-[family-name:var(--font-dm-sans)] cursor-pointer"
      >
        {logoutMutation.isPending ? "Logging out…" : "Log out"}
      </button>
    </div>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import useLogout from "@/hooks/use-logout"

export type NavMainItem = {
  title: string
  url: string
  icon?: React.ComponentType<React.ComponentProps<"svg">>
  iconClassName?: string
  isActive?: boolean
  disabled?: boolean
  action?: "logout"
  items?: {
    title: string
    url: string
    isActive?: boolean
  }[]
}

export function NavMain({
  label,
  items,
}: {
  label?: string
  items: NavMainItem[]
}) {
  const pathname = usePathname()
  const logoutMutation = useLogout()
  const isItemActive = (item: NavMainItem) =>
    pathname === item.url ||
    (item.url !== "/" && pathname.startsWith(`${item.url}/`)) ||
    (item.url === "/dashboard" && pathname === "/activity-logs")

  // Check if any subitem is active to determine if parent should be open
  const shouldBeOpen = (item: NavMainItem) => {
    if (item.isActive) return true
    return item.items?.some(subItem => pathname === subItem.url) || false
  }

  return (
    <SidebarGroup className="flex flex-col">
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarMenu>
        {items.map((item) => {
          const isLocked = Boolean(item.disabled)
          const lockedTextClass = isLocked ? "text-[#EAEAEA] hover:text-[#EAEAEA]" : undefined

          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={!isLocked && shouldBeOpen(item)}
              className="group/collapsible"
            >
              <SidebarMenuItem
                aria-disabled={isLocked || undefined}
                className={cn(isLocked && "pointer-events-none select-none text-[#EAEAEA]")}
              >
                {item.items?.length ? (
                  <>
                    <CollapsibleTrigger asChild disabled={isLocked}>
                      <SidebarMenuButton
                        tooltip={item.title}
                        className={cn(
                          isLocked ? "cursor-not-allowed text-[#EAEAEA] disabled:opacity-100" : "cursor-pointer"
                        )}
                        isActive={!isLocked && shouldBeOpen(item)}
                        tabIndex={isLocked ? -1 : undefined}
                      >
                        <Link
                          href={item.url}
                          tabIndex={isLocked ? -1 : undefined}
                          className={lockedTextClass}
                        >
                          {item.icon && (
                            <item.icon
                              className={cn(
                                "size-5 transition-all",
                                item.iconClassName,
                                isLocked && "text-[#EAEAEA]"
                              )}
                            />
                          )}
                          <span className={cn("text-ui-label", isLocked && "text-[#EAEAEA]")}>
                            {item.title}
                          </span>
                        </Link>
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items?.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton
                              asChild
                              className={cn(
                                isLocked ? "cursor-not-allowed text-[#EAEAEA]" : "cursor-pointer"
                              )}
                              isActive={!isLocked && pathname === subItem.url}
                            >
                              <Link
                                href={subItem.url}
                                tabIndex={isLocked ? -1 : undefined}
                                className={lockedTextClass}
                                target={(item.title === "Auth Pages" || item.title === "Errors") ? "_blank" : undefined}
                                rel={(item.title === "Auth Pages" || item.title === "Errors") ? "noopener noreferrer" : undefined}
                              >
                                <span className={cn(isLocked && "text-[#EAEAEA]")}>
                                  {subItem.title}
                                </span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </>
                ) : item.action === "logout" ? (
                  <SidebarMenuButton
                    tooltip={item.title}
                    className={cn(
                      isLocked ? "cursor-not-allowed text-[#EAEAEA] disabled:opacity-100" : "cursor-pointer"
                    )}
                    disabled={isLocked || logoutMutation.isPending}
                    tabIndex={isLocked ? -1 : undefined}
                    onClick={() => {
                      if (!isLocked) logoutMutation.mutate()
                    }}
                  >
                    {item.icon && (
                      <item.icon
                        className={cn(
                          "transition-all",
                          item.iconClassName,
                          isLocked && "text-[#EAEAEA]"
                        )}
                      />
                    )}
                    <span className={cn("text-ui-label", isLocked && "text-[#EAEAEA]")}>
                      {logoutMutation.isPending ? "Logging out…" : item.title}
                    </span>
                  </SidebarMenuButton>
                ) : (
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    className={cn(
                      isLocked ? "cursor-not-allowed text-[#EAEAEA]" : "cursor-pointer"
                    )}
                    isActive={!isLocked && isItemActive(item)}
                    tabIndex={isLocked ? -1 : undefined}
                  >
                    <Link
                      href={item.url}
                      tabIndex={isLocked ? -1 : undefined}
                      className={lockedTextClass}
                    >
                      {item.icon && (
                        <item.icon
                          className={cn(
                            "transition-all",
                            item.iconClassName,
                            isLocked && "text-[#EAEAEA]"
                          )}
                        />
                      )}
                      <span className={cn("text-ui-label", isLocked && "text-[#EAEAEA]")}>
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}

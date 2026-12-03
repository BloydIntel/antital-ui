"use client"

import {
  BriefcaseBusiness,
  ChartLine,
  ClipboardCheck,
  Eye,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  MessageCircleQuestionMark,
  PiggyBank,
  Settings,
  Wallet,
  Megaphone,
  Users,
  FileText,
  Flag,
  ShieldCheck,
  BadgeDollarSign,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useQuery } from "@tanstack/react-query"

import { NavMain } from "@/components/nav-main"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { useUserStore } from "@/store/userStore"
import onboardingService from "@/services/onboardingService"
import { isFundraiserPreApproved } from "@/lib/fundraiser-application-mapper"
import { tokenStorage } from "@/lib/token-storage"
import { useEffect, useMemo, useState } from "react"

const investorNavGroups = [
  {
    label: "First part",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
      { title: "Portfolio", url: "/portfolio", icon: BriefcaseBusiness },
      { title: "Marketplace", url: "/marketplace", icon: ChartLine },
      { title: "Fixed Savings", url: "/fixed-savings", icon: PiggyBank },
      { title: "Balance & Funding", url: "/balance-funding", icon: Wallet },
      { title: "Watchlist", url: "/watchlist", icon: Eye },
    ],
  },
  {
    label: "Second part",
    items: [
      { title: "Access Chat", url: "/access-chat", icon: MessageCircle },
      { title: "Help Center", url: "/help-center", icon: MessageCircleQuestionMark },
      { title: "Settings", url: "/settings", icon: Settings },
      { title: "Log Out", url: "#", icon: LogOut, action: "logout" as const },
    ],
  },
];

const adminNavGroups = [
  {
    label: "Admin operations",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
      { title: "Flags and Alerts", url: "/flags-and-alerts", icon: Flag },
      { title: "Investor Management", url: "/investor-management", icon: Users },
      { title: "Fundraiser Management", url: "/fundraiser-management", icon: BriefcaseBusiness },
      { title: "Financial Operations", url: "/financial-operations", icon: BadgeDollarSign },
      { title: "Compliance & Regulatory", url: "/compliance", icon: ShieldCheck },
    ],
  },
  {
    label: "Admin support",
    items: [
      { title: "Support Hub", url: "/support-hub", icon: MessageCircle },
      { title: "Settings", url: "/settings", icon: Settings },
      { title: "Log Out", url: "#", icon: LogOut, action: "logout" as const },
    ],
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const userType = useUserStore((state) => state.userType);
  const pathname = usePathname();
  const isFundraiserManagementRoute =
    pathname === "/fundraiser-management" ||
    pathname.startsWith("/fundraiser-management/");

  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const hasSession =
    hasHydrated &&
    Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());

  const { data: onboardingData } = useQuery({
    queryKey: ["dashboard-onboarding-banner"],
    queryFn: () => onboardingService.getOnboarding(),
    enabled: hasSession && userType === "fundraiser" && !isFundraiserManagementRoute,
  });

  const isPreApproved = isFundraiserPreApproved(onboardingData);
  const hasDueDiligenceApproval = false;

  const resolvedFundraiserNavGroups = useMemo(() => {
    const preApprovalLocked = !isPreApproved;
    const dueDiligenceLocked = !hasDueDiligenceApproval;

    return [
      {
        label: "First part",
        items: [
          { title: "Application", url: "/application", icon: ClipboardCheck, disabled: false, lockedBlur: false },
          { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, disabled: preApprovalLocked, lockedBlur: preApprovalLocked },
          { title: "Campaigns", url: "/campaigns", icon: Megaphone, disabled: preApprovalLocked, lockedBlur: preApprovalLocked },
          { title: "Investors", url: "/investors", icon: Users, disabled: dueDiligenceLocked, lockedBlur: dueDiligenceLocked },
          { title: "Analytics", url: "/analytics", icon: ChartLine, disabled: dueDiligenceLocked, lockedBlur: dueDiligenceLocked },
          { title: "Disbursement", url: "/disbursement", icon: BadgeDollarSign, disabled: dueDiligenceLocked, lockedBlur: dueDiligenceLocked },
          { title: "Documents", url: "/documents", icon: FileText, disabled: preApprovalLocked, lockedBlur: preApprovalLocked },
        ],
      },
      {
        label: "Second part",
        items: [
          { title: "Access Chat", url: "/access-chat", icon: MessageCircle, disabled: preApprovalLocked, lockedBlur: preApprovalLocked },
          { title: "Help Center", url: "/help-center", icon: MessageCircleQuestionMark, disabled: preApprovalLocked, lockedBlur: preApprovalLocked },
          { title: "Settings", url: "/settings", icon: Settings, disabled: preApprovalLocked, lockedBlur: preApprovalLocked },
          { title: "Log Out", url: "#", icon: LogOut, action: "logout" as const, disabled: preApprovalLocked, lockedBlur: preApprovalLocked },
        ],
      },
    ];
  }, [isPreApproved, hasDueDiligenceApproval]);

  const activeNavGroups =
    userType === "admin" || isFundraiserManagementRoute
      ? adminNavGroups
      : userType === "fundraiser"
        ? resolvedFundraiserNavGroups
        : investorNavGroups;

  return (
    <Sidebar {...props} className="bg-[#FFFFFF] shrink-0 scrollbar-hide">
      <SidebarHeader className="pt-10 pb-7 bg-[#FFFFFF]">
        <Link href="/" aria-label="Antital home" className="inline-flex">
          <Image
            src="/icons/antital.svg"
            alt="Antital Logo"
            width={80}
            height={80}
            priority
            className="object-contain"
          />
        </Link>
      </SidebarHeader>
      <SidebarContent className="flex flex-col justify-between h-full overflow-visible scrollbar-hide bg-[#FFFFFF]">
        {activeNavGroups.map((group) => (
          <NavMain key={group.label} items={group.items} />
        ))}
      </SidebarContent>
    </Sidebar>
  )
}
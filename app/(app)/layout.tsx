"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarFooter,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

import {
  LayoutDashboard,
  Wallet,
  Upload,
  PieChart,
  Settings,
  User,
  LogOut,
  Plus
} from "lucide-react";

const topMenuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
  title: "Add Expense",
  url: "/add-expense",
  icon: Plus,
  },
  {
    title: "Transactions",
    url: "/transactions",
    icon: Wallet,
  },
  {
    title: "Budgets",
    url: "/budgets",
    icon: PieChart,
  },
  {
    title: "Import",
    url: "/import",
    icon: Upload,
  },
  
];

const bottomMenuItems = [
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
  {
    title: "Profile",
    url: "/profile",
    icon: User,
  },
];

function MainMenu() {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden text-stone-700 dark:text-[#B6BDC9] px-2">
        Platform
      </SidebarGroupLabel>

      <SidebarGroupContent>
        <SidebarMenu>
          {topMenuItems.map((item) => {
            const isActive = pathname === item.url;

            return (
              <SidebarMenuItem
                key={item.title}
                className="flex justify-center"
              >
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  className="
                    h-11 rounded-xl
                    data-[active=true]:bg-stone-100
                    data-[active=true]:text-stone-900
                    dark:data-[active=true]:bg-[rgba(20,184,166,0.15)]
                    dark:data-[active=true]:text-[#2DD4BF]
                    dark:data-[active=true]:border-l-2
                    dark:data-[active=true]:border-l-teal-400
                    hover:bg-stone-100
                    dark:hover:bg-[#1F2937]
                    dark:hover:text-white
                    text-stone-700
                    dark:text-[#B6BDC9]
                    group-data-[collapsible=icon]:size-11
                    group-data-[collapsible=icon]:p-0
                    group-data-[collapsible=icon]:justify-center
                  "
                >
                  <Link
                    href={item.url}
                    className="flex items-center gap-3 w-full"
                  >
                    <item.icon className="h-5 w-5 shrink-0" />

                    <span className="group-data-[collapsible=icon]:hidden">
                      {item.title}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function BottomMenu() {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden text-stone-700 dark:text-[#B6BDC9] px-2">
        Account
      </SidebarGroupLabel>

      <SidebarGroupContent>
        <SidebarMenu>
          {bottomMenuItems.map((item) => {
            const isActive = pathname === item.url;

            return (
              <SidebarMenuItem
                key={item.title}
                className="flex justify-center"
              >
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  className="
                    h-11 rounded-xl
                    data-[active=true]:bg-stone-100
                    data-[active=true]:text-stone-900
                    dark:data-[active=true]:bg-[rgba(20,184,166,0.15)]
                    dark:data-[active=true]:text-[#2DD4BF]
                    dark:data-[active=true]:border-l-2
                    dark:data-[active=true]:border-l-teal-400
                    hover:bg-stone-100
                    dark:hover:bg-[#1F2937]
                    dark:hover:text-white
                    text-stone-700
                    dark:text-[#B6BDC9]
                    group-data-[collapsible=icon]:size-11
                    group-data-[collapsible=icon]:p-0
                    group-data-[collapsible=icon]:justify-center
                  "
                >
                  <Link
                    href={item.url}
                    className="flex items-center gap-3 w-full"
                  >
                    <item.icon className="h-5 w-5 shrink-0" />

                    <span className="group-data-[collapsible=icon]:hidden">
                      {item.title}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function MobileHeaderTitle() {
  const { openMobile } = useSidebar();

  if (openMobile) {
    return null;
  }

  return (
    <h1 className="text-sm font-semibold text-stone-900 dark:text-[#F3F4F6] truncate md:hidden">
      AI Finance Tracker
    </h1>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Check initial screen size
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();

    // Add resize listener
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <SidebarProvider
      defaultOpen={!isMobile}
      className="min-h-screen"
      style={
        {
          "--sidebar-width": "16rem",
          "--sidebar-width-mobile": "18rem",
          "--sidebar-width-icon": "4.5rem",
        } as React.CSSProperties
      }
    >
      {/* Sidebar */}
      <Sidebar
        collapsible="icon"
        variant="sidebar"
        className="border-r border-stone-200 bg-white dark:bg-[#111827] dark:border-[#1F2937]"
      >
        {/* Sidebar Header */}
        <SidebarHeader className="border-b border-stone-200 dark:border-[#1F2937] h-16 px-3 max-[479px]:px-2 sm:px-4">
          <div className="flex items-center gap-3 h-full">
            {/* Branding */}
            <div className="flex items-center gap-2 overflow-hidden min-w-0">
              {/* Logo */}
              <div className="h-8 w-8 rounded-lg bg-stone-900 dark:bg-[#14B8A6] flex items-center justify-center text-white text-sm font-bold shrink-0 group-data-[collapsible=icon]:mx-auto">
                AI
              </div>

              {/* Text */}
              <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-semibold truncate text-stone-900 dark:text-white">
                  AI Finance Tracker
                </span>
              </div>
            </div>
          </div>
        </SidebarHeader>

        {/* Sidebar Content */}
        <SidebarContent className="bg-white dark:bg-[#111827] flex-1">
          <MainMenu />
        </SidebarContent>

        {/* Sidebar Footer */}
        <SidebarFooter className="border-t border-stone-200 dark:border-[#1F2937] bg-white dark:bg-[#111827] mt-auto">
          <BottomMenu />

          <div className="px-2 pb-2 group-data-[collapsible=icon]:px-0 flex justify-center">
            <button
              onClick={() => signOut({ redirect: true })}
              className="
                flex w-full items-center gap-2 rounded-xl
                px-3 py-2 text-sm text-stone-700 dark:text-[#B6BDC9]
                hover:bg-stone-100 dark:hover:bg-[#1F2937] dark:hover:text-white transition-colors
                group-data-[collapsible=icon]:w-11
                group-data-[collapsible=icon]:justify-center
                group-data-[collapsible=icon]:px-0
              "
            >
              <LogOut className="h-4 w-4 shrink-0" />

              <span className="group-data-[collapsible=icon]:hidden">
                Sign Out
              </span>
            </button>
          </div>
        </SidebarFooter>

        {/* Sidebar Rail */}
        <SidebarRail />
      </Sidebar>

      {/* Main Content */}
      <SidebarInset className="min-w-0 overflow-x-hidden bg-stone-50 dark:bg-[#0F1115]">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stone-200 dark:border-[#1F2937] bg-white dark:bg-[#111827]/90 backdrop-blur-sm px-3 max-[479px]:px-3 sm:px-6 gap-3 sm:gap-4 min-w-0">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <SidebarTrigger className="inline-flex h-5 w-5 shrink-0 text-stone-600 dark:text-[#B6BDC9] hover:text-stone-900 dark:hover:text-white md:hidden" />
            <MobileHeaderTitle />

            <div className="hidden items-center gap-2 min-w-0 md:flex md:peer-data-[state=collapsed]:flex md:peer-data-[state=expanded]:hidden">
              <SidebarTrigger className="inline-flex h-5 w-5 shrink-0 text-stone-600 dark:text-[#B6BDC9] hover:text-stone-900 dark:hover:text-white" />

              <h1 className="text-sm sm:text-lg font-semibold text-stone-900 dark:text-white truncate max-w-[12rem] sm:max-w-none">
                AI Finance Tracker
              </h1>
            </div>
          </div>

          {/* Sign Out - Hidden on small screens, show toggle on mobile */}
          <button
            onClick={() => signOut({ redirect: true })}
            className="hidden sm:flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-stone-700 dark:text-[#F3F4F6] hover:bg-stone-100 dark:hover:bg-[#1F2937] transition-colors text-sm font-medium shrink-0"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto px-3 py-5 max-[479px]:px-3 max-[479px]:py-4 sm:px-6 sm:py-8 md:px-8 md:py-10">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SettingsAccountSection } from "@/components/settings/account-section";
import { SettingsBillingSection } from "@/components/settings/billing-section";
import { SettingsPlansSection } from "@/components/settings/settings-plans-section";
import { NotificationSection } from "@/components/settings/notification-section"
import {
  User,
  Users,
  CreditCard,
  BarChart,
  Bell,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/language-context";
import { Loading } from "@/components/ui/loading";
import { NavBar } from "@/components/navbar"
import { useSession } from "next-auth/react";

export default function SettingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("account");
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status !== "loading" && !session?.user) {
      router.replace("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    const tab = searchParams?.get("tab");
    if (tab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    router.replace(`/settings?tab=${tab}`);
  };

  const tabVariants = {
    initial: { scale: 1 },
    hover: { scale: 1.02 },
    tap: { scale: 0.98 },
    active: {
      scale: [1, 1.05, 1],
      transition: { duration: 0.3 },
    },
  };

  const tabs: { id: string; label: string; icon: LucideIcon }[] = [
    { id: "account", label: t("account"), icon: User },
    { id: "billing", label: t("billing"), icon: CreditCard },
    { id: "plans", label: t("plans"), icon: BarChart },
    { id: "members", label: t("members"), icon: Users },
    { id: "notifications", label: t("notifications"), icon: Bell },
    { id: "api", label: t("api"), icon: Zap },
  ];

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center"><Loading text="Loading your settings..." /></div>;
  }

  return (
    <>
    <NavBar/>
    <div className="hidden flex-col md:flex">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        </div>
        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="space-y-4"
        >
          <div className="relative">
            <TabsList className="grid w-full grid-cols-6 gap-2 bg-muted/30 p-1.5 rounded-2xl backdrop-blur-sm border border-border/50 shadow-sm">
              {tabs.map((tab) => (
                <motion.div
                  key={tab.id}
                  variants={tabVariants}
                  initial="initial"
                  animate={activeTab === tab.id ? "active" : "initial"}
                  whileHover="hover"
                  whileTap="tap"
                  className="relative"
                >
                  <TabsTrigger
                    value={tab.id}
                    className={`relative z-10 flex items-center justify-center gap-2 px-3 py-2.5 transition-all duration-200 rounded-xl w-full h-full ${
                      activeTab === tab.id
                        ? "text-primary-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <tab.icon className="h-5 w-5" />
                    <span className="text-sm whitespace-nowrap">
                      {tab.label}
                    </span>
                  </TabsTrigger>
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-primary dark:bg-neutral-800 rounded-xl shadow-lg"
                      transition={{
                        type: "spring",
                        bounce: 0.2,
                        duration: 0.6,
                      }}
                    />
                  )}
                </motion.div>
              ))}
            </TabsList>
          </div>
          <TabsContent value="account" className="space-y-4">
            <SettingsAccountSection />
          </TabsContent>
          <TabsContent value="members" className="space-y-4">
            <div className="h-[300px] flex items-center justify-center text-muted-foreground border border-border rounded-md">
              Members section content (Coming Soon)
            </div>
          </TabsContent>
          <TabsContent value="billing" className="space-y-4">
            <SettingsBillingSection />
          </TabsContent>
          <TabsContent value="plans" className="space-y-4">
            <SettingsPlansSection />
          </TabsContent>
          <TabsContent value="notifications" className="space-y-4">
            <NotificationSection />
          </TabsContent>
          <TabsContent value="api" className="space-y-4">
            <div className="h-[300px] flex items-center justify-center text-muted-foreground border border-border rounded-md">
              API section content (Coming Soon)
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
    </>
  );
}

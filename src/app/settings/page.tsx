"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { SettingsAccountSection } from "@/components/settings/account-section"
import { SettingsBillingSection } from "@/components/settings/billing-section"
import { SettingsPlansSection } from "@/components/settings/settings-plans-section"
import { NotificationSection } from "@/components/settings/notification-section"
import {
	User,
	Users,
	CreditCard,
	BarChart,
	Bell,
	Zap,
	type LucideIcon,
} from "lucide-react"
import { motion } from "framer-motion"
import { useLanguage } from "@/contexts/language-context"
import { Loading } from "@/components/ui/loading"
import { NavBar } from "@/components/navbar"
import { useSession } from "next-auth/react"
import { AccessControlSectionMockup } from "@/components/settings/access-control-section-mockup"
import { ApiSectionMockup } from "@/components/settings/api-section-mockup"
import { Button } from "@/components/ui/button"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function SettingsPage() {
	const router = useRouter()
	const searchParams = useSearchParams()
	const [activeTab, setActiveTab] = useState("account")
	const { t } = useLanguage()
	const [loading, setLoading] = useState(true)
	const { data: session, status } = useSession()
	const [isMobile, setIsMobile] = useState()

	useEffect(() => {
		if (status !== "loading" && !session?.user) {
			router.replace("/")
		}
	}, [session, status, router])

	useEffect(() => {
		const tab = searchParams?.get("tab")
		if (tab) {
			setActiveTab(tab)
		}
	}, [searchParams])

	useEffect(() => {
		const timer = setTimeout(() => setLoading(false), 700)
		return () => clearTimeout(timer)
	}, [])

	const handleResize = () => {
		setIsMobile(window.innerWidth < 1024)
	}
	useEffect(() => {
		handleResize()
		window.addEventListener("resize", handleResize)
		return () => window.removeEventListener("resize", handleResize)
	}, [])

	const handleTabChange = (tab: string) => {
		setActiveTab(tab)
		router.replace(`/settings?tab=${tab}`)
	}

	const tabVariants = {
		initial: { scale: 1 },
		hover: { scale: 1.02 },
		tap: { scale: 0.98 },
		active: {
			scale: [1, 1.05, 1],
			transition: { duration: 0.3 },
		},
	}

	const tabs: { id: string; label: string; icon: LucideIcon }[] = [
		{ id: "account", label: t("account"), icon: User },
		{ id: "billing", label: t("billing"), icon: CreditCard },
		{ id: "plans", label: t("plans"), icon: BarChart },
		{ id: "access", label: t("Access Control"), icon: Users },
		{ id: "notifications", label: t("notifications"), icon: Bell },
		{ id: "api", label: t("api"), icon: Zap },
	]

	if (loading) {
		return (
			<div className='flex min-h-screen items-center justify-center'>
				<Loading text='Loading your settings...' />
			</div>
		)
	}

	return (
		<>
			<NavBar />
			<div className='flex-col md:flex pt-28 md:pt-32 pb-16 px-4 md:px-8'>
				<div className='flex items-center justify-between mb-8 md:mb-10'>
					<h2 className='text-3xl font-bold tracking-tight'>Settings</h2>
					{isMobile && (
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant='outline'>Settings Menu</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className='w-56' align='start'>
								{tabs.map((tab) => (
									<DropdownMenuItem
										key={tab.id}
										onClick={() => handleTabChange(tab.id)}>
										{tab.label}
									</DropdownMenuItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
					)}
				</div>
				<Tabs value={activeTab} onValueChange={handleTabChange}>
					{!isMobile && (
						<div className='relative'>
							<TabsList className='grid w-full grid-cols-6 gap-2 bg-muted/30 p-1.5 rounded-2xl shadow-sm mb-8 md:mb-10'>
								{tabs.map((tab) => (
									<motion.div
										key={tab.id}
										variants={tabVariants}
										initial='initial'
										animate={activeTab === tab.id ? "active" : "initial"}
										whileHover='hover'
										whileTap='tap'
										className='relative'>
										<TabsTrigger
											value={tab.id}
											className={`relative z-1 flex items-center justify-center gap-2 px-3 py-2.5 transition-all duration-200 rounded-xl w-full h-full ${
												activeTab === tab.id
													? "text-foreground font-medium"
													: "text-foreground/50 hover:text-foreground hover:bg-muted/50"
											}`}>
											<tab.icon className='h-5 w-5' />
											<span className='text-sm whitespace-nowrap'>
												{tab.label}
											</span>
										</TabsTrigger>
										{activeTab === tab.id && (
											<motion.div
												layoutId='activeTab'
												className='absolute inset-0 bg-white dark:bg-neutral-800 rounded-xl shadow-lg'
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
					)}
					<TabsContent value='account'>
						<SettingsAccountSection />
					</TabsContent>
					<TabsContent value='access'>
						<AccessControlSectionMockup />
					</TabsContent>
					<TabsContent value='billing'>
						<SettingsBillingSection />
					</TabsContent>
					<TabsContent value='plans'>
						<SettingsPlansSection />
					</TabsContent>
					<TabsContent value='notifications'>
						<NotificationSection />
					</TabsContent>
					<TabsContent value='api'>
						<ApiSectionMockup />
					</TabsContent>
				</Tabs>
			</div>
		</>
	)
}

"use client"
import React, { useState, useEffect } from "react"
import {
	motion,
	AnimatePresence,
	useAnimation,
	type Variants,
} from "framer-motion"
import {
	BarChart3,
	Database,
	Users,
	Shield,
	Play,
	ChevronRight,
	Star,
	CheckCircle,
	ArrowRight,
	Github,
	Twitter,
	Linkedin,
	Mail,
	Menu,
	X,
	Sparkles,
	Eye,
	Brain,
	Layers,
} from "lucide-react"
import { Button } from "@/components/ui/button_landing"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card_landing"
import { Separator } from "@/components/ui/separator_landing"
import { Avatar, AvatarFallback } from "@/components/ui/avatar_landing"
import { Switch } from "@/components/ui/switch"
import {
	Tooltip,
	TooltipTrigger,
	TooltipContent,
} from "@/components/ui/tooltip"
import { UserMenu } from "@/components/userMenu"
import { useSession } from "next-auth/react"

function App() {
	const { data: session, status } = useSession()
	const [isMenuOpen, setIsMenuOpen] = useState(false)
	const [billing, setBilling] = useState<"monthly" | "yearly">("monthly")

	// Smooth scroll handler for nav links
	const handleNavClick = (
		e: React.MouseEvent<HTMLAnchorElement>,
		sectionId: string
	) => {
		e.preventDefault()
		setIsMenuOpen(false)
		const section = document.getElementById(sectionId)
		if (section) {
			const yOffset = -80 // adjust for fixed header height
			const y =
				section.getBoundingClientRect().top + window.pageYOffset + yOffset
			window.scrollTo({ top: y, behavior: "smooth" })
		}
	}

	// Smooth scroll handler for footer links
	const handleFooterClick = (
		e: React.MouseEvent<HTMLAnchorElement>,
		sectionId: string
	) => {
		e.preventDefault()
		const section = document.getElementById(sectionId)
		if (section) {
			const yOffset = -80
			const y =
				section.getBoundingClientRect().top + window.pageYOffset + yOffset
			window.scrollTo({ top: y, behavior: "smooth" })
		}
	}

	const containerVariants = {
		hidden: { opacity: 0 },
		visible: {
			opacity: 1,
			transition: {
				staggerChildren: 0.1,
				delayChildren: 0.2,
			},
		},
	}

	const itemVariants = {
		hidden: { y: 30, opacity: 0 },
		visible: {
			y: 0,
			opacity: 1,
			transition: {
				type: "spring" as const,
				stiffness: 100,
				damping: 12,
			},
		},
	}

	const floatingVariants: Variants = {
		animate: {
			y: [-8, 8, -8],
			transition: {
				duration: 6,
				repeat: Infinity,
				ease: [0.42, 0, 0.58, 1], // cubic-bezier for 'easeInOut'
			},
		},
	}

	return (
		<div className='min-h-screen bg-background text-foreground overflow-x-hidden relative'>
			{/* Animated Background Grid */}
			<div className='fixed inset-0 z-0'>
				<div className='absolute inset-0 bg-background' />
				<div className='absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]' />

				{/* Floating orbs */}
				<motion.div
					className='absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/40 dark:bg-gray-500/70 rounded-full blur-3xl'
					animate={{
						scale: [1.2, 1, 1.2],
						opacity: [0.5, 0.3, 0.5],
					}}
					transition={{
						duration: 10,
						repeat: Infinity,
						ease: "easeInOut",
					}}
				/>
				<motion.div
					className='absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/20 dark:bg-yellow-500/40 rounded-full blur-3xl'
					animate={{
						scale: [1, 1.2, 1],
						opacity: [0.3, 0.5, 0.3],
					}}
					transition={{
						duration: 8,
						repeat: Infinity,
						ease: "easeInOut",
					}}
				/>
			</div>

			{/* Navigation */}
			<motion.nav
				className='fixed top-0 w-full bg-background/50 backdrop-blur-xl border-b border-white/10 z-50'
				initial={{ y: -100 }}
				animate={{ y: 0 }}
				transition={{ type: "spring", stiffness: 100 }}>
				<div className='px-4 md:px-8'>
					<div className='flex justify-between items-center h-20'>
						<motion.div
							className='flex items-center space-x-3'
							whileHover={{ scale: 1.05 }}>
							<div className='w-8 h-8 bg-background rounded-lg flex items-center justify-center'>
								<BarChart3 className='h-5 w-5 text-foreground' />
							</div>
							<span className='text-xl font-bold gradient-text'>VizBoard</span>
						</motion.div>

						<div className='hidden md:flex items-center space-x-8'>
							{["Features", "Demo", "Pricing", "Reviews"].map((item) => (
								<motion.a
									key={item}
									href={`#${item.toLowerCase()}`}
									onClick={(e) => handleNavClick(e, item.toLowerCase())}
									className='text-muted-foreground hover:text-foreground transition-colors relative text-sm font-medium'
									whileHover={{ y: -2 }}>
									{item}
								</motion.a>
							))}
							<Separator
								orientation='vertical'
								className='h-6 border-l border-muted-foreground/50'
							/>
							{/* <div className='h-6 border-l border-white/15 mx-3' /> */}
							<UserMenu User={session?.user} Status={status} />
						</div>

						<Button
							variant='ghost'
							size='icon'
							className='md:hidden'
							onClick={() => setIsMenuOpen(!isMenuOpen)}>
							{isMenuOpen ? (
								<X className='h-5 w-5' />
							) : (
								<Menu className='h-5 w-5' />
							)}
						</Button>
					</div>
				</div>

				{/* Mobile Menu */}
				<AnimatePresence>
					{isMenuOpen && (
						<motion.div
							className='md:hidden bg-background/95 backdrop-blur-xl border-t border-white/10'
							initial={{ opacity: 0, height: 0 }}
							animate={{ opacity: 1, height: "auto" }}
							exit={{ opacity: 0, height: 0 }}>
							<div className='px-4 py-6 space-y-4'>
								{["Features", "Demo", "Pricing", "Reviews"].map((item) => (
									<a
										key={item}
										href={`#${item.toLowerCase()}`}
										className='block text-muted-foreground hover:text-foreground transition-colors py-2'
										onClick={(e) => handleNavClick(e, item.toLowerCase())}>
										{item}
									</a>
								))}
								<Button
									variant='gradient'
									size='default'
									className='w-full'
									asChild>
									<a href='/signup'>Get Started</a>
								</Button>
								<div className='border-t border-white/10 my-2' />
								<Button
									variant='outline'
									size='default'
									className='w-full'
									asChild
									aria-label='Login'>
									<a href='/login'>Login</a>
								</Button>
							</div>
						</motion.div>
					)}
				</AnimatePresence>
			</motion.nav>

			{/* Hero Section */}
			<section className='relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 z-10'>
				<div className='max-w-7xl mx-auto'>
					<motion.div
						className='text-center'
						variants={containerVariants}
						initial='hidden'
						animate='visible'>
						<motion.div
							className='inline-flex items-center space-x-2 glass rounded-full px-4 py-2 mb-8 border border-white/20'
							variants={itemVariants}>
							<Sparkles className='h-4 w-4 text-foreground' />
							<span className='text-sm text-gray-300 font-medium'>
								Introducing VizBoard 1.0
							</span>
						</motion.div>

						<motion.h1
							className='text-5xl md:text-7xl lg:text-8xl font-bold leading-tight mb-8 tracking-tight'
							variants={itemVariants}>
							Transform Data Into
							<br />
							<span className='gradient-text-accent'>Powerful Insights</span>
						</motion.h1>

						<motion.p
							className='text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto mb-12 leading-relaxed font-light'
							variants={itemVariants}>
							VizBoard empowers everyone to create stunning data visualizations
							and interactive dashboards without any technical expertise
							required.
						</motion.p>

						<motion.div
							className='flex flex-col sm:flex-row gap-4 justify-center items-center'
							variants={itemVariants}>
							<Button
								variant='gradient'
								size='xl'
								className='group font-semibold'>
								<span>Start Free Trial</span>
								<ArrowRight className='h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform' />
							</Button>
							<Button
								variant='outline'
								size='xl'
								className='group font-semibold'>
								<Play className='h-5 w-5 mr-2' />
								<span>Watch Demo</span>
							</Button>
						</motion.div>
					</motion.div>

					{/* Floating Dashboard Preview */}
					<motion.div
						className='mt-24 relative'
						variants={floatingVariants}
						animate='animate'>
						<div className='relative max-w-6xl mx-auto'>
							<Card className='p-8'>
								<div className='flex items-center justify-between mb-6'>
									<div className='flex space-x-2'>
										<div className='w-3 h-3 bg-red-500 rounded-full'></div>
										<div className='w-3 h-3 bg-yellow-500 rounded-full'></div>
										<div className='w-3 h-3 bg-green-500 rounded-full'></div>
									</div>
									<div className='text-sm text-muted-foreground font-medium'>
										VizBoard Dashboard
									</div>
								</div>

								<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
									<div className='md:col-span-2 bg-background/40 rounded-2xl p-6 border border-white/5'>
										<div className='flex justify-between items-center mb-6'>
											<h3 className='text-lg font-semibold text-foreground'>
												Revenue Analytics
											</h3>
											<div className='text-green-600 text-sm font-medium bg-green-400/10 px-3 py-1 rounded-full'>
												+24.5%
											</div>
										</div>
										<div className='h-48 flex items-end space-x-3'>
											{[40, 65, 45, 80, 55, 90, 70, 85, 60, 75].map(
												(height, i) => (
													<motion.div
														key={i}
														className='bg-gradient-to-t from-white/80 to-white/40 rounded-t flex-1'
														style={{ height: `${height}%` }}
														initial={{ height: 0 }}
														animate={{ height: `${height}%` }}
														transition={{
															delay: i * 0.1,
															duration: 0.8,
															ease: "easeOut",
														}}
													/>
												)
											)}
										</div>
									</div>

									<div className='space-y-4'>
										<Card className='bg-background/40 border-white/5'>
											<CardContent className='p-4'>
												<div className='text-3xl font-bold text-foreground mb-1'>
													$247K
												</div>
												<div className='text-muted-foreground text-sm'>
													Total Revenue
												</div>
											</CardContent>
										</Card>
										<Card className='bg-background/40 border-white/5'>
											<CardContent className='p-4'>
												<div className='text-3xl font-bold text-foreground mb-1'>
													1,234
												</div>
												<div className='text-muted-foreground text-sm'>
													Active Users
												</div>
											</CardContent>
										</Card>
										<Card className='bg-background/40 border-white/5'>
											<CardContent className='p-4'>
												<div className='text-3xl font-bold text-foreground mb-1'>
													94%
												</div>
												<div className='text-muted-foreground text-sm'>
													Satisfaction
												</div>
											</CardContent>
										</Card>
									</div>
								</div>
							</Card>
						</div>
					</motion.div>
				</div>
			</section>

			{/* Stats Section */}
			<motion.section
				className='py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10 relative z-10'
				initial={{ opacity: 0 }}
				whileInView={{ opacity: 1 }}
				viewport={{ once: true }}>
				<div className='max-w-7xl mx-auto'>
					<div className='grid grid-cols-2 md:grid-cols-4 gap-8'>
						{[
							{ value: "50K+", label: "Active Users" },
							{ value: "1M+", label: "Data Points" },
							{ value: "99.9%", label: "Uptime" },
							{ value: "24/7", label: "Support" },
						].map((stat, index) => (
							<motion.div
								key={index}
								className='text-center'
								initial={{ y: 50, opacity: 0 }}
								whileInView={{ y: 0, opacity: 1 }}
								viewport={{ once: true }}
								transition={{ delay: index * 0.1 }}>
								<div className='text-4xl md:text-5xl font-bold text-foreground mb-2'>
									{stat.value}
								</div>
								<div className='text-muted-foreground font-medium'>
									{stat.label}
								</div>
							</motion.div>
						))}
					</div>
				</div>
			</motion.section>

			{/* Features Section */}
			<section
				id='features'
				className='py-24 px-4 sm:px-6 lg:px-8 relative z-10'>
				<div className='max-w-7xl mx-auto'>
					<motion.div
						className='text-center mb-20'
						initial={{ opacity: 0, y: 50 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}>
						<h2 className='text-4xl md:text-6xl font-bold mb-6 tracking-tight'>
							Powerful
							<span className='gradient-text-accent'> Features</span>
						</h2>
						<p className='text-xl text-muted-foreground max-w-3xl mx-auto font-light'>
							Everything you need to transform raw data into actionable insights
						</p>
					</motion.div>

					<div className='grid md:grid-cols-2 lg:grid-cols-3 gap-8'>
						{[
							{
								icon: Database,
								title: "Smart Data Import",
								description:
									"Import from Excel, CSV, or connect directly to your databases. Drag, drop, and you're ready to go.",
							},
							{
								icon: Eye,
								title: "Interactive Visualizations",
								description:
									"Create stunning charts, graphs, and dashboards with our intuitive drag-and-drop interface.",
							},
							{
								icon: Brain,
								title: "AI-Powered Insights",
								description:
									"Let our AI identify trends and patterns in your data automatically, no expertise required.",
							},
							{
								icon: Users,
								title: "Real-time Collaboration",
								description:
									"Share dashboards with your team and collaborate on data analysis in real-time.",
							},
							{
								icon: Shield,
								title: "Enterprise Security",
								description:
									"Bank-level encryption and GDPR compliance ensure your data stays protected.",
							},
							{
								icon: Layers,
								title: "Universal Export",
								description:
									"Export to PDF, PNG, PowerPoint, or embed directly into your website or application.",
							},
						].map((feature, index) => (
							<motion.div
								key={index}
								initial={{ opacity: 0, y: 50 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ delay: index * 0.1 }}
								whileHover={{ y: -8 }}>
								<Card className='group h-full glass hover: transition-all duration-50 ease-out cursor-pointer'>
									<CardHeader>
										<div className='w-12 h-12 bg-background/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-background/20 transition-colors'>
											<feature.icon className='h-6 w-6 text-foreground' />
										</div>
										<CardTitle className='text-xl font-semibold text-foreground'>
											{feature.title}
										</CardTitle>
									</CardHeader>
									<CardContent>
										<CardDescription className='text-muted-foreground leading-relaxed'>
											{feature.description}
										</CardDescription>
									</CardContent>
								</Card>
							</motion.div>
						))}
					</div>
				</div>
			</section>

			{/* Demo Section */}
			<section
				id='demo'
				className='py-24 px-4 sm:px-6 lg:px-8 bg-background/[0.02] relative z-10'>
				<div className='max-w-7xl mx-auto'>
					<div className='grid lg:grid-cols-2 gap-16 items-center'>
						<motion.div
							initial={{ opacity: 0, x: -50 }}
							whileInView={{ opacity: 1, x: 0 }}
							viewport={{ once: true }}>
							<h2 className='text-4xl md:text-6xl font-bold mb-8 tracking-tight'>
								From Raw Data to
								<span className='gradient-text-accent'>
									{" "}
									Beautiful Insights
								</span>
							</h2>
							<p className='text-xl text-muted-foreground mb-10 leading-relaxed font-light'>
								Watch how VizBoard transforms your spreadsheets into
								professional, interactive dashboards in under 5 minutes.
							</p>

							<div className='space-y-6 mb-10'>
								{[
									"Automatic data cleaning and processing",
									"AI-suggested visualization recommendations",
									"Advanced customization with drag & drop",
								].map((item, index) => (
									<motion.div
										key={index}
										className='flex items-center space-x-4'
										initial={{ opacity: 0, x: -20 }}
										whileInView={{ opacity: 1, x: 0 }}
										viewport={{ once: true }}
										transition={{ delay: index * 0.1 }}>
										<CheckCircle className='h-6 w-6 text-foreground flex-shrink-0' />
										<span className='text-gray-300 font-medium'>{item}</span>
									</motion.div>
								))}
							</div>

							<Button
								variant='gradient'
								size='lg'
								className='group font-semibold'>
								<Play className='h-5 w-5 mr-2' />
								<span>Watch Full Demo</span>
								<ChevronRight className='h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform' />
							</Button>
						</motion.div>

						<motion.div
							className='relative'
							initial={{ opacity: 0, x: 50 }}
							whileInView={{ opacity: 1, x: 0 }}
							viewport={{ once: true }}>
							<Card className=''>
								<CardContent className='p-8'>
									<div className='bg-background/50 rounded-2xl p-6 mb-6 border border-white/5'>
										<div className='flex items-center justify-between mb-6'>
											<div className='text-sm text-muted-foreground font-medium'>
												Sales Dashboard - Q4 2024
											</div>
											<div className='flex space-x-2'>
												<div className='w-3 h-3 bg-red-500 rounded-full'></div>
												<div className='w-3 h-3 bg-yellow-500 rounded-full'></div>
												<div className='w-3 h-3 bg-green-500 rounded-full'></div>
											</div>
										</div>
										<div className='space-y-6'>
											<div className='flex justify-between items-center'>
												<div className='text-3xl font-bold text-foreground'>
													$247,890
												</div>
												<div className='text-green-400 text-sm font-medium bg-green-400/10 px-3 py-1 rounded-full'>
													+12.5%
												</div>
											</div>
											<div className='h-40 bg-background/30 rounded-xl flex items-end space-x-2 p-4 border border-white/5'>
												{[60, 80, 70, 90, 65, 95, 75, 85].map((height, i) => (
													<motion.div
														key={i}
														className='bg-gradient-to-t from-white to-white/60 w-8 rounded-t'
														style={{ height: `${height}%` }}
														initial={{ height: 0 }}
														whileInView={{ height: `${height}%` }}
														viewport={{ once: true }}
														transition={{ delay: i * 0.1, duration: 0.6 }}
													/>
												))}
											</div>
										</div>
									</div>
									<div className='grid grid-cols-2 gap-4'>
										<Card className='bg-background/50 border-white/5'>
											<CardContent className='p-4'>
												<div className='text-foreground text-2xl font-bold mb-1'>
													94%
												</div>
												<div className='text-muted-foreground text-sm'>
													Customer Satisfaction
												</div>
											</CardContent>
										</Card>
										<Card className='bg-background/50 border-white/5'>
											<CardContent className='p-4'>
												<div className='text-foreground text-2xl font-bold mb-1'>
													1,234
												</div>
												<div className='text-muted-foreground text-sm'>
													New Customers
												</div>
											</CardContent>
										</Card>
									</div>
								</CardContent>
							</Card>
						</motion.div>
					</div>
				</div>
			</section>

			{/* Pricing Section */}
			<section
				id='pricing'
				className='py-24 px-4 sm:px-6 lg:px-8 relative z-10'>
				<div className='max-w-7xl mx-auto'>
					<motion.div
						className='text-center mb-20'
						initial={{ opacity: 0, y: 50 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}>
						<h2 className='text-4xl md:text-6xl font-bold mb-6 tracking-tight'>
							Simple <span className='gradient-text-accent'>Pricing</span>
						</h2>
						<p className='text-xl text-muted-foreground max-w-3xl mx-auto font-light mb-8'>
							Choose the plan that fits your needs. No hidden fees, cancel
							anytime.
						</p>
						<div className='flex items-center justify-center gap-4 mb-2'>
							<span
								className={`text-sm font-medium transition-colors duration-200 ${
									billing === "monthly"
										? "text-foreground font-bold"
										: "text-muted-foreground"
								}`}>
								Monthly
							</span>
							<Tooltip>
								<TooltipTrigger asChild>
									<Switch
										checked={billing === "yearly"}
										onCheckedChange={(checked) =>
											setBilling(checked ? "yearly" : "monthly")
										}
										className='mx-2 data-[state=checked]:bg-background/10 data-[state=unchecked]:bg-background/5 border border-white/15  focus:ring-2 focus:ring-white/40 transition-colors duration-200 group-focus:ring-2 group-focus:ring-white/40'
										aria-label='Toggle yearly billing'
									/>
								</TooltipTrigger>
								<TooltipContent sideOffset={8}>
									{billing === "yearly"
										? "Switch to monthly billing"
										: "Switch to yearly billing"}
								</TooltipContent>
							</Tooltip>
							<span
								className={`text-sm font-medium transition-colors duration-200 ${
									billing === "yearly"
										? "text-foreground font-bold"
										: "text-muted-foreground"
								}`}>
								Yearly
							</span>
							<span className='ml-2 px-2 py-0.5 rounded-full bg-green-600/20 text-green-400 text-xs font-semibold hidden sm:inline-block'>
								Save 20%
							</span>
						</div>
					</motion.div>
					<motion.div
						className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8'
						initial='hidden'
						whileInView='visible'
						viewport={{ once: true }}
						variants={{
							hidden: {},
							visible: {
								transition: {
									staggerChildren: 0.15,
									delayChildren: 0.2,
								},
							},
						}}>
						{[
							{
								name: "Free",
								price: { monthly: 0, yearly: 0 } as Record<
									"monthly" | "yearly",
									number | null
								>,
								period: "mo",
								features: ["1 dashboard", "Basic charts", "Community support"],
								cta: "Get Started",
								highlight: false,
							},
							{
								name: "Pro",
								price: { monthly: 12, yearly: 115 } as Record<
									"monthly" | "yearly",
									number | null
								>, // 20% off yearly
								period: "mo",
								features: [
									"Unlimited dashboards",
									"All chart types",
									"AI insights",
									"Email support",
								],
								cta: "Start Pro",
								highlight: true,
							},
							{
								name: "Team",
								price: { monthly: 29, yearly: 275 } as Record<
									"monthly" | "yearly",
									number | null
								>, // 20% off yearly
								period: "mo",
								features: [
									"Everything in Pro",
									"Team collaboration",
									"Advanced permissions",
									"Priority support",
								],
								cta: "Start Team",
								highlight: false,
							},
							{
								name: "Company",
								price: { monthly: null, yearly: null } as Record<
									"monthly" | "yearly",
									number | null
								>,
								period: null,
								features: [
									"Custom dashboards",
									"Dedicated manager",
									"Custom integrations",
									"SLA & compliance",
								],
								cta: "Contact Us",
								highlight: false,
							},
						].map((plan) => {
							return (
								<motion.div
									key={plan.name}
									variants={{
										hidden: { opacity: 0, y: 40 },
										visible: {
											opacity: 1,
											y: 0,
											transition: {
												type: "spring",
												stiffness: 100,
												damping: 14,
											},
										},
									}}
									whileHover={{ y: -10, scale: 1.03 }}>
									<Card
										className={`h-full  transition-all duration-200 ease-out border-2 ${
											plan.highlight
												? "border-white/30 shadow-2xl scale-105"
												: "border-white/10"
										} group relative`}>
										{/* Badge for Pro plan */}
										{plan.highlight && <AnimatedBadge />}
										<CardHeader className='text-center'>
											<CardTitle className='text-2xl font-bold text-foreground mb-2'>
												{plan.name}
											</CardTitle>
											{/* Animated price */}
											{plan.price[billing] !== null ? (
												<motion.div
													key={billing + plan.name}
													initial={{ opacity: 0, y: 10 }}
													animate={{ opacity: 1, y: 0 }}
													exit={{ opacity: 0, y: -10 }}
													transition={{ duration: 0.3 }}
													className='flex justify-center items-end mb-4'>
													<span className='text-5xl font-extrabold text-foreground'>
														${plan.price[billing]}
													</span>
													<span className='text-lg text-muted-foreground font-medium ml-1'>
														/{billing === "yearly" ? "yr" : "mo"}
													</span>
												</motion.div>
											) : (
												<div className='flex justify-center items-end mb-4'>
													<span className='text-3xl font-bold text-foreground'>
														Custom
													</span>
												</div>
											)}
										</CardHeader>
										<CardContent>
											<ul className='space-y-4 mb-8'>
												{plan.features.map((feature, i) => (
													<li
														key={i}
														className='flex items-center justify-center text-gray-300'>
														<CheckCircle className='h-5 w-5 text-green-400 mr-2' />
														<span>{feature}</span>
													</li>
												))}
											</ul>
											<Button
												variant={plan.highlight ? "gradient" : "outline"}
												size='lg'
												className={`w-full group-hover:scale-105 transition-transform font-bold ${
													plan.highlight ? "text-foreground" : "text-foreground"
												} ${!plan.highlight ? "border-white/20" : ""}`}
												asChild>
												<a href='/signup'>{plan.cta}</a>
											</Button>
										</CardContent>
									</Card>
								</motion.div>
							)
						})}
					</motion.div>
				</div>
			</section>

			{/* Testimonials */}
			<section
				id='reviews'
				className='py-24 px-4 sm:px-6 lg:px-8 relative z-10'>
				<div className='max-w-7xl mx-auto'>
					<motion.div
						className='text-center mb-20'
						initial={{ opacity: 0, y: 50 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}>
						<h2 className='text-4xl md:text-6xl font-bold mb-6 tracking-tight'>
							Trusted by
							<span className='gradient-text-accent'> Industry Leaders</span>
						</h2>
					</motion.div>

					<div className='grid md:grid-cols-3 gap-8'>
						{[
							{
								name: "Sarah Johnson",
								role: "Marketing Director, TechCorp",
								content:
									"VizBoard completely transformed how we analyze data. What used to take hours now takes minutes, and the insights are crystal clear.",
								avatar: "SJ",
							},
							{
								name: "Michael Chen",
								role: "Data Analyst, StartupXYZ",
								content:
									"The AI-powered insights feature is incredible. It finds patterns in our data that we would have missed completely.",
								avatar: "MC",
							},
							{
								name: "Emily Rodriguez",
								role: "CEO, InnovateCorp",
								content:
									"ROI was immediate. Our teams spend more time analyzing and less time preparing data. A true game-changer!",
								avatar: "ER",
							},
						].map((testimonial, index) => (
							<motion.div
								key={index}
								initial={{ opacity: 0, y: 50 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ delay: index * 0.1 }}
								whileHover={{ y: -8 }}>
								<Card className='h-full glass hover: transition-all duration-300'>
									<CardHeader>
										<div className='flex space-x-1 mb-4'>
											{[...Array(5)].map((_, i) => (
												<Star
													key={i}
													className='h-4 w-4 text-foreground fill-current'
												/>
											))}
										</div>
										<CardDescription className='text-gray-300 leading-relaxed text-base'>
											{testimonial.content}
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className='flex items-center space-x-3'>
											<Avatar className='w-12 h-12'>
												<AvatarFallback className='bg-background text-foreground font-semibold'>
													{testimonial.avatar}
												</AvatarFallback>
											</Avatar>
											<div>
												<div className='font-semibold text-foreground'>
													{testimonial.name}
												</div>
												<div className='text-sm text-muted-foreground'>
													{testimonial.role}
												</div>
											</div>
										</div>
									</CardContent>
								</Card>
							</motion.div>
						))}
					</div>
				</div>
			</section>

			{/* CTA Section */}
			<section className='py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent to-white/[0.02] relative z-10'>
				<div className='max-w-4xl mx-auto text-center'>
					<motion.div
						initial={{ opacity: 0, y: 50 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}>
						<h2 className='text-4xl md:text-6xl font-bold mb-8 tracking-tight'>
							Ready to Transform Your
							<span className='gradient-text-accent'> Data?</span>
						</h2>
						<p className='text-xl text-muted-foreground mb-12 leading-relaxed font-light'>
							Join over 50,000 companies using VizBoard to make better
							data-driven decisions.
						</p>

						<div className='flex flex-col sm:flex-row gap-4 justify-center items-center'>
							<Button
								variant='gradient'
								size='xl'
								className='group font-semibold'
								asChild>
								<a href='/signup'>
									<span>Start Free Trial</span>
									<ArrowRight className='h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform' />
								</a>
							</Button>
							<div className='text-sm text-gray-500 font-medium'>
								14-day free trial • No credit card required
							</div>
						</div>
					</motion.div>
				</div>
			</section>

			{/* Footer */}
			<footer className='border-t border-white/10 py-20 px-4 sm:px-6 lg:px-8 relative z-10'>
				<div className='max-w-7xl mx-auto'>
					<div className='grid md:grid-cols-4 gap-12'>
						<div className='md:col-span-2'>
							<div className='flex items-center space-x-3 mb-6'>
								<div className='w-8 h-8 bg-background rounded-lg flex items-center justify-center'>
									<BarChart3 className='h-5 w-5 text-foreground' />
								</div>
								<span className='text-xl font-bold gradient-text'>
									VizBoard
								</span>
							</div>
							<p className='text-muted-foreground mb-8 max-w-md leading-relaxed'>
								The data visualization platform that makes analytics accessible
								to everyone, without requiring technical expertise.
							</p>
							<div className='flex space-x-4'>
								{[Twitter, Linkedin, Github, Mail].map((Icon, index) => (
									<motion.div key={index} whileHover={{ scale: 1.1, y: -2 }}>
										<Button
											variant='ghost'
											size='icon'
											className='text-muted-foreground hover:text-foreground'>
											<Icon className='h-5 w-5' />
										</Button>
									</motion.div>
								))}
							</div>
						</div>

						<div>
							<h3 className='font-semibold mb-6 text-foreground'>Product</h3>
							<ul className='space-y-3 text-muted-foreground'>
								<li>
									<a
										href='#features'
										className='hover:text-foreground transition-colors font-medium'
										onClick={(e) => handleFooterClick(e, "features")}>
										Features
									</a>
								</li>
								<li>
									<a
										href='#pricing'
										className='hover:text-foreground transition-colors font-medium'
										onClick={(e) => handleFooterClick(e, "pricing")}>
										Pricing
									</a>
								</li>
								<li>
									<a
										href='#'
										className='hover:text-foreground transition-colors font-medium'>
										API
									</a>
								</li>
								<li>
									<a
										href='#'
										className='hover:text-foreground transition-colors font-medium'>
										Integrations
									</a>
								</li>
							</ul>
						</div>

						<div>
							<h3 className='font-semibold mb-6 text-foreground'>Support</h3>
							<ul className='space-y-3 text-muted-foreground'>
								<li>
									<a
										href='#'
										className='hover:text-foreground transition-colors font-medium'>
										Documentation
									</a>
								</li>
								<li>
									<a
										href='#'
										className='hover:text-foreground transition-colors font-medium'>
										Tutorials
									</a>
								</li>
								<li>
									<a
										href='#'
										className='hover:text-foreground transition-colors font-medium'>
										Contact
									</a>
								</li>
								<li>
									<a
										href='#'
										className='hover:text-foreground transition-colors font-medium'>
										Community
									</a>
								</li>
							</ul>
						</div>
					</div>

					<Separator className='my-12' />

					<div className='flex flex-col md:flex-row justify-between items-center'>
						<div className='text-gray-500 text-sm font-medium'>
							© 2025 VizBoard. All rights reserved.
						</div>
						<div className='flex space-x-8 text-sm text-gray-500 mt-4 md:mt-0'>
							<a
								href='#'
								className='hover:text-foreground transition-colors font-medium'>
								Privacy
							</a>
							<a
								href='#'
								className='hover:text-foreground transition-colors font-medium'>
								Terms
							</a>
							<a
								href='#'
								className='hover:text-foreground transition-colors font-medium'>
								Cookies
							</a>
						</div>
					</div>
				</div>
			</footer>
		</div>
	)
}

// AnimatedBadge component for the Pro plan badge
function AnimatedBadge() {
	const controls = useAnimation()
	useEffect(() => {
		async function sequence() {
			await controls.start({
				scale: [0.7, 1.15, 1],
				opacity: [0, 1, 1],
				y: [-16, 0, 0],
				transition: { type: "tween", duration: 0.7, ease: "easeInOut" },
			})
			controls.start({
				y: [0, -6, 0],
				scale: [1, 1.06, 1],
				transition: {
					duration: 2,
					repeat: Infinity,
					repeatType: "loop",
					ease: "easeInOut",
					type: "tween",
				},
			})
		}
		sequence()
	}, [controls])
	return (
		<motion.div
			className='absolute -top-4 left-1/2 -translate-x-1/2 z-10'
			initial={{ scale: 0.7, opacity: 0, y: -16 }}
			animate={controls}>
			<span
				className='px-3 py-1 rounded-full  border border-white/15 shadow-xl text-xs font-bold'
				style={{
					backdropFilter: "blur(20px)",
					WebkitBackdropFilter: "blur(20px)",
					background: "rgba(255,255,255,0.07)",
				}}>
				<span className='gradient-text-accent'>Most Popular</span>
			</span>
		</motion.div>
	)
}

export default App

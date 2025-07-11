import Link from "next/link"
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "../ui/card"
import { OAuths } from "./oAuths"
import { useLanguage } from "@/contexts/language-context"
import { VizboardLogo } from "@/../public/vizboard-logo"

interface CardWrapperProps {
	title: string
	subtitle: string
	formsubtitle: string
	backButtonHref: string
	backButtonLabel: string
	backText: string
	children: React.ReactNode
}

export const CardWrapper = ({
	title,
	subtitle,
	formsubtitle,
	backButtonHref,
	backButtonLabel,
	backText,
	children,
}: CardWrapperProps) => {
	const { t } = useLanguage()

	return (
		<>
			<div className='w-[170px] mx-auto '>
				<Link href='/'>
					<VizboardLogo />
				</Link>
			</div>
			<Card className='mb-6'>
				<CardHeader className='text-center'>
					<CardTitle className='text-xl'>{t(title)}</CardTitle>
					<CardDescription>{t(subtitle)}</CardDescription>
				</CardHeader>
				<CardContent>
					<OAuths formsubtitle={t(formsubtitle)} />
					{children}
				</CardContent>
				<CardFooter className='flex justify-center'>
					<div className='text-sm'>
						{t(backText)}{" "}
						<Link
							href={backButtonHref}
							className='underline underline-offset-4'>
							{t(backButtonLabel)}
						</Link>
					</div>
				</CardFooter>
			</Card>
			<div className='text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4'>
				{t("by_clicking_continue_agree")}
				<a href='#' className='ml-1'>
					{t("terms_of_service")}
				</a>{" "}
				{t("and")} <a href='#'>{t("privacy_policy")}</a>.
			</div>
		</>
	)
}

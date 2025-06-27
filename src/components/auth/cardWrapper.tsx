import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card"
import { OAuths } from "./oAuths"
import { useLanguage } from "@/contexts/language-context"

interface CardWrapperProps {
  title: string
  subtitle: string
  formsubtitle: string
  backButtonHref: string
  backButtonLabel: string
  backText: string
  children: React.ReactNode
}

export const CardWrapper = ({title, subtitle, formsubtitle, backButtonHref, backButtonLabel, backText, children}: CardWrapperProps) => {
  const { t } = useLanguage();

  return (
    <>
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>
            {subtitle}
          </CardDescription>
      </CardHeader>
      <CardContent>
        <OAuths formsubtitle={formsubtitle}/>
        {children}
      </CardContent>
      <CardFooter className="flex justify-center">
        <div className="text-sm">
          {backText} {" "}
          <Link href={backButtonHref} className="underline underline-offset-4">
            {backButtonLabel}
          </Link>
        </div>
      </CardFooter>
    </Card>
    <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
      By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
      and <a href="#">Privacy Policy</a>.
    </div>
    </>
  )
}

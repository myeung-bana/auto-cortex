import Link from "next/link"
import { redirect } from "next/navigation"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@autocore/ui"
import { ArrowLeft } from "lucide-react"
import { FirstPasswordForm } from "@/components/auth/first-password-form"
import { ROUTES } from "@/lib/constants/routes"
import { readInvitedSession } from "@/lib/session/tokens"

export const dynamic = "force-dynamic"

/** First sign-in of an invited person. The login form sends them here. */
export default async function NewPasswordPage() {
  if (!(await readInvitedSession())) redirect(ROUTES.login)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>
          You signed in with a temporary password. Choose your own to finish setting up your
          account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FirstPasswordForm />
        <Button asChild variant="outline" className="w-full">
          <Link href={ROUTES.login}>
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

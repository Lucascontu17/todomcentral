import { SignIn } from '@clerk/clerk-react'

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <SignIn routing="path" path="/login" afterSignInUrl="/" />
    </main>
  )
}


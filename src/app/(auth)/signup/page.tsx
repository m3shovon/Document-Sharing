import SignupForm from '../../../components/Auth/SignupForm'

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="w-full max-w-md p-8">
        <SignupForm />
      </div>
    </div>
  )
}
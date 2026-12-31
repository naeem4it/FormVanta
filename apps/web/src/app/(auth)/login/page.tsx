import { GoogleButton } from "../GoogleButton";
import { LoginForm } from "../AuthForms";

export const metadata = { title: "Log in" };

const OAUTH_ERRORS: Record<string, string> = {
  oauth_state: "Google sign-in expired. Please try again.",
  oauth_failed: "Google sign-in failed. Please try again.",
  suspended: "This account has been suspended. Please contact support.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Welcome back</h1>
      <p className="mb-8 mt-2 text-muted">Log in to manage your forms and submissions.</p>
      <GoogleButton label="Continue with Google" />
      <LoginForm next={next} oauthError={error ? OAUTH_ERRORS[error] : undefined} />
    </>
  );
}

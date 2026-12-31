import { GoogleButton } from "../GoogleButton";
import { RegisterForm } from "../AuthForms";

export const metadata = { title: "Sign up" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Create your free account</h1>
      <p className="mb-8 mt-2 text-muted">5 forms, 100 monthly submissions — free forever.</p>
      <GoogleButton label="Sign up with Google" />
      <RegisterForm />
    </>
  );
}

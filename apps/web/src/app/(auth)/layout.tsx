import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="FormVanta home">
          <Logo />
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <div className="bg-grid absolute inset-0 opacity-40" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/40 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
        <div className="relative flex h-full flex-col justify-center px-16 text-white">
          <h2 className="font-display text-4xl font-extrabold leading-tight">
            Collect data.
            <br />
            Automate the rest.
          </h2>
          <ul className="mt-8 space-y-4 text-white/80">
            {["Drag-and-drop builder with 30+ elements", "Conditional logic & calculations", "Tables, inbox and analytics for every form", "Payments, e-signatures and approvals"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-accent" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

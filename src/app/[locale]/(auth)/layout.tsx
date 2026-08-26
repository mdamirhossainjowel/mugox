import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/shared/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden px-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 animate-drift opacity-40 [background:radial-gradient(60%_50%_at_20%_20%,color-mix(in_oklab,var(--color-accent)_35%,transparent),transparent),radial-gradient(50%_40%_at_85%_75%,color-mix(in_oklab,var(--color-accent-2)_28%,transparent),transparent)]"
      />
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center">
          <Logo />
        </Link>
        <div className="glass-panel rounded-2xl p-8 shadow-ambient">{children}</div>
      </div>
    </div>
  );
}

import type { ComponentPropsWithoutRef } from "react";
import { Link } from "@/i18n/navigation";

type NavLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  /** Own-subdomain / off-site link: plain <a>, no locale prefix. */
  external?: boolean;
};

/** One link component for nav items that may or may not leave this site. */
export function NavLink({ href, external, children, ...rest }: NavLinkProps) {
  if (external) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...rest}>
      {children}
    </Link>
  );
}

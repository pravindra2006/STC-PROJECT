import type { AnchorHTMLAttributes, ReactNode, Ref } from "react";
import { Link } from "react-router";

interface StoreLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  children: ReactNode;
  ref?: Ref<HTMLAnchorElement>;
}

/** Uses React Router for app-internal routes and native anchors for external URLs. */
export function StoreLink({ href, children, ...rest }: StoreLinkProps) {
  if (href.startsWith("/")) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

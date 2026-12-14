import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function StarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M12 2.8l2.8 6 6.5.6-4.9 4.3 1.5 6.4L12 16.8 6.1 20.1l1.5-6.4-4.9-4.3 6.5-.6z" />
    </svg>
  );
}

export function CaretIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 10 6" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M9.354.646a.5.5 0 0 0-.708 0L5 4.293 1.354.646a.5.5 0 0 0-.708.708l4 4a.5.5 0 0 0 .708 0l4-4a.5.5 0 0 0 0-.708"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function BackArrowIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
    </svg>
  );
}

export function TruckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M2 6h11v10H2zM13 9h4l3 3.5V16h-7" />
      <circle cx="6" cy="17.5" r="1.8" />
      <circle cx="16.5" cy="17.5" r="1.8" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </svg>
  );
}

export function BagIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M5 8h14l-1 13H6L5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  );
}

export function MobileMenuIcon(props: IconProps) {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#85561a"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 6.800c2.700-1.100 5.300-.9 8 0s5.300 1.100 8 0M4 12.300c2.700-1.100 5.300-.9 8 0s5.300 1.100 8 0M4 17.800c2.700-1.100 5.300-.9 8 0s5.300 1.100 8 0" />
    </svg>
  );
}

export function MobileSearchIcon(props: IconProps) {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#85561a"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M10.600 4.200c3.700-.1 6.500 2.700 6.500 6.300 0 3.700-2.800 6.500-6.500 6.500s-6.400-2.800-6.400-6.400 2.700-6.300 6.400-6.400zM15.300 15.400c1.900.8 3.500 2.300 4.700 4.500" />
    </svg>
  );
}

export function MobileTruckIcon(props: IconProps) {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#85561a"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M5.100 17.200c-1.900 0-2.700-.6-2.700-2.300V8.700c0-1.800.8-2.600 2.600-2.600h6c1.800 0 2.600.8 2.600 2.600v8.500M9.500 17.300c1.700.2 3.400.2 5.200 0M13.600 9.800h2.600c1.300 0 2.100.5 2.800 1.600l1.700 2.500c.8 1.300.7 3.300-1.500 3.300" />
      <circle cx="7.300" cy="17.300" r="2.100" />
      <circle cx="16.900" cy="17.300" r="2.100" />
    </svg>
  );
}

export function MobileCartIcon(props: IconProps) {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#85561a"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.300 8.600h11.400c.9 0 1.500.6 1.600 1.500l.9 8.200c.2 1.700-.8 2.700-2.400 2.700H6.200c-1.600 0-2.600-1-2.400-2.700l.9-8.200c.1-.9.700-1.500 1.600-1.500z" />
      <path d="M8.400 11.600V7.200C8.400 4.700 9.900 3 12 3s3.600 1.700 3.600 4.200v4.400" />
    </svg>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M4 20l1.2-3.6A8 8 0 1 1 8 19z" />
      <path d="M9 9.5c.3 2 2.3 4.2 4.6 4.8l1.2-1.1 1.7.8-.4 1.4c-3.6.4-7.4-3.3-7.2-6.9l1.4-.4.8 1.7z" />
    </svg>
  );
}

export function FooterWhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M4 20l1.2-3.6A8 8 0 1 1 8 19z" />
      <path d="M9 8.5c0 3.5 2.5 6.5 6.3 6.6l.9-1.5-1.8-.9-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-.9-1.8-1.5.8" />
    </svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </svg>
  );
}

export function GiftIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M4 12h16v8H4zM3 8h18v4H3zM12 8v12" />
      <path d="M12 8c-2-3-6-3-6-1s3 1 6 1c3 0 6 1 6-1s-4-2-6 1" />
    </svg>
  );
}

export function BoxIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M3 8l9-4 9 4v8l-9 4-9-4z" />
      <path d="M3 8l9 4 9-4M12 12v8" />
    </svg>
  );
}

export function CardIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18M15 15h3" />
    </svg>
  );
}

export function SwapIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M4 9h14l-3-3M20 15H6l3 3" />
    </svg>
  );
}

export function HouseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M3 11l9-7 9 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6" />
    </svg>
  );
}

export function TagIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="8.5" r="1.3" />
    </svg>
  );
}

export function ShieldWarnIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M12 3l8 3v5.5c0 4.6-3.3 8-8 9.5-4.7-1.5-8-4.9-8-9.5V6z" />
      <path d="M12 8v5M12 16v.1" />
    </svg>
  );
}

export function IndiaFlagIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8" stroke="#85561A" />
      <path d="M5 9h14" stroke="#F39C33" strokeWidth="3" />
      <path d="M5 15h14" stroke="#2E8B3A" strokeWidth="3" />
      <circle cx="12" cy="12" r="1.5" stroke="#1F3D8A" strokeWidth="1" />
    </svg>
  );
}

export function SocialIcon({
  name,
  ...props
}: IconProps & {
  name: "instagram" | "facebook" | "youtube" | "linkedin" | "pinterest";
}) {
  switch (name) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
          <rect x="4" y="4" width="16" height="16" rx="5" />
          <circle cx="12" cy="12" r="3.6" />
          <circle cx="16.8" cy="7.2" r=".6" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
          <path d="M14 21v-7.5h2.6l.4-3H14V8.8c0-.9.3-1.5 1.6-1.5H17V4.6A19 19 0 0 0 14.8 4.5c-2.2 0-3.8 1.3-3.8 3.8v2.2H8.5v3H11V21" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
          <rect x="3" y="6" width="18" height="12" rx="4" />
          <path d="M10.5 9.5v5l4-2.5z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13.5c0-2 1.2-3 2.6-3s2.4 1 2.4 3V17" />
        </svg>
      );
    case "pinterest":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M10.5 20.5l2-8.5M12.6 12.2c-.6-2 .4-4.2 2.4-4.2 1.7 0 2.6 1.3 2.6 2.9 0 2.6-1.4 4.6-3.3 4.6-1 0-1.6-.6-1.5-1.5" />
        </svg>
      );
  }
}

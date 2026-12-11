import type { SVGProps } from "react";
import type { AdminIconName } from "../navigation";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function SvgBase({ size = 18, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function AdminNavIcon({
  name,
  size = 17,
}: {
  name: AdminIconName;
  size?: number;
}) {
  switch (name) {
    case "catalog":
    case "products":
      return (
        <SvgBase size={size}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </SvgBase>
      );
    case "categories":
      return (
        <SvgBase size={size}>
          <rect width="7" height="7" x="3" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="14" rx="1" />
          <rect width="7" height="7" x="3" y="14" rx="1" />
        </SvgBase>
      );
    case "collections":
      return (
        <SvgBase size={size}>
          <path d="m12 3 9 4.5-9 4.5-9-4.5Z" />
          <path d="m3 12 9 4.5 9-4.5" />
          <path d="m3 16.5 9 4.5 9-4.5" />
        </SvgBase>
      );
    case "options":
      return (
        <SvgBase size={size}>
          <line x1="4" x2="20" y1="6" y2="6" />
          <line x1="4" x2="20" y1="12" y2="12" />
          <line x1="4" x2="20" y1="18" y2="18" />
          <circle cx="9" cy="6" r="2" fill="currentColor" />
          <circle cx="15" cy="12" r="2" fill="currentColor" />
          <circle cx="11" cy="18" r="2" fill="currentColor" />
        </SvgBase>
      );
    case "offers":
      return (
        <SvgBase size={size}>
          <path d="M20 12v10H4V12" />
          <rect width="20" height="5" x="2" y="7" rx="1" />
          <path d="M12 22V7" />
          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7Z" />
          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7Z" />
        </SvgBase>
      );
    case "storefront":
    case "pages":
      return (
        <SvgBase size={size}>
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="M3 9h18" />
          <path d="M9 21V9" />
        </SvgBase>
      );
    case "carousel":
      return (
        <SvgBase size={size}>
          <rect width="18" height="14" x="3" y="5" rx="2" />
          <circle cx="8.5" cy="10.5" r="1.5" />
          <path d="m21 15-4.5-4.5a2 2 0 0 0-2.8 0L7 17" />
        </SvgBase>
      );
    case "navigation":
      return (
        <SvgBase size={size}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </SvgBase>
      );
    case "announcements":
      return (
        <SvgBase size={size}>
          <path d="m3 11 18-5v12L3 14v-3Z" />
          <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
        </SvgBase>
      );
    case "trustSocial":
      return (
        <SvgBase size={size}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </SvgBase>
      );
    case "community":
    case "reviews":
      return (
        <SvgBase size={size}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </SvgBase>
      );
    case "faqs":
      return (
        <SvgBase size={size}>
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <path d="M12 17h.01" />
        </SvgBase>
      );
    case "system":
    case "settings":
      return (
        <SvgBase size={size}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
        </SvgBase>
      );
    case "users":
      return (
        <SvgBase size={size}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </SvgBase>
      );
  }
}

export function SearchGlassIcon({ size = 15 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </SvgBase>
  );
}

export function ChevronDownIcon({ size = 14 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <path d="m6 9 6 6 6-6" />
    </SvgBase>
  );
}

export function AnglesLeftIcon({ size = 15 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <path d="m11 17-5-5 5-5" />
      <path d="m18 17-5-5 5-5" />
    </SvgBase>
  );
}

export function AnglesRightIcon({ size = 15 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <path d="m6 17 5-5-5-5" />
      <path d="m13 17 5-5-5-5" />
    </SvgBase>
  );
}

export function MenuBarsIcon({ size = 18 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </SvgBase>
  );
}

export function LayoutSwitchIcon({
  toTopBar,
  size = 15,
}: {
  toTopBar: boolean;
  size?: number;
}) {
  return toTopBar ? (
    <SvgBase size={size}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M3 9h18" />
    </SvgBase>
  ) : (
    <SvgBase size={size}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
    </SvgBase>
  );
}

export function UploadCloudIcon({ size = 18 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </SvgBase>
  );
}

export function ImagePlaceholderIcon({ size = 20 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </SvgBase>
  );
}

export function PlusIcon({ size = 15 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </SvgBase>
  );
}

export function CopyIcon({ size = 14 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </SvgBase>
  );
}

export function TrashIcon({ size = 14 }: { size?: number }) {
  return (
    <SvgBase size={size}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </SvgBase>
  );
}

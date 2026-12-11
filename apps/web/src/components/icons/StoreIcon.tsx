import type { SVGProps } from "react";

export interface StoreIconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: string | null | undefined;
  size?: number;
}

function normalizeIconKey(raw: string | null | undefined): string {
  return (raw ?? "").trim().toLowerCase();
}

export function StoreIcon({ name, size, ...props }: StoreIconProps) {
  const key = normalizeIconKey(name);
  const sizeProps = size ? { width: size, height: size } : {};

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...sizeProps}
      {...props}
    >
      {renderIconPaths(key)}
    </svg>
  );
}

function renderIconPaths(key: string) {
  switch (key) {
    case "bambooless":
      return (
        <>
          <path d="M16 29V13" />
          <path d="M16 10c-2-2 2-3 0-5" />
          <path d="M10 29h12" />
        </>
      );
    case "charcoal":
      return (
        <>
          <path d="M16 6l7 18H9z" />
          <path d="M7 27h18" />
        </>
      );
    case "ifra":
      return (
        <>
          <path d="M16 4c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z" />
          <path d="M13 19l2 2 4-4" />
        </>
      );
    case "sundried":
      return (
        <>
          <circle cx="16" cy="16" r="5.5" />
          <path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" />
        </>
      );
    case "alcohol":
    case "leaf":
      return (
        <>
          <path d="M7 25C7 14 14 7 26 6c-1 12-8 19-19 19z" />
          <path d="M7 25l9-9" />
        </>
      );
    case "cup":
      return (
        <>
          <path d="M7 13h18l-2 11H9z" />
          <path d="M5 13h22" />
          <path d="M13 9c0-2 3-2 3-5M18 9c0-2 2-2 2-4" />
        </>
      );
    case "stand":
      return (
        <>
          <path d="M4 18h24c0 5-5 8-12 8S4 23 4 18z" />
          <path d="M16 18V4" />
          <path d="M14 5c0-2 2-3 2-3s2 1 2 3" />
        </>
      );
    case "plate":
      return (
        <>
          <path d="M4 20h24c0 5-5 8-12 8S4 25 4 20z" />
          <path d="M16 20V4" />
        </>
      );
    case "flame":
      return (
        <>
          <path d="M16 29c-5 0-8-3.5-8-8 0-5 4-7 5-12 3 2 3 5 3 5s1.5-3 4-5c2 4 4 7 4 12 0 4.5-3 8-8 8z" />
          <path d="M16 29c-2 0-3.5-1.5-3.5-3.5S14 22 16 20c2 2 3.5 3.5 3.5 5.5S18 29 16 29z" />
        </>
      );
    case "sit":
      return (
        <>
          <circle cx="16" cy="7" r="3" />
          <path d="M16 11v8M10 15l6 4 6-4" />
          <path d="M5 26c3-4 7-5 11-5s8 1 11 5z" />
        </>
      );
    case "clock":
      return (
        <>
          <circle cx="16" cy="17" r="11" />
          <path d="M16 11v6l4 3M13 3h6" />
        </>
      );
    case "nocoal":
    case "no-coal":
      return (
        <>
          <circle cx="16" cy="16" r="12" />
          <path d="M7.5 24.5 24.5 7.5" />
        </>
      );
    case "shipping":
    case "truck":
      return (
        <>
          <path d="M4 9h15v13H4z" />
          <path d="M19 13h5l4 4v5h-9" />
          <circle cx="9" cy="24" r="2.2" />
          <circle cx="23" cy="24" r="2.2" />
        </>
      );
    case "box":
      return (
        <>
          <path d="M16 4 27 9.5 16 15 5 9.5 16 4z" />
          <path d="M5 9.5v13L16 28l11-5.5v-13" />
          <path d="M16 15v13" />
        </>
      );
    case "gift":
      return (
        <>
          <path d="M26 15v12H6V15" />
          <rect width="24" height="6" x="4" y="9" rx="1.5" />
          <path d="M16 27V9" />
          <path d="M16 9H10.5a3 3 0 0 1 0-6C15 3 16 9 16 9z" />
          <path d="M16 9h5.5a3 3 0 0 0 0-6C17 3 16 9 16 9z" />
        </>
      );
    case "shield":
      return (
        <>
          <path d="M16 29s10-5 10-13V7l-10-4-10 4v9c0 8 10 13 10 13z" />
          <path d="m12 16 3 3 5-6" />
        </>
      );
    case "swap":
      return (
        <>
          <path d="M6 15a10 10 0 0 1 18-6" />
          <path d="M20 9h4V5" />
          <path d="M26 17a10 10 0 0 1-18 6" />
          <path d="M12 23H8v4" />
        </>
      );
    case "lock":
      return (
        <>
          <rect width="18" height="13" x="7" y="14" rx="2.5" />
          <path d="M11 14v-3.5a5 5 0 0 1 10 0V14" />
        </>
      );
    case "whatsapp":
      return (
        <>
          <path d="M16 4a11 11 0 0 0-9.6 16.4L5 27l6.8-1.4A11 11 0 1 0 16 4z" />
          <path d="M12.5 11.8c.4-.5.9-.4 1.3.1l1.2 1.8c.2.4.1.9-.3 1.2l-.7.6a6.5 6.5 0 0 0 2.7 2.7l.6-.7c.3-.4.8-.5 1.2-.3l1.8 1.2c.5.4.6.9.1 1.3-1 1-2.5 1.2-3.9.5-2.7-1.4-4.9-3.6-6.3-6.3-.7-1.4-.5-2.9.5-3.9z" />
        </>
      );
    case "star":
      return (
        <path d="M16 4.5l3.5 7.4 8.2.8-6.1 5.4 1.8 8-7.4-4.2-7.4 4.2 1.8-8-6.1-5.4 8.2-.8z" />
      );
    case "spark":
      return <path d="M16 3l2.6 8.4L27 14l-8.4 2.6L16 25l-2.6-8.4L5 14l8.4-2.6z" />;
    case "tag":
      return (
        <>
          <path d="M15.5 4H6v9.5L17.5 25a2.1 2.1 0 0 0 3 0l6.5-6.5a2.1 2.1 0 0 0 0-3z" />
          <circle cx="10.5" cy="8.5" r="1.5" fill="currentColor" />
        </>
      );
    case "heart":
      return (
        <path d="M16 27.5s-10-6.2-10-13.5a5.8 5.8 0 0 1 10-3.9A5.8 5.8 0 0 1 26 14c0 7.3-10 13.5-10 13.5z" />
      );
    case "bag":
      return (
        <>
          <path d="M7 11h18l-1.5 16h-15L7 11z" />
          <path d="M12 11V9a4 4 0 0 1 8 0v2" />
        </>
      );
    case "arrow-right":
      return <path d="M6 16h20M18 8l8 8-8 8" />;
    case "check":
    case "step":
    default:
      return (
        <>
          <circle cx="16" cy="16" r="11" />
          <path d="m11.5 16 3.2 3.2 5.8-6.4" />
        </>
      );
  }
}

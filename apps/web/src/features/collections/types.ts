export interface CollectionItem {
  id: string;
  title: string;
  href: string;
  image: string | null;
  alt: string | null;
  width?: number;
  height?: number;
}

export interface CollectionPageLink {
  label: string;
  page: number;
  href?: string;
  isCurrent?: boolean;
}

export interface CollectionsFooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface CollectionsFooterColumn {
  id: string;
  title: string;
  links: readonly CollectionsFooterLink[];
}

export interface CollectionsSocialLink {
  name: "Instagram" | "Facebook" | "LinkedIn" | "Pinterest" | "YouTube";
  href: string;
}

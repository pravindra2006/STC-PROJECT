import type { AdminCatalogFocus, AdminTabId } from "./navigation";

export interface AdminTabFeedbackProps {
  showAlert: (message: string, title?: string) => void;
  showConfirm: (message: string, onConfirm: () => void, title?: string) => void;
  onNavigateTab?: (tab: AdminTabId, focus?: AdminCatalogFocus) => void;
}

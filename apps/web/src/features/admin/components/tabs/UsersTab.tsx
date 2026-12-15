import { formatDate, ROLES, type Role } from "@repo/shared";
import { useMemo, useState } from "react";
import { useCurrentUser } from "@/features/auth";
import { toAdminErrorMessage, useAdminUsers, useUpdateAdminUserRole } from "../../api";
import type { AdminTabFeedbackProps } from "../../types";
import {
  AdminEmptyState,
  AdminQueryError,
  adminSharedStyles as styles,
  AdminTabHeader,
  AdminTableSkeleton,
} from "../shared";

export function UsersTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const { user: currentUser } = useCurrentUser();
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminUsers();
  const roleMutation = useUpdateAdminUserRole();
  const [search, setSearch] = useState("");

  const users = useMemo(() => {
    const list = data?.items ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  }, [data?.items, search]);

  const handleRoleChange = (userId: string, name: string, nextRole: Role) => {
    if (currentUser?.id === userId && nextRole !== "ADMIN") {
      showAlert("You cannot remove your own store administrator access.", "Protected Action");
      return;
    }

    const readableRole = nextRole === "ADMIN" ? "Admin" : "Customer";
    showConfirm(
      `Change ${name}'s access level to ${readableRole}?`,
      () => {
        void roleMutation
          .mutateAsync({ id: userId, role: nextRole })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Update Failed"));
      },
      "Update Access",
    );
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <AdminTabHeader
        title="Team & Customers"
        description="View registered customer accounts and grant Admin access to trusted team members."
      />

      {isError ? (
        <AdminQueryError
          title="Could not load team & customer accounts"
          description={toAdminErrorMessage(error)}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      ) : null}

      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.searchInput}
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <AdminTableSkeleton
                  rows={4}
                  columns={["title", "text", "badge", "text"]}
                />
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <AdminEmptyState title="No users found" />
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      {currentUser?.id === u.id ? (
                        <span className={styles.badge} style={{ marginLeft: 8 }}>
                          You
                        </span>
                      ) : null}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        className={styles.select}
                        style={{ width: 120 }}
                        value={u.role}
                        disabled={roleMutation.isPending}
                        onChange={(e) =>
                          handleRoleChange(u.id, u.name, e.target.value as Role)
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r === "ADMIN" ? "Admin" : "Customer"}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{formatDate(u.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { formatDate, ROLES, type AdminUser } from "@repo/shared";
import clsx from "clsx";
import { useMemo, useState } from "react";
import { useCurrentUser } from "@/features/auth";
import { toAdminErrorMessage, useAdminUsers, useUserMutations } from "../../api";
import { useDebounce } from "../../hooks/useDebounce";
import type { AdminTabFeedbackProps } from "../../types";
import {
  AdminEmptyState,
  AdminPaginationBar,
  AdminSectionGuide,
  AdminTabHeader,
  AdminTableSkeleton,
  adminSharedStyles as s,
} from "../shared";

type RoleValue = (typeof ROLES)[number];

export function UsersTab({ showAlert, showConfirm }: AdminTabFeedbackProps) {
  const { user: currentUser } = useCurrentUser();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [roleFilter, setRoleFilter] = useState<"" | RoleValue>("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminUsers({
    page,
    limit: 12,
    search: debouncedSearch || undefined,
    role: roleFilter || undefined,
  });

  const { updateRole } = useUserMutations();
  const users = useMemo(() => data?.items ?? [], [data?.items]);
  const meta = data?.meta ?? null;

  const handleToggleRole = (targetUser: AdminUser) => {
    const nextRole: RoleValue = targetUser.role === "ADMIN" ? "USER" : "ADMIN";
    const actionLabel =
      nextRole === "ADMIN" ? "Promote to Admin" : "Demote to Standard User";

    showConfirm(
      `${actionLabel}: change "${targetUser.name}" (${targetUser.email}) from ${targetUser.role} to ${nextRole}?`,
      () => {
        void updateRole
          .mutateAsync({ id: targetUser.id, role: nextRole })
          .catch((err) => showAlert(toAdminErrorMessage(err), "Role update blocked"));
      },
      actionLabel,
    );
  };

  return (
    <div className={s.tabContainer}>
      <AdminTabHeader
        title="Users & Admin Roles"
        description="View registered accounts and manage ADMIN privileges. Self-demotion and removing the final admin are blocked automatically."
      />

      <AdminSectionGuide
        title="Account Roles & Safety Guardrails"
        summary="Accounts with ADMIN access can sign in to this dashboard. Standard USER accounts can only shop on the storefront."
        steps={[
          "Promote trusted teammates to ADMIN once they have created an account.",
          "Your own account and the final remaining Admin account are protected against accidental demotion.",
        ]}
      />

      <div className={s.controlBar}>
        <input
          type="search"
          className={s.searchInput}
          placeholder="Search user name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={s.selectFilter}
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as "" | RoleValue);
            setPage(1);
          }}
        >
          <option value="">All Roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className={s.tableContainer}>
        {isLoading ? (
          <table className={s.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Verified</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <AdminTableSkeleton
                rows={5}
                columns={["text", "text", "badge", "badge", "text", "actions"]}
              />
            </tbody>
          </table>
        ) : users.length === 0 ? (
          <AdminEmptyState
            title="No users found"
            description="No user accounts match your current search or role filter."
          />
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Verified</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = currentUser?.id === u.id;
                const isAdmin = u.role === "ADMIN";
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      {isSelf ? (
                        <span
                          className={clsx(s.badge, s.badgeGold)}
                          style={{ marginLeft: "0.45rem" }}
                        >
                          You
                        </span>
                      ) : null}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span
                        className={clsx(
                          s.badge,
                          u.emailVerified ? s.badgeSuccess : s.badgeWarning,
                        )}
                      >
                        {u.emailVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={clsx(s.badge, isAdmin ? s.badgeGold : s.badgeSuccess)}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={s.fieldHint}>{formatDate(u.createdAt)}</span>
                    </td>
                    <td>
                      <div className={s.actionGroup}>
                        <button
                          type="button"
                          className={clsx(s.btnAction, isAdmin ? s.btnDelete : s.btnEdit)}
                          disabled={isSelf || updateRole.isPending}
                          title={
                            isSelf
                              ? "You cannot change your own admin role"
                              : isAdmin
                                ? "Demote to USER"
                                : "Promote to ADMIN"
                          }
                          onClick={() => handleToggleRole(u)}
                        >
                          {isSelf
                            ? "Current Admin"
                            : isAdmin
                              ? "Demote to User"
                              : "Promote to Admin"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {meta ? (
        <AdminPaginationBar
          total={meta.total}
          page={meta.page}
          limit={meta.limit}
          onChange={setPage}
        />
      ) : null}
    </div>
  );
}

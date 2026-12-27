"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import {
  useAdminUsers,
  useChangeOwnPassword,
  useCreateAdminUser,
  useResetAdminUserPassword,
  useUpdateAdminUser,
} from "@/lib/hooks/api/adminUsers";
import type { AdminUser } from "@/lib/types/adminAuthTypes";
import type {
  StaffUser,
  StaffUserUpdatePayload,
} from "@/lib/types/adminUsersTypes";
import {
  changeOwnPasswordSchema,
  createAdminUserSchema,
  editAdminUserSchema,
  resetOperatorPasswordSchema,
  type ChangeOwnPasswordFormValues,
  type CreateAdminUserFormValues,
  type EditAdminUserFormValues,
  type ResetOperatorPasswordFormValues,
} from "@/lib/validation/adminUsersSchemas";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  operator: "Operator",
};

const ROLE_FILTER_ITEMS: Record<string, string> = {
  all: "All roles",
  super_admin: "Super Admin",
  admin: "Admin",
  operator: "Operator",
};

const STAFF_STATUS_FILTER_ITEMS: Record<
  "all" | "active" | "inactive",
  string
> = {
  all: "All statuses",
  active: "Active only",
  inactive: "Disabled only",
};

function CreateStaffUserCard({
  canManageAdmins,
  saving,
  onSubmit,
  onCancel,
}: {
  canManageAdmins: boolean;
  saving: boolean;
  onSubmit: (values: CreateAdminUserFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateAdminUserFormValues>({
    resolver: zodResolver(createAdminUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "operator",
    },
  });

  const selectedRole = useWatch({ control, name: "role" }) ?? "operator";
  const roleItems = canManageAdmins
    ? [
        { value: "operator", label: "Operator" },
        { value: "admin", label: "Admin" },
      ]
    : [{ value: "operator", label: "Operator" }];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Staff Account</CardTitle>
        <CardDescription>
          {canManageAdmins
            ? "Create an Admin or Operator account."
            : "You can create Operator accounts."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="staff-create-name">Full Name</Label>
              <Input
                id="staff-create-name"
                placeholder="e.g. Nadia Rahman"
                disabled={saving}
                {...register("name")}
              />
              {errors.name?.message ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-create-email">Email</Label>
              <Input
                id="staff-create-email"
                type="email"
                placeholder="staff@aethertech.com.bd"
                disabled={saving}
                {...register("email")}
              />
              {errors.email?.message ? (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-create-password">Temporary Password</Label>
              <Input
                id="staff-create-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                disabled={saving}
                {...register("password")}
              />
              {errors.password?.message ? (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="staff-create-role">Role</Label>
              <Select
                value={selectedRole}
                items={roleItems}
                disabled={saving || !canManageAdmins}
                onValueChange={(value) => {
                  if (value === "operator" || value === "admin") {
                    setValue("role", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }
                }}
              >
                <SelectTrigger
                  id="staff-create-role"
                  aria-invalid={Boolean(errors.role)}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roleItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.role?.message ? (
                <p className="text-xs text-destructive">{errors.role.message}</p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Creating..." : "Create Staff User"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function EditStaffUserCard({
  user,
  currentAdminId,
  canManageAdmins,
  saving,
  onSubmit,
  onCancel,
}: {
  user: StaffUser;
  currentAdminId: number;
  canManageAdmins: boolean;
  saving: boolean;
  onSubmit: (values: EditAdminUserFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const isSelf = user.id === currentAdminId;
  const isSuperAdminTarget = user.role === "super_admin";

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<EditAdminUserFormValues>({
    resolver: zodResolver(editAdminUserSchema),
    defaultValues: {
      name: user.name,
      role: user.role === "admin" ? "admin" : "operator",
      is_active: user.is_active,
    },
  });

  const selectedRole = useWatch({ control, name: "role" }) ?? "operator";
  const roleItems = canManageAdmins
    ? [
        { value: "operator", label: "Operator" },
        { value: "admin", label: "Admin" },
      ]
    : [{ value: "operator", label: "Operator" }];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Staff Account</CardTitle>
        <CardDescription>{user.email}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="staff-edit-name">Full Name</Label>
              <Input
                id="staff-edit-name"
                disabled={saving}
                {...register("name")}
              />
              {errors.name?.message ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            {!isSuperAdminTarget ? (
              <div className="space-y-1.5">
                <Label htmlFor="staff-edit-role">Role</Label>
                <Select
                  value={selectedRole}
                  items={roleItems}
                  disabled={saving || !canManageAdmins}
                  onValueChange={(value) => {
                    if (value === "operator" || value === "admin") {
                      setValue("role", value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }
                  }}
                >
                  <SelectTrigger
                    id="staff-edit-role"
                    aria-invalid={Boolean(errors.role)}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roleItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.role?.message ? (
                  <p className="text-xs text-destructive">
                    {errors.role.message}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label>Role</Label>
                <p className="pt-2 text-sm text-muted-foreground">
                  Super Admin (role protected)
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="staff-edit-active"
              type="checkbox"
              className="size-4 accent-primary"
              disabled={saving || isSelf}
              {...register("is_active")}
            />
            <Label htmlFor="staff-edit-active">
              Account active{isSelf ? " (you cannot disable your own account)" : ""}
            </Label>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function ResetOperatorPasswordCard({
  targetUser,
  saving,
  onSubmit,
  onCancel,
}: {
  targetUser: StaffUser;
  saving: boolean;
  onSubmit: (values: ResetOperatorPasswordFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetOperatorPasswordFormValues>({
    resolver: zodResolver(resetOperatorPasswordSchema),
    defaultValues: {
      new_password: "",
      confirm_password: "",
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset Operator Password</CardTitle>
        <CardDescription>
          Set a new password for {targetUser.name} ({targetUser.email}). All
          active sessions for this operator will be revoked.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="reset-new-password">New Password</Label>
              <Input
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                disabled={saving}
                {...register("new_password")}
              />
              {errors.new_password?.message ? (
                <p className="text-xs text-destructive">
                  {errors.new_password.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reset-confirm-password">Confirm Password</Label>
              <Input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                disabled={saving}
                {...register("confirm_password")}
              />
              {errors.confirm_password?.message ? (
                <p className="text-xs text-destructive">
                  {errors.confirm_password.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Resetting..." : "Reset Password"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function ChangeOwnPasswordCard() {
  const router = useRouter();
  const changePassword = useChangeOwnPassword();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangeOwnPasswordFormValues>({
    resolver: zodResolver(changeOwnPasswordSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmit = async (values: ChangeOwnPasswordFormValues) => {
    try {
      await changePassword.mutateAsync({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      reset();
      toast.success("Password updated. Please sign in again.");
      router.replace("/admin/login");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not update password. Check your current password.",
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change My Password</CardTitle>
        <CardDescription>
          Updating your password signs out all active admin sessions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="own-current-password">Current Password</Label>
              <Input
                id="own-current-password"
                type="password"
                autoComplete="current-password"
                disabled={changePassword.isPending}
                {...register("current_password")}
              />
              {errors.current_password?.message ? (
                <p className="text-xs text-destructive">
                  {errors.current_password.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="own-new-password">New Password</Label>
              <Input
                id="own-new-password"
                type="password"
                autoComplete="new-password"
                disabled={changePassword.isPending}
                {...register("new_password")}
              />
              {errors.new_password?.message ? (
                <p className="text-xs text-destructive">
                  {errors.new_password.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="own-confirm-password">Confirm New Password</Label>
              <Input
                id="own-confirm-password"
                type="password"
                autoComplete="new-password"
                disabled={changePassword.isPending}
                {...register("confirm_password")}
              />
              {errors.confirm_password?.message ? (
                <p className="text-xs text-destructive">
                  {errors.confirm_password.message}
                </p>
              ) : null}
            </div>
          </div>

          <Button type="submit" disabled={changePassword.isPending}>
            {changePassword.isPending ? "Updating..." : "Update My Password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function AdminUsersComponent({
  currentAdmin,
}: {
  currentAdmin: AdminUser;
}) {
  const permissions = currentAdmin.permissions;
  const canManageOperators =
    permissions.includes("user:manage_operators") ||
    permissions.includes("user:manage_admins");
  const canManageAdmins = permissions.includes("user:manage_admins");
  const canResetOperatorPassword = permissions.includes(
    "user:reset_operator_password",
  );
  const canChangeOwnPassword = permissions.includes(
    "account:change_own_password",
  );

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StaffUser | null>(null);
  const [resetTarget, setResetTarget] = useState<StaffUser | null>(null);

  const isActiveParam =
    statusFilter === "all" ? undefined : statusFilter === "active";

  const usersQuery = useAdminUsers(
    {
      page,
      page_size: 20,
      search: search || undefined,
      role: canManageAdmins && roleFilter !== "all" ? roleFilter : undefined,
      is_active: isActiveParam,
    },
    { enabled: canManageOperators },
  );

  const createAdminUser = useCreateAdminUser();
  const updateAdminUser = useUpdateAdminUser();
  const resetPassword = useResetAdminUserPassword();

  if (!canManageOperators && !canChangeOwnPassword) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            You do not have permission to manage staff users.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const handleCreateSubmit = async (values: CreateAdminUserFormValues) => {
    try {
      await createAdminUser.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        role: canManageAdmins ? values.role : "operator",
      });
      setCreateOpen(false);
      toast.success("Staff user created.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not create staff user.",
      );
    }
  };

  const handleEditSubmit = async (values: EditAdminUserFormValues) => {
    if (!editingUser) return;
    const payload: StaffUserUpdatePayload = {
      name: values.name.trim(),
    };
    if (editingUser.id !== currentAdmin.id) {
      payload.is_active = values.is_active;
    }
    if (editingUser.role !== "super_admin" && canManageAdmins) {
      payload.role = values.role;
    }

    try {
      await updateAdminUser.mutateAsync({
        userId: editingUser.id,
        payload,
      });
      setEditingUser(null);
      toast.success("Staff user updated.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not update staff user.",
      );
    }
  };

  const handleToggleActive = async (user: StaffUser) => {
    try {
      await updateAdminUser.mutateAsync({
        userId: user.id,
        payload: { is_active: !user.is_active },
      });
      toast.success(
        user.is_active ? "Staff account disabled." : "Staff account enabled.",
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not update account status.",
      );
    }
  };

  const handleResetPasswordSubmit = async (
    values: ResetOperatorPasswordFormValues,
  ) => {
    if (!resetTarget) return;
    try {
      await resetPassword.mutateAsync({
        userId: resetTarget.id,
        payload: { new_password: values.new_password },
      });
      setResetTarget(null);
      toast.success("Operator password reset successfully.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not reset operator password.",
      );
    }
  };

  const data = usersQuery.data;
  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.page_size))
    : 1;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Users</h1>
          <p className="text-sm text-muted-foreground">
            Manage staff accounts, roles, access status, and password security.
          </p>
        </div>
        {canManageOperators ? (
          <Button
            type="button"
            onClick={() => {
              setEditingUser(null);
              setResetTarget(null);
              setCreateOpen(true);
            }}
          >
            New Staff User
          </Button>
        ) : null}
      </div>

      {canManageOperators && createOpen ? (
        <CreateStaffUserCard
          canManageAdmins={canManageAdmins}
          saving={createAdminUser.isPending}
          onSubmit={handleCreateSubmit}
          onCancel={() => setCreateOpen(false)}
        />
      ) : null}

      {canManageOperators && editingUser ? (
        <EditStaffUserCard
          key={`edit-user-${editingUser.id}`}
          user={editingUser}
          currentAdminId={currentAdmin.id}
          canManageAdmins={canManageAdmins}
          saving={updateAdminUser.isPending}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditingUser(null)}
        />
      ) : null}

      {canResetOperatorPassword && resetTarget ? (
        <ResetOperatorPasswordCard
          key={`reset-password-${resetTarget.id}`}
          targetUser={resetTarget}
          saving={resetPassword.isPending}
          onSubmit={handleResetPasswordSubmit}
          onCancel={() => setResetTarget(null)}
        />
      ) : null}

      {canManageOperators ? (
        <Card>
          <CardContent className="space-y-4 pt-6">
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                setPage(1);
                setSearch(searchInput.trim());
              }}
            >
              <div className="min-w-52 flex-1 space-y-1.5">
                <Label htmlFor="staff-search">Search</Label>
                <Input
                  id="staff-search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search by name or email"
                />
              </div>

              {canManageAdmins ? (
                <div className="w-40 space-y-1.5">
                  <Label htmlFor="staff-role-filter">Role</Label>
                  <Select
                    value={roleFilter}
                    items={ROLE_FILTER_ITEMS}
                    onValueChange={(value) => {
                      setPage(1);
                      setRoleFilter(value ?? "all");
                    }}
                  >
                    <SelectTrigger id="staff-role-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All roles</SelectItem>
                      <SelectItem value="super_admin">Super Admin</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="operator">Operator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : null}

              <div className="w-40 space-y-1.5">
                <Label htmlFor="staff-status-filter">Status</Label>
                <Select
                  value={statusFilter}
                  items={STAFF_STATUS_FILTER_ITEMS}
                  onValueChange={(value) => {
                    if (
                      value === "all" ||
                      value === "active" ||
                      value === "inactive"
                    ) {
                      setPage(1);
                      setStatusFilter(value);
                    }
                  }}
                >
                  <SelectTrigger id="staff-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="active">Active only</SelectItem>
                    <SelectItem value="inactive">Disabled only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" variant="outline">
                Apply
              </Button>
            </form>

            {usersQuery.isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : usersQuery.isError ? (
              <div role="alert" className="space-y-2 py-4">
                <p className="text-sm text-destructive">
                  {usersQuery.error.status === 403
                    ? "You do not have permission to view staff accounts."
                    : usersQuery.error.status === 401
                      ? "Your admin session has expired. Please sign in again."
                      : "Unable to load staff accounts right now."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => usersQuery.refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : !data || data.items.length === 0 ? (
              <div className="py-8 text-center">
                <p className="font-medium">No staff accounts found</p>
                <p className="text-sm text-muted-foreground">
                  Create a staff user or adjust your search filters.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-4">Name / Email</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.items.map((user) => {
                      const isSelf = user.id === currentAdmin.id;
                      return (
                        <tr key={user.id}>
                          <td className="py-3 pr-4">
                            <div className="font-medium">
                              {user.name}
                              {isSelf ? (
                                <span className="ml-2 text-xs text-muted-foreground">
                                  (You)
                                </span>
                              ) : null}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {user.email}
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant="outline">
                              {ROLE_LABELS[user.role] ?? user.role}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4">
                            <Badge
                              variant={user.is_active ? "default" : "secondary"}
                            >
                              {user.is_active ? "Active" : "Disabled"}
                            </Badge>
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setCreateOpen(false);
                                  setResetTarget(null);
                                  setEditingUser(user);
                                }}
                              >
                                Edit
                              </Button>

                              {!isSelf ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  disabled={updateAdminUser.isPending}
                                  onClick={() => handleToggleActive(user)}
                                >
                                  {user.is_active ? "Disable" : "Enable"}
                                </Button>
                              ) : null}

                              {canResetOperatorPassword &&
                              user.role === "operator" ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setCreateOpen(false);
                                    setEditingUser(null);
                                    setResetTarget(user);
                                  }}
                                >
                                  Reset Password
                                </Button>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {data && totalPages > 1 ? (
              <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
                <span className="text-muted-foreground">
                  Page {page} of {totalPages} ({data.total} total)
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Staff Management Restricted</CardTitle>
            <CardDescription>
              Only Admin and Super Admin accounts can manage staff users. You
              can still update your own password below.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {canChangeOwnPassword ? <ChangeOwnPasswordCard /> : null}
    </section>
  );
}

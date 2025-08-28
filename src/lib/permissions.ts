/**
 * Application permissions for RBAC system (frontend mirror of backend)
 */
export const PERMISSIONS = {
  // Orders
  ORDERS_READ: "orders:read",
  ORDERS_CREATE: "orders:create",
  ORDERS_UPDATE: "orders:update",
  ORDERS_DELETE: "orders:delete",
  ORDERS_FILTER: "orders:filter",

  // Users
  USERS_READ: "users:read",
  USERS_CREATE: "users:create",
  USERS_UPDATE: "users:update",
  USERS_DELETE: "users:delete",
  USERS_READ_OWN: "users:read:own",
  USERS_UPDATE_OWN: "users:update:own",

  // Vendors
  VENDORS_READ: "vendors:read",
  VENDORS_CREATE: "vendors:create",
  VENDORS_UPDATE: "vendors:update",
  VENDORS_DELETE: "vendors:delete",
} as const;

/**
 * Role names constants
 */
export const ROLES = {
  ADMINISTRATOR: "administrator",
  CUSTOMER: "customer",
  USER: "user",
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

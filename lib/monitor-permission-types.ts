export const MONITOR_PERMISSION_KEYS = [
  'products_create',
  'products_edit',
  'products_delete',
  'categories_create',
  'categories_edit',
  'categories_delete',
  'ads_create',
  'ads_edit',
  'ads_delete',
] as const;

export type MonitorPermissionKey = (typeof MONITOR_PERMISSION_KEYS)[number];
export type MonitorPermissions = Record<MonitorPermissionKey, boolean>;
export type MonitorPermissionOverrides = Record<MonitorPermissionKey, boolean | null>;

export const MONITOR_PERMISSION_LABELS: Record<MonitorPermissionKey, string> = {
  products_create: 'Add products',
  products_edit: 'Edit products',
  products_delete: 'Delete products',
  categories_create: 'Add categories',
  categories_edit: 'Edit categories',
  categories_delete: 'Delete categories',
  ads_create: 'Add advertisements',
  ads_edit: 'Edit advertisements',
  ads_delete: 'Delete advertisements',
};

export const EMPTY_MONITOR_PERMISSIONS: MonitorPermissions = {
  products_create: false,
  products_edit: false,
  products_delete: false,
  categories_create: false,
  categories_edit: false,
  categories_delete: false,
  ads_create: false,
  ads_edit: false,
  ads_delete: false,
};

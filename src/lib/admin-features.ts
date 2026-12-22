import type {
  AdminConfig,
  AuditEntry,
  ContentReport,
  FeatureFlags,
  ReportType,
} from '@/lib/admin.types';

export const MAX_REPORTS = 200;
export const MAX_AUDIT = 200;
export const MAX_MAINTENANCE_MESSAGE = 300;

const REPORT_TYPES: ReportType[] = [
  'copyright',
  'broken',
  'feedback',
  'request',
  'other',
];

export const DEFAULT_MAINTENANCE_MESSAGE =
  'We are performing maintenance and will be back shortly.';

export function getFeatures(
  config: Pick<AdminConfig, 'Features'>,
): FeatureFlags {
  const f = config.Features || {};
  return {
    MaintenanceMode: f.MaintenanceMode === true,
    MaintenanceMessage:
      typeof f.MaintenanceMessage === 'string' && f.MaintenanceMessage.trim()
        ? f.MaintenanceMessage.slice(0, MAX_MAINTENANCE_MESSAGE)
        : DEFAULT_MAINTENANCE_MESSAGE,
    DisabledProviders: Array.isArray(f.DisabledProviders)
      ? f.DisabledProviders.filter((x): x is string => typeof x === 'string')
      : [],
  };
}

/** Validate admin-submitted feature flags. validProviderIds guards against junk ids. */
export function parseFeaturesInput(
  input: unknown,
  validProviderIds: readonly string[],
): { ok: true; value: FeatureFlags } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid payload' };
  }
  const body = input as Record<string, unknown>;
  if (typeof body.MaintenanceMode !== 'boolean') {
    return { ok: false, error: 'MaintenanceMode must be true/false' };
  }
  const message =
    typeof body.MaintenanceMessage === 'string'
      ? body.MaintenanceMessage.trim()
      : '';
  if (message.length > MAX_MAINTENANCE_MESSAGE) {
    return {
      ok: false,
      error: `Maintenance message is too long (max ${MAX_MAINTENANCE_MESSAGE})`,
    };
  }
  if (!Array.isArray(body.DisabledProviders)) {
    return { ok: false, error: 'DisabledProviders must be a list' };
  }
  const valid = new Set(validProviderIds);
  const disabled = Array.from(
    new Set(
      body.DisabledProviders.filter(
        (x): x is string => typeof x === 'string' && valid.has(x),
      ),
    ),
  );
  // Never allow every provider to be disabled — playback would break completely.
  if (disabled.length >= valid.size && valid.size > 0) {
    return { ok: false, error: 'At least one provider must stay enabled' };
  }
  return {
    ok: true,
    value: {
      MaintenanceMode: body.MaintenanceMode,
      MaintenanceMessage: message || DEFAULT_MAINTENANCE_MESSAGE,
      DisabledProviders: disabled,
    },
  };
}

const clean = (v: unknown, max: number) =>
  typeof v === 'string'
    ? v
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f]/g, ' ')
        .trim()
        .slice(0, max)
    : '';

/** Validate a public report/feedback submission. */
export function parseReportInput(
  input: unknown,
):
  | { ok: true; value: Omit<ContentReport, 'id' | 'createdAt' | 'status'> }
  | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid request' };
  }
  const body = input as Record<string, unknown>;
  const type = body.type as ReportType;
  if (!REPORT_TYPES.includes(type)) {
    return { ok: false, error: 'Please choose a report type' };
  }
  const message = clean(body.message, 1500);
  if (message.length < 10) {
    return {
      ok: false,
      error: 'Please describe the issue (at least 10 characters)',
    };
  }
  const url = clean(body.url, 500);
  if (url && !/^https?:\/\/\S+$/i.test(url)) {
    return { ok: false, error: 'The link must start with http:// or https://' };
  }
  if (type === 'copyright' && !url) {
    return { ok: false, error: 'Please include the link you want reviewed' };
  }
  const contact = clean(body.contact, 200);
  return {
    ok: true,
    value: {
      type,
      message,
      ...(url ? { url } : {}),
      ...(contact ? { contact } : {}),
    },
  };
}

export function addReport(
  config: AdminConfig,
  value: Omit<ContentReport, 'id' | 'createdAt' | 'status'>,
  now = Date.now(),
): ContentReport {
  const report: ContentReport = {
    ...value,
    id: `${now.toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
    status: 'open',
  };
  // Newest first; drop the oldest resolved items first when the cap is hit.
  const all = [report, ...(config.Reports || [])];
  while (all.length > MAX_REPORTS) {
    const idx = [...all].reverse().findIndex((r) => r.status === 'resolved');
    all.splice(idx === -1 ? all.length - 1 : all.length - 1 - idx, 1);
  }
  config.Reports = all;
  return report;
}

export function appendAudit(
  config: AdminConfig,
  actor: string,
  action: string,
  target?: string,
  now = Date.now(),
): void {
  const entry: AuditEntry = {
    ts: now,
    actor,
    action,
    ...(target ? { target } : {}),
  };
  config.AuditLog = [entry, ...(config.AuditLog || [])].slice(0, MAX_AUDIT);
}

export function computeStats(config: AdminConfig) {
  const users = config.UserConfig.Users;
  return {
    totalUsers: users.length,
    admins: users.filter((u) => u.role === 'admin' || u.role === 'owner')
      .length,
    bannedUsers: users.filter((u) => u.banned).length,
    registrationOpen: config.UserConfig.AllowRegister,
    openReports: (config.Reports || []).filter((r) => r.status === 'open')
      .length,
    totalReports: (config.Reports || []).length,
    maintenanceMode: getFeatures(config).MaintenanceMode,
    disabledProviders: getFeatures(config).DisabledProviders.length,
  };
}

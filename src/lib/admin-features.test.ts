/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-non-null-assertion */
import type { AdminConfig } from './admin.types';
import {
  addReport,
  appendAudit,
  computeStats,
  MAX_AUDIT,
  MAX_REPORTS,
  parseFeaturesInput,
  parseReportInput,
} from './admin-features';

const IDS = ['a', 'b', 'c'];

function baseConfig(): AdminConfig {
  return {
    ConfigSubscribtion: { URL: '', AutoUpdate: false, LastCheck: '' },
    SiteConfig: {} as any,
    UserConfig: {
      AllowRegister: true,
      Users: [
        { username: 'o', role: 'owner' },
        { username: 'x', role: 'admin', banned: true },
        { username: 'u', role: 'user' },
      ],
    },
  } as unknown as AdminConfig;
}

describe('parseReportInput', () => {
  it('accepts a valid broken-link report', () => {
    const r = parseReportInput({
      type: 'broken',
      message: 'The server is down',
    });
    expect(r.ok).toBe(true);
  });
  it('accepts title requests without a link', () => {
    const r = parseReportInput({
      type: 'request',
      message: 'Please add Movie X (2024)',
    });
    expect(r.ok).toBe(true);
  });
  it('rejects short messages and unknown types', () => {
    expect(parseReportInput({ type: 'broken', message: 'short' }).ok).toBe(
      false,
    );
    expect(
      parseReportInput({ type: 'spam', message: 'long enough message' }).ok,
    ).toBe(false);
    expect(parseReportInput(null).ok).toBe(false);
  });
  it('requires an http(s) link for copyright reports', () => {
    const base = {
      type: 'copyright',
      message: 'This is my work, please review',
    };
    expect(parseReportInput(base).ok).toBe(false);
    expect(parseReportInput({ ...base, url: 'javascript:alert(1)' }).ok).toBe(
      false,
    );
    expect(parseReportInput({ ...base, url: 'https://x.com/a' }).ok).toBe(true);
  });
  it('strips control characters', () => {
    const r = parseReportInput({
      type: 'other',
      message: 'hello\u0000 world, this is fine',
    });
    expect(r.ok && r.value.message).toBe('hello  world, this is fine');
  });
});

describe('parseFeaturesInput', () => {
  it('parses valid input and drops unknown provider ids', () => {
    const r = parseFeaturesInput(
      {
        MaintenanceMode: true,
        MaintenanceMessage: 'Back soon',
        DisabledProviders: ['a', 'zzz', 'a'],
      },
      IDS,
    );
    expect(r.ok && r.value.DisabledProviders).toEqual(['a']);
  });
  it('refuses to disable every provider', () => {
    const r = parseFeaturesInput(
      {
        MaintenanceMode: false,
        MaintenanceMessage: '',
        DisabledProviders: IDS,
      },
      IDS,
    );
    expect(r.ok).toBe(false);
  });
  it('rejects non-boolean maintenance flag', () => {
    expect(
      parseFeaturesInput({ MaintenanceMode: 'yes', DisabledProviders: [] }, IDS)
        .ok,
    ).toBe(false);
  });
});

describe('reports and audit log', () => {
  it('adds newest first and caps at MAX_REPORTS', () => {
    const cfg = baseConfig();
    for (let i = 0; i < MAX_REPORTS + 5; i++) {
      addReport(cfg, { type: 'other', message: `report number ${i}` }, i);
    }
    expect(cfg.Reports).toHaveLength(MAX_REPORTS);
    expect(cfg.Reports![0].message).toBe(`report number ${MAX_REPORTS + 4}`);
  });
  it('evicts resolved reports before open ones', () => {
    const cfg = baseConfig();
    for (let i = 0; i < MAX_REPORTS; i++) {
      addReport(cfg, { type: 'other', message: `report number ${i}` }, i);
    }
    const oldestOpen = cfg.Reports![cfg.Reports!.length - 1];
    cfg.Reports![5].status = 'resolved';
    addReport(cfg, { type: 'other', message: 'brand new report here' }, 9999);
    expect(cfg.Reports).toHaveLength(MAX_REPORTS);
    expect(cfg.Reports!.some((r) => r.id === oldestOpen.id)).toBe(true);
  });
  it('caps the audit log', () => {
    const cfg = baseConfig();
    for (let i = 0; i < MAX_AUDIT + 10; i++)
      appendAudit(cfg, 'o', 'x', String(i), i);
    expect(cfg.AuditLog).toHaveLength(MAX_AUDIT);
    expect(cfg.AuditLog![0].target).toBe(String(MAX_AUDIT + 9));
  });
});

describe('computeStats', () => {
  it('counts users, admins, bans and open reports', () => {
    const cfg = baseConfig();
    addReport(cfg, { type: 'other', message: 'something is wrong here' });
    expect(computeStats(cfg)).toMatchObject({
      totalUsers: 3,
      admins: 2,
      bannedUsers: 1,
      openReports: 1,
      registrationOpen: true,
    });
  });
});

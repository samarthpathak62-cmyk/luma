export type ReportType =
  | 'copyright'
  | 'broken'
  | 'feedback'
  | 'request'
  | 'other';

export interface ContentReport {
  id: string;
  createdAt: number;
  type: ReportType;
  url?: string;
  message: string;
  contact?: string;
  status: 'open' | 'resolved';
}

export interface GamificationSettings {
  Enabled: boolean;
  /** Leaderboard stays hidden until this many people have made their profile public. */
  MinBoardUsers: number;
  HiddenUsers: string[];
  DisabledMissions: string[];
  DisabledBadges: string[];
}

export interface AuditEntry {
  ts: number;
  actor: string;
  action: string;
  target?: string;
}

export interface FeatureFlags {
  MaintenanceMode: boolean;
  MaintenanceMessage: string;
  /** Provider ids hidden from the player menu and skipped by auto-fallback */
  DisabledProviders: string[];
}

export interface AdminConfig {
  SiteConfig: {
    SiteName: string;
    Announcement: string;
    SiteInterfaceCacheTime: number;
    /** Discord invite link — editable from Admin panel */
    DiscordInviteUrl?: string;
  };
  UserConfig: {
    AllowRegister: boolean;
    Users: {
      username: string;
      role: 'user' | 'admin' | 'owner';
      banned?: boolean;
    }[];
  };
  Features?: Partial<FeatureFlags>;
  Gamification?: Partial<GamificationSettings>;
  Reports?: ContentReport[];
  AuditLog?: AuditEntry[];
}

export interface AdminConfigResult {
  Role: 'owner' | 'admin';
  Config: AdminConfig;
}

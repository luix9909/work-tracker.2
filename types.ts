export enum UserRole {
  GUEST = 'guest',
  STAFF = 'staff',
  HIGH_MANAGEMENT = 'high_management'
}

export interface DiscordUser {
  id: string;
  username: string;
  avatar: string;
  discriminator: string;
  role: UserRole;
  totalTimeSeconds: number;
}

export interface SessionLog {
  id: string;
  userId: string;
  startTime: number;
  endTime: number | null;
  durationSeconds: number;
  date: string;
}

export interface EmbedConfig {
  title: string;
  description: string;
  color: string;
  imageUrl?: string;
  footer?: string;
}

export interface ServerStats {
  memberCount: number;
  onlineCount: number;
  messagesToday: number;
  voiceActivity: number;
}

export enum TimerStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED'
}

export enum DeviceStatus {
  ONLINE = "online",
  OFFLINE = "offline",
  WARNING = "warning",
}

export interface NetworkDevice {
  id: string;
  ip: string;
  mac: string;
  hostname: string;
  vendor: string;
  status: DeviceStatus;
  latency: number;
  lastSeen: string;
  openPorts: number[];
  latencyHistory: { time: string; value: number }[];
  deviceType?: string;
  deviceIcon?: string;
  nickname?: string;
}

export interface NetworkHealth {
  score: number;
  status: string;
  emoji: string;
  onlineDevices: number;
  totalDevices: number;
  offlineDevices: number;
  avgLatency: number;
  packetLossDevices: number;
  unknownDevices: number;
  highLatencyDevices: number;
  deviceTypeBreakdown: Record<string, number>;
}

export interface SpeedTestResult {
  ip: string;
  ping: number;
  ping_min: number;
  ping_max: number;
  jitter: number;
  packet_loss: number;
  download: number;
  upload: number;
  timestamp: number;
}

export interface NetworkScanSummary {
  subnet: string;
  activeDevices: number;
  totalScanned: number;
  scanTime: number;
  criticalIssues: number;
}

export interface GeminiAnalysis {
  securityScore: number;
  recommendations: string[];
  vulnerabilities: {
    deviceIp: string;
    risk: "Low" | "Medium" | "High";
    description: string;
  }[];
  summary: string;
}

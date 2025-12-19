
export enum DeviceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  WARNING = 'warning'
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
    risk: 'Low' | 'Medium' | 'High';
    description: string;
  }[];
  summary: string;
}

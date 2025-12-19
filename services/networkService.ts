
import { NetworkDevice, DeviceStatus } from '../types';

const VENDORS = ['Cisco', 'Ubiquiti', 'Apple', 'Dell', 'Raspberry Pi Foundation', 'Hewlett Packard', 'Synology', 'Espressif'];
const HOSTNAMES = ['Core-Switch-01', 'Edge-Router', 'Dev-WS-04', 'NAS-Backup', 'IOT-Gateway', 'Printer-Office', 'Smart-TV', 'Unknown-Node'];

export const generateMockDevices = (): NetworkDevice[] => {
  const devices: NetworkDevice[] = [];
  const baseIp = '192.168.1.';
  
  for (let i = 1; i <= 12; i++) {
    const isOffline = Math.random() < 0.15;
    const latency = isOffline ? 0 : Math.floor(Math.random() * 50) + 1;
    const history = Array.from({ length: 15 }, (_, idx) => {
      const date = new Date(Date.now() - (15 - idx) * 30000);
      return {
        time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        value: isOffline ? 0 : Math.floor(Math.random() * 40) + 10
      };
    });

    devices.push({
      id: `dev-${i}`,
      ip: `${baseIp}${i === 1 ? '1' : Math.floor(Math.random() * 253) + 2}`,
      mac: Array.from({ length: 6 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join(':').toUpperCase(),
      hostname: i === 1 ? 'Gateway-Router' : HOSTNAMES[Math.floor(Math.random() * HOSTNAMES.length)],
      vendor: VENDORS[Math.floor(Math.random() * VENDORS.length)],
      status: isOffline ? DeviceStatus.OFFLINE : (latency > 45 ? DeviceStatus.WARNING : DeviceStatus.ONLINE),
      latency,
      lastSeen: new Date(Date.now() - Math.random() * 100000).toISOString(),
      openPorts: i % 3 === 0 ? [80, 443] : (i % 5 === 0 ? [22, 3389] : [443]),
      latencyHistory: history
    });
  }
  return devices.sort((a, b) => {
    // Sort by IP numerically
    const aLast = parseInt(a.ip.split('.').pop() || '0');
    const bLast = parseInt(b.ip.split('.').pop() || '0');
    return aLast - bLast;
  });
};

/**
 * Simulates a single ICMP ping to a device to check for latency fluctuations.
 */
export const pingDevice = async (currentLatency: number): Promise<number> => {
  // Artificial delay to simulate network travel time
  await new Promise(resolve => setTimeout(resolve, 100));
  const jitter = Math.floor(Math.random() * 12) - 6; // -6ms to +6ms jitter
  return Math.max(1, Math.min(250, currentLatency + jitter));
};

export const simulateScan = async (onProgress: (progress: number) => void): Promise<NetworkDevice[]> => {
  for (let i = 0; i <= 100; i += 20) {
    onProgress(i);
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  return generateMockDevices();
};

export const formatUptime = (dateString: string) => {
  const lastSeen = new Date(dateString);
  const diff = Math.floor((Date.now() - lastSeen.getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
};

import {
  NetworkDevice,
  DeviceStatus,
  NetworkHealth,
  SpeedTestResult,
} from "../types";

// Backend API URL - uses environment variable in production, localhost in dev
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8001";

/**
 * Fetch all devices from the backend API
 */
export const getDevices = async (): Promise<NetworkDevice[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/devices`);
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    const devices = await response.json();
    return devices;
  } catch (error) {
    console.error("Failed to fetch devices from backend:", error);
    // Return empty array if backend is not available
    return [];
  }
};

/**
 * Trigger a network scan on the backend
 */
export const simulateScan = async (
  onProgress: (progress: number) => void
): Promise<NetworkDevice[]> => {
  try {
    // Simulate progress while scan is running
    const progressInterval = setInterval(() => {
      onProgress((prev) => Math.min(prev + 10, 90));
    }, 300);

    // Trigger backend scan
    const response = await fetch(`${API_BASE_URL}/scan`, {
      method: "POST",
    });

    clearInterval(progressInterval);
    onProgress(100);

    if (!response.ok) {
      throw new Error(`Scan failed: ${response.status}`);
    }

    const result = await response.json();
    console.log("Scan result:", result);

    // Fetch updated devices
    const devices = await getDevices();
    return devices;
  } catch (error) {
    console.error("Network scan failed:", error);
    // Return empty array if scan fails
    return [];
  }
};

/**
 * Ping a specific device
 */
export const pingDevice = async (ip: string): Promise<number> => {
  try {
    const response = await fetch(`${API_BASE_URL}/ping/${ip}`);
    if (!response.ok) {
      throw new Error(`Ping failed: ${response.status}`);
    }
    const result = await response.json();
    return result.latency || 0;
  } catch (error) {
    console.error(`Failed to ping device ${ip}:`, error);
    return 0;
  }
};

/**
 * Refresh latency for all devices
 */
export const refreshLatency = async (): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/refresh-latency`, {
      method: "POST",
    });
    if (!response.ok) {
      throw new Error(`Refresh failed: ${response.status}`);
    }
  } catch (error) {
    console.error("Failed to refresh latency:", error);
  }
};

/**
 * Get network health metrics
 */
export const getNetworkHealth = async (): Promise<NetworkHealth | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/network/health`);
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }
    const health = await response.json();
    return health;
  } catch (error) {
    console.error("Failed to fetch network health:", error);
    return null;
  }
};

/**
 * Run speed test on a specific device
 */
export const runSpeedTest = async (
  ip: string,
  port: number = 80
): Promise<SpeedTestResult | null> => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/devices/${ip}/speedtest?port=${port}`
    );
    if (!response.ok) {
      throw new Error(`Speed test failed: ${response.status}`);
    }
    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`Failed to run speed test for ${ip}:`, error);
    return null;
  }
};

export const formatUptime = (dateString: string) => {
  const lastSeen = new Date(dateString);
  const diff = Math.floor((Date.now() - lastSeen.getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
};

/**
 * Update device nickname
 */
export const updateDeviceNickname = async (
  ip: string,
  nickname: string | null
): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/devices/${ip}/nickname`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nickname }),
    });
    if (!response.ok) {
      throw new Error(`Failed to update nickname: ${response.status}`);
    }
    return true;
  } catch (error) {
    console.error(`Failed to update nickname for ${ip}:`, error);
    return false;
  }
};

/**
 * Get latency history for a device
 */
export const getDeviceLatencyHistory = async (
  ip: string,
  limit: number = 50
): Promise<{ time: string; value: number }[]> => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/devices/${ip}/latency-history?limit=${limit}`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch history: ${response.status}`);
    }
    const result = await response.json();
    return result.history || [];
  } catch (error) {
    console.error(`Failed to fetch latency history for ${ip}:`, error);
    return [];
  }
};

/**
 * Export devices data
 */
export const exportDevices = async (format: "json" | "csv" = "json") => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/export/devices?format=${format}`
    );
    if (!response.ok) {
      throw new Error(`Export failed: ${response.status}`);
    }

    if (format === "csv") {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `netpulse_devices_${
        new Date().toISOString().split("T")[0]
      }.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } else {
      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `netpulse_devices_${
        new Date().toISOString().split("T")[0]
      }.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }
    return true;
  } catch (error) {
    console.error("Failed to export devices:", error);
    return false;
  }
};

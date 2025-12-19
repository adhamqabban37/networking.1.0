import React, { useEffect, useState } from "react";
import {
  Activity,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  WifiOff,
} from "lucide-react";
import { NetworkHealth } from "../types";
import { getNetworkHealth } from "../services/networkService";

export const NetworkHealthCard: React.FC = () => {
  const [health, setHealth] = useState<NetworkHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHealth = async () => {
      setIsLoading(true);
      const healthData = await getNetworkHealth();
      setHealth(healthData);
      setIsLoading(false);
    };

    fetchHealth();

    // Refresh health every 30 seconds
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 shadow-lg border border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-6 h-6 text-blue-400 animate-pulse" />
          <h3 className="text-xl font-bold text-white">Network Health</h3>
        </div>
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!health) {
    return (
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 shadow-lg border border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-6 h-6 text-gray-400" />
          <h3 className="text-xl font-bold text-white">Network Health</h3>
        </div>
        <div className="text-red-400">Unable to load health data</div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-400";
    if (score >= 70) return "text-yellow-400";
    if (score >= 50) return "text-orange-400";
    return "text-red-400";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 90) return "bg-green-500/20 border-green-500/50";
    if (score >= 70) return "bg-yellow-500/20 border-yellow-500/50";
    if (score >= 50) return "bg-orange-500/20 border-orange-500/50";
    return "bg-red-500/20 border-red-500/50";
  };

  const getLatencyColor = (latency: number) => {
    if (latency < 20) return "text-green-400";
    if (latency < 50) return "text-yellow-400";
    return "text-red-400";
  };

  const getLatencyRating = (latency: number) => {
    if (latency < 20) return "Excellent";
    if (latency < 50) return "Good";
    if (latency < 100) return "Fair";
    return "Poor";
  };

  const uptime =
    health.totalDevices > 0
      ? ((health.onlineDevices / health.totalDevices) * 100).toFixed(1)
      : "0";

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 shadow-lg border border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-blue-400" />
          <h3 className="text-xl font-bold text-white">Network Health</h3>
        </div>
        <div
          className={`px-4 py-2 rounded-lg border ${getScoreBgColor(
            health.score
          )}`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`text-3xl font-bold ${getScoreColor(health.score)}`}
            >
              {health.score}
            </span>
            <span className="text-xl text-gray-400">/100</span>
            <span className="text-2xl ml-2">{health.emoji}</span>
          </div>
          <div className="text-xs text-gray-400 text-center mt-1">
            {health.status}
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Online Devices */}
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            <span className="text-sm text-gray-400">Devices Online</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {health.onlineDevices}/{health.totalDevices}
          </div>
          <div className="text-xs text-green-400 mt-1">{uptime}% uptime</div>
        </div>

        {/* Average Latency */}
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-gray-400">Avg Latency</span>
          </div>
          <div
            className={`text-2xl font-bold ${getLatencyColor(
              health.avgLatency
            )}`}
          >
            {health.avgLatency.toFixed(1)}ms
          </div>
          <div className={`text-xs ${getLatencyColor(health.avgLatency)} mt-1`}>
            {getLatencyRating(health.avgLatency)}
          </div>
        </div>

        {/* Offline Devices */}
        {health.offlineDevices > 0 && (
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <WifiOff className="w-4 h-4 text-red-400" />
              <span className="text-sm text-gray-400">Offline</span>
            </div>
            <div className="text-2xl font-bold text-red-400">
              {health.offlineDevices}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              Devices unavailable
            </div>
          </div>
        )}

        {/* Warnings */}
        {(health.packetLossDevices > 0 || health.highLatencyDevices > 0) && (
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-gray-400">Warnings</span>
            </div>
            <div className="text-2xl font-bold text-yellow-400">
              {health.packetLossDevices + health.highLatencyDevices}
            </div>
            <div className="text-xs text-gray-400 mt-1">Performance issues</div>
          </div>
        )}
      </div>

      {/* Device Type Breakdown */}
      {Object.keys(health.deviceTypeBreakdown).length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-700">
          <h4 className="text-sm font-semibold text-gray-400 mb-3">
            Device Types
          </h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(health.deviceTypeBreakdown).map(([type, count]) => (
              <div
                key={type}
                className="bg-gray-800/50 px-3 py-1.5 rounded-lg border border-gray-700 flex items-center gap-2"
              >
                <span className="text-sm text-white">{type}</span>
                <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unknown Devices Warning */}
      {health.unknownDevices > 0 && (
        <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-orange-400" />
            <span className="text-sm text-orange-400 font-medium">
              {health.unknownDevices} unknown device
              {health.unknownDevices > 1 ? "s" : ""} detected
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

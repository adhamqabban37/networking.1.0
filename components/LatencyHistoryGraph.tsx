import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Activity } from "lucide-react";
import { getDeviceLatencyHistory } from "../services/networkService";

interface LatencyHistoryGraphProps {
  deviceIp: string;
  deviceName: string;
}

export const LatencyHistoryGraph: React.FC<LatencyHistoryGraphProps> = ({
  deviceIp,
  deviceName,
}) => {
  const [history, setHistory] = useState<{ time: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getDeviceLatencyHistory(deviceIp, 50);
        // Reverse to show oldest to newest
        setHistory(data.reverse());
      } catch (err) {
        setError("Failed to load latency history");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
    // Refresh every 30 seconds
    const interval = setInterval(fetchHistory, 30000);
    return () => clearInterval(interval);
  }, [deviceIp]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-semibold">Latency History</h3>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">Loading...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-semibold">Latency History</h3>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-red-500">{error}</div>
        </div>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-semibold">
            Latency History - {deviceName}
          </h3>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">No latency data available</div>
        </div>
      </div>
    );
  }

  // Calculate stats
  const latencies = history.map((h) => h.value);
  const avgLatency = Math.round(
    latencies.reduce((a, b) => a + b, 0) / latencies.length
  );
  const minLatency = Math.min(...latencies);
  const maxLatency = Math.max(...latencies);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-semibold">
            Latency History - {deviceName}
          </h3>
        </div>
        <div className="flex gap-4 text-sm">
          <div>
            <span className="text-gray-500">Avg:</span>{" "}
            <span className="font-medium">{avgLatency}ms</span>
          </div>
          <div>
            <span className="text-gray-500">Min:</span>{" "}
            <span className="font-medium text-green-600">{minLatency}ms</span>
          </div>
          <div>
            <span className="text-gray-500">Max:</span>{" "}
            <span className="font-medium text-red-600">{maxLatency}ms</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={history}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            label={{
              value: "Latency (ms)",
              angle: -90,
              position: "insideLeft",
            }}
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #ccc",
              borderRadius: "4px",
            }}
            labelStyle={{ color: "#666" }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            name="Latency (ms)"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-gray-500 text-center">
        Showing last {history.length} measurements • Auto-refresh every 30s
      </div>
    </div>
  );
};

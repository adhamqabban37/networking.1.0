import React, { useState } from "react";
import {
  Zap,
  Loader2,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertCircle,
} from "lucide-react";
import { SpeedTestResult } from "../types";
import { runSpeedTest } from "../services/networkService";

interface SpeedTestButtonProps {
  deviceIp: string;
  deviceHostname: string;
  openPorts?: number[];
}

export const SpeedTestButton: React.FC<SpeedTestButtonProps> = ({
  deviceIp,
  deviceHostname,
  openPorts = [],
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<SpeedTestResult | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSpeedTest = async () => {
    setIsRunning(true);
    setError(null);
    setShowModal(true);

    // Don't send port parameter - let backend choose best port
    try {
      const testResult = await runSpeedTest(deviceIp);
      if (testResult) {
        // Show results even if bandwidth is 0 (ping-only mode)
        setResult(testResult);
        if (testResult.packet_loss === 100) {
          setError(
            "Device is not responding to ping. Check if device is online."
          );
        }
      } else {
        setError("Speed test failed. Device may not be reachable.");
      }
    } catch (err) {
      setError("Failed to run speed test: " + (err as Error).message);
    } finally {
      setIsRunning(false);
    }
  };

  const formatSpeed = (mbps: number) => {
    if (mbps === 0) return "N/A";
    if (mbps < 1) return `${(mbps * 1000).toFixed(0)} Kbps`;
    return `${mbps.toFixed(2)} Mbps`;
  };

  const getSpeedColor = (mbps: number) => {
    if (mbps === 0) return "text-gray-400";
    if (mbps >= 100) return "text-green-400";
    if (mbps >= 10) return "text-blue-400";
    if (mbps >= 1) return "text-yellow-400";
    return "text-orange-400";
  };

  const getPingColor = (ping: number) => {
    if (ping < 20) return "text-green-400";
    if (ping < 50) return "text-yellow-400";
    return "text-red-400";
  };

  const getPacketLossColor = (loss: number) => {
    if (loss === 0) return "text-green-400";
    if (loss < 5) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <>
      <button
        onClick={handleSpeedTest}
        disabled={isRunning}
        className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-purple-500/30"
      >
        {isRunning ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Testing...</span>
          </>
        ) : (
          <>
            <Zap className="w-4 h-4" />
            <span className="text-sm">Speed Test</span>
          </>
        )}
      </button>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => !isRunning && setShowModal(false)}
        >
          <div
            className="bg-gray-800 rounded-xl p-6 max-w-md w-full border border-gray-700 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-purple-400" />
                  Speed Test Results
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {deviceHostname} ({deviceIp})
                </p>
              </div>
              {!isRunning && (
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ×
                </button>
              )}
            </div>

            {/* Content */}
            {isRunning && (
              <div className="text-center py-8">
                <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
                <p className="text-gray-300">
                  Running comprehensive speed test...
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  This may take 10-15 seconds
                </p>
              </div>
            )}

            {error && !isRunning && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-400 font-medium">Test Failed</p>
                  <p className="text-sm text-gray-400 mt-1">{error}</p>
                </div>
              </div>
            )}

            {result && !isRunning && (
              <div className="space-y-4">
                {/* Ping Stats */}
                <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-center gap-2 mb-3">
                    <Activity className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-semibold text-gray-300">
                      Ping Statistics
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs text-gray-500">Average</div>
                      <div
                        className={`text-lg font-bold ${getPingColor(
                          result.ping
                        )}`}
                      >
                        {result.ping.toFixed(1)}ms
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Jitter</div>
                      <div className="text-lg font-bold text-gray-300">
                        {result.jitter.toFixed(1)}ms
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Min / Max</div>
                      <div className="text-sm font-medium text-gray-300">
                        {result.ping_min.toFixed(1)} /{" "}
                        {result.ping_max.toFixed(1)}ms
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Packet Loss</div>
                      <div
                        className={`text-lg font-bold ${getPacketLossColor(
                          result.packet_loss
                        )}`}
                      >
                        {result.packet_loss.toFixed(0)}%
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bandwidth */}
                <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-semibold text-gray-300">
                      Bandwidth (Estimated)
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <TrendingDown className="w-4 h-4 text-green-400" />
                        <span className="text-xs text-gray-500">Download</span>
                      </div>
                      <div
                        className={`text-2xl font-bold ${getSpeedColor(
                          result.download
                        )}`}
                      >
                        {formatSpeed(result.download)}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-blue-400" />
                        <span className="text-xs text-gray-500">Upload</span>
                      </div>
                      <div
                        className={`text-2xl font-bold ${getSpeedColor(
                          result.upload
                        )}`}
                      >
                        {formatSpeed(result.upload)}
                      </div>
                    </div>
                  </div>

                  {result.download === 0 && result.upload === 0 && (
                    <div className="mt-3 text-xs text-gray-500 text-center">
                      ⚠️ Bandwidth measurement unavailable - no suitable open
                      port found
                    </div>
                  )}
                </div>

                {/* Timestamp */}
                <div className="text-xs text-gray-500 text-center">
                  Tested{" "}
                  {new Date(result.timestamp * 1000).toLocaleTimeString()}
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

import React, { useState } from "react";
import { Download } from "lucide-react";
import { exportDevices } from "../services/networkService";

export const ExportButton: React.FC = () => {
  const [exporting, setExporting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const handleExport = async (format: "json" | "csv") => {
    setExporting(true);
    setShowMenu(false);
    try {
      const success = await exportDevices(format);
      if (success) {
        console.log(`Exported as ${format.toUpperCase()}`);
      } else {
        alert("Export failed. Please try again.");
      }
    } catch (error) {
      console.error("Export error:", error);
      alert("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        disabled={exporting}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Download className="w-4 h-4" />
        <span>{exporting ? "Exporting..." : "Export Data"}</span>
      </button>

      {showMenu && (
        <>
          {/* Backdrop to close menu */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          />

          {/* Dropdown menu */}
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
            <div className="py-1">
              <button
                onClick={() => handleExport("json")}
                className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <span className="text-blue-600 font-mono text-sm">{}</span>
                <span>Export as JSON</span>
              </button>
              <button
                onClick={() => handleExport("csv")}
                className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <span className="text-green-600 font-mono text-sm">📊</span>
                <span>Export as CSV</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

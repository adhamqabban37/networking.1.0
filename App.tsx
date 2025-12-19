
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Activity, 
  RefreshCcw, 
  ShieldAlert, 
  Cpu, 
  Wifi, 
  Search, 
  LayoutDashboard,
  Bell,
  Settings,
  AlertTriangle,
  Info,
  Clock,
  BookOpen,
  Server,
  Network,
  Lock,
  Zap,
  ChevronRight,
  Code,
  Database,
  Terminal,
  Menu,
  X
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { NetworkDevice, DeviceStatus, GeminiAnalysis } from './types';
import { generateMockDevices, simulateScan, formatUptime, pingDevice } from './services/networkService';
import { analyzeNetwork } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'docs' | 'security'>('dashboard');
  const [devices, setDevices] = useState<NetworkDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [selectedDevice, setSelectedDevice] = useState<NetworkDevice | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<GeminiAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastUpdateTime, setLastUpdateTime] = useState<string>(new Date().toLocaleTimeString());
  const [isPolling, setIsPolling] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const devicesRef = useRef<NetworkDevice[]>([]);
  useEffect(() => {
    devicesRef.current = devices;
    if (selectedDevice) {
      const updated = devices.find(d => d.id === selectedDevice.id);
      if (updated) setSelectedDevice(updated);
    }
  }, [devices, selectedDevice]);

  const performScan = useCallback(async () => {
    setIsScanning(true);
    setScanProgress(0);
    const results = await simulateScan((p) => setScanProgress(p));
    setDevices(results);
    setLastUpdateTime(new Date().toLocaleTimeString());
    setIsScanning(false);
  }, []);

  const runAiAnalysis = async () => {
    if (devices.length === 0) return;
    setIsAnalyzing(true);
    const analysis = await analyzeNetwork(devices);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  useEffect(() => {
    const POLL_INTERVAL_MS = 30000;
    const pollLatency = async () => {
      if (isScanning || devicesRef.current.length === 0) return;
      setIsPolling(true);
      const updatedDevices = await Promise.all(
        devicesRef.current.map(async (device) => {
          if (device.status !== DeviceStatus.OFFLINE) {
            const newLatency = await pingDevice(device.latency);
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const newHistory = [...device.latencyHistory, { time: timestamp, value: newLatency }].slice(-20);
            return {
              ...device,
              latency: newLatency,
              latencyHistory: newHistory,
              status: newLatency > 45 ? DeviceStatus.WARNING : DeviceStatus.ONLINE
            };
          }
          return device;
        })
      );
      setDevices(updatedDevices);
      setLastUpdateTime(new Date().toLocaleTimeString());
      setTimeout(() => setIsPolling(false), 800);
    };
    const intervalId = setInterval(pollLatency, POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isScanning]);

  useEffect(() => {
    performScan();
  }, [performScan]);

  const filteredDevices = devices.filter(d => 
    d.ip.includes(searchQuery) || 
    d.hostname.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.vendor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onlineCount = devices.filter(d => d.status !== DeviceStatus.OFFLINE).length;
  const avgLatency = devices.length > 0 
    ? Math.round(devices.reduce((acc, d) => acc + (d.latency || 0), 0) / (onlineCount || 1))
    : 0;

  const closeSidebar = () => setIsSidebarOpen(false);

  const navigationItems = (
    <>
      <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); closeSidebar(); }} />
      <NavItem icon={<ShieldAlert size={20} />} label="Security Audit" active={activeTab === 'security'} onClick={() => { setActiveTab('security'); closeSidebar(); }} />
      <NavItem icon={<BookOpen size={20} />} label="NOC Handbook" active={activeTab === 'docs'} onClick={() => { setActiveTab('docs'); closeSidebar(); }} />
      <NavItem icon={<Settings size={20} />} label="Settings" />
    </>
  );

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 overflow-x-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar (Desktop & Mobile) */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 border-r border-slate-800 bg-slate-950 p-6 z-50 transition-transform duration-300 transform 
        lg:relative lg:translate-x-0 lg:flex lg:flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between mb-8 lg:mb-12">
          <div className="flex items-center gap-3 text-blue-500">
            <Activity size={32} />
            <span className="text-xl font-bold tracking-tight text-white">NetPulse <span className="text-blue-500">Pro</span></span>
          </div>
          <button onClick={closeSidebar} className="lg:hidden p-1 text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navigationItems}
        </nav>

        <div className="mt-8 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
            <Info size={14} />
            <span>Subnet Detected</span>
          </div>
          <p className="font-mono text-blue-400">192.168.1.0/24</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 p-4 lg:p-6 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="flex items-center w-full sm:w-auto gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
            >
              <Menu size={24} />
            </button>
            <div className="relative flex-1 sm:w-64 lg:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="text" 
                placeholder="Filter network..." 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all duration-200"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center justify-between w-full sm:w-auto gap-4">
            <button 
              type="button"
              onClick={performScan} 
              disabled={isScanning}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-lg shadow-blue-600/10 active:scale-95"
            >
              <RefreshCcw size={18} className={isScanning ? 'animate-spin' : ''} />
              <span className="whitespace-nowrap">{isScanning ? `${scanProgress}%` : 'Rescan'}</span>
            </button>
            <button type="button" className="relative p-2 text-slate-400 hover:text-white transition-colors duration-200" aria-label="Notifications">
              <Bell size={24} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-950"></span>
            </button>
          </div>
        </header>

        {/* Tab Content */}
        <div className="flex-1 p-4 lg:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                <StatCard label="Active Devices" value={onlineCount} subValue={`out of ${devices.length}`} icon={<Wifi className="text-green-500" />} />
                <StatCard label="Avg. Latency" value={`${avgLatency}ms`} subValue="Network Stability" icon={<Activity className="text-blue-500" />} />
                <StatCard 
                  label="Security Score" 
                  value={aiAnalysis ? aiAnalysis.securityScore : '--'} 
                  subValue="AI Assessment" 
                  icon={<ShieldAlert className={aiAnalysis && aiAnalysis.securityScore < 70 ? 'text-red-500' : 'text-yellow-500'} />} 
                  action={<button type="button" onClick={runAiAnalysis} disabled={isAnalyzing} className="text-xs text-blue-400 hover:text-blue-300 transition-colors underline disabled:text-slate-500">{isAnalyzing ? '...' : 'Audit'}</button>}
                />
                <StatCard label="CPU Load" value="12%" subValue="Dashboard" icon={<Cpu className="text-purple-500" />} />
              </div>

              <div className="flex flex-col lg:grid lg:grid-cols-3 gap-8">
                {/* Device List Section */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h2 className="text-xl font-bold">Network Inventory</h2>
                        <div className="flex items-center gap-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                          Live
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock size={12} />
                        <span>Last update: <span className="text-slate-400 font-mono">{lastUpdateTime}</span></span>
                      </div>
                    </div>
                    <span className="text-sm text-slate-400">{filteredDevices.length} matching nodes</span>
                  </div>

                  {/* Device List (Table for desktop, Cards for mobile) */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="bg-slate-800/50 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                          <tr>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Node Info</th>
                            <th className="px-6 py-4">MAC</th>
                            <th className="px-6 py-4">Latency</th>
                            <th className="px-6 py-4">Uptime</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {filteredDevices.map(device => (
                            <tr 
                              key={device.id} 
                              onClick={() => setSelectedDevice(device)} 
                              className={`hover:bg-slate-800/50 cursor-pointer transition-colors duration-200 group ${selectedDevice?.id === device.id ? 'bg-slate-800/40' : ''}`}
                            >
                              <td className="px-6 py-4"><StatusBadge status={device.status} /></td>
                              <td className="px-6 py-4">
                                <div className={`font-medium group-hover:text-blue-400 transition-colors ${selectedDevice?.id === device.id ? 'text-blue-400' : 'text-slate-100'}`}>{device.hostname}</div>
                                <div className="text-xs text-slate-500 font-mono">{device.ip} • {device.vendor}</div>
                              </td>
                              <td className="px-6 py-4 text-xs font-mono text-slate-400">{device.mac}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                   <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                     <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${Math.min(device.latency * 2, 100)}%` }} />
                                   </div>
                                   <span className="text-xs font-mono">{device.latency > 0 ? `${device.latency}ms` : '---'}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-xs text-slate-400">{formatUptime(device.lastSeen)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="md:hidden divide-y divide-slate-800">
                      {filteredDevices.map(device => (
                        <div 
                          key={device.id} 
                          onClick={() => setSelectedDevice(device)}
                          className={`p-4 active:bg-slate-800 transition-colors ${selectedDevice?.id === device.id ? 'bg-slate-800/40' : ''}`}
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <div className={`font-bold ${selectedDevice?.id === device.id ? 'text-blue-400' : 'text-slate-100'}`}>{device.hostname}</div>
                              <div className="text-xs text-slate-500 font-mono">{device.ip}</div>
                            </div>
                            <StatusBadge status={device.status} />
                          </div>
                          <div className="flex justify-between items-end text-xs">
                            <div className="text-slate-500">
                              <div>{device.vendor}</div>
                              <div className="font-mono mt-1 opacity-70">{device.mac}</div>
                            </div>
                            <div className="text-right">
                              <div className="font-mono text-blue-400">{device.latency > 0 ? `${device.latency}ms` : '---'}</div>
                              <div className="text-slate-500 mt-1">{formatUptime(device.lastSeen)}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Panel Detail View */}
                <div className="space-y-6">
                  {selectedDevice ? (
                    /* Detail Modal/Overlay for Mobile, Sidebar for Desktop */
                    <div className={`
                      fixed inset-x-0 bottom-0 z-40 bg-slate-900 border-t border-slate-800 p-6 rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom duration-300
                      md:relative md:inset-auto md:rounded-2xl md:border md:block md:p-6 md:sticky md:top-28
                    `}>
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <h3 className="text-lg font-bold">{selectedDevice.hostname}</h3>
                          <p className="text-sm text-slate-400">{selectedDevice.vendor}</p>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setSelectedDevice(null)} 
                          className="p-2 -mr-2 text-slate-500 hover:text-white transition-colors"
                        >
                          <X size={20} />
                        </button>
                      </div>
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <DetailItem label="IP Address" value={selectedDevice.ip} mono />
                          <DetailItem label="MAC Address" value={selectedDevice.mac} mono />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Network Profile</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedDevice.openPorts.map(port => (
                              <span key={port} className="bg-blue-500/10 text-blue-400 px-2 py-1 rounded border border-blue-500/20 text-[10px] font-mono font-bold">TCP/{port}</span>
                            ))}
                            {selectedDevice.openPorts.length === 0 && <span className="text-xs text-slate-500 italic">No public endpoints</span>}
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-3">
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Health Trend</p>
                            <span className="text-xs font-mono text-blue-400">{selectedDevice.latency}ms</span>
                          </div>
                          <div className="h-32 sm:h-40 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={selectedDevice.latencyHistory}>
                                <defs>
                                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                <Tooltip 
                                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '10px' }} 
                                  itemStyle={{ color: '#3b82f6' }} 
                                />
                                <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" animationDuration={1000} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                        {/* Mobile specific close button for better UX on touch devices */}
                        <button 
                          onClick={() => setSelectedDevice(null)}
                          className="w-full py-3 bg-slate-800 rounded-xl font-bold text-sm md:hidden"
                        >
                          Close Node Details
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="hidden md:flex bg-slate-900/30 border border-dashed border-slate-800 rounded-2xl p-12 text-center text-slate-500 items-center justify-center flex-col">
                      <Activity className="mb-4 opacity-20" size={48} />
                      <p className="max-w-[180px]">Select a network node to inspect telemetry</p>
                    </div>
                  )}
                  {aiAnalysis && <AiSummary analysis={aiAnalysis} />}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500 max-w-[1200px] mx-auto">
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-8 text-center sm:text-left">
                <ShieldAlert size={48} className="text-blue-500 shrink-0" />
                <div>
                  <h1 className="text-3xl font-bold">Infrastructure Security</h1>
                  <p className="text-slate-400">Risk profiling and automated vulnerability scans.</p>
                </div>
              </div>
              {aiAnalysis ? (
                <div className="flex flex-col lg:grid lg:grid-cols-2 gap-8">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 space-y-6">
                    <h2 className="text-xl font-semibold flex items-center gap-2"><Zap size={20} className="text-yellow-500" /> Detected Risks</h2>
                    <div className="space-y-4">
                      {aiAnalysis.vulnerabilities.map((v, i) => (
                        <div key={i} className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
                          <div>
                            <p className="font-mono text-blue-400 text-xs mb-1">{v.deviceIp}</p>
                            <p className="text-slate-300 text-sm leading-snug">{v.description}</p>
                          </div>
                          <span className={`self-start sm:self-auto px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${v.risk === 'High' ? 'bg-red-500/20 text-red-500 border border-red-500/30' : 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30'}`}>
                            {v.risk}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 space-y-6">
                    <h2 className="text-xl font-semibold flex items-center gap-2"><Settings size={20} className="text-blue-500" /> Remediation Plan</h2>
                    <div className="space-y-4">
                      {aiAnalysis.recommendations.map((r, i) => (
                        <div key={i} className="flex gap-4 p-4 bg-slate-800/30 rounded-xl border border-slate-800">
                          <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm shrink-0">{i+1}</div>
                          <p className="text-slate-300 text-sm">{r}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl p-12 lg:p-20 text-center space-y-4">
                  <ShieldAlert size={64} className="mx-auto opacity-20" />
                  <h3 className="text-xl font-medium text-slate-300">Analysis Pending</h3>
                  <p className="text-slate-500 max-w-md mx-auto">Trigger an automated security audit from the dashboard to evaluate current network posture.</p>
                  <button onClick={runAiAnalysis} className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg font-medium transition-all active:scale-95">Analyze Posture</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500 max-w-[1000px] mx-auto pb-20">
              <section className="space-y-4 text-center lg:text-left">
                <div className="flex flex-col lg:flex-row items-center gap-3 text-blue-500 mb-2">
                  <Server size={32} />
                  <h1 className="text-3xl font-bold text-white">Engineering Specification</h1>
                </div>
                <p className="text-slate-400 leading-relaxed text-lg">
                  Architecture overview for NetPulse Pro: a high-fidelity monitoring stack designed for enterprise-scale NOC operations.
                </p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                <DocItem 
                  title="Backend Logic" 
                  icon={<Code className="text-purple-400" />}
                  content="Asynchronous FastAPI event loop handles non-blocking packet polling. Scapy-driven ARP sweeps provide L2 visibility beyond standard OS-level firewall restrictions."
                />
                <DocItem 
                  title="Persistence Strategy" 
                  icon={<Database className="text-blue-400" />}
                  content="Normalized relational schema in SQLite tracks temporal latency metrics and MAC/OUI historical trends for rapid anomaly root-cause analysis."
                />
              </div>

              <div className="space-y-6">
                <h2 className="text-2xl font-bold flex items-center justify-center lg:justify-start gap-3"><Terminal className="text-blue-500" /> Backend Implementation</h2>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                  <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
                    <span className="text-[10px] font-mono text-slate-400">core/scanning_engine.py</span>
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/30" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/30" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500/30" />
                    </div>
                  </div>
                  <div className="p-4 lg:p-6 font-mono text-[10px] lg:text-xs text-blue-300 overflow-x-auto">
                    <pre className="leading-relaxed">{`# Asynchronous Network Discovery
@app.post("/scan/v1", response_model=NetworkMap)
async def trigger_discovery(target_subnet: CIDR = "192.168.1.0/24"):
    """
    Implements L2 ARP Discovery to bypass local ICMP silencers.
    """
    try:
        # Broadcast ARP Request to FF:FF:FF:FF:FF:FF
        eth = Ether(dst="ff:ff:ff:ff:ff:ff")
        arp = ARP(pdst=target_subnet)
        ans, unans = srp(eth/arp, timeout=2, verbose=False)
        
        results = [
            Node(ip=r.psrc, mac=r.hwsrc, oiu=resolve_vendor(r.hwsrc)) 
            for s, r in ans
        ]
        
        # Async commit to operational datastore
        await db.sync_inventory(results)
        return results
    except PermissionError:
        log.error("Scanner requires CAP_NET_RAW privileges.")
        raise AuthException()`}</pre>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                <DocItem 
                  title="Edge Visibility" 
                  icon={<Network className="text-green-400" />}
                  content="Local segment scanning uses raw sockets for ARP packet injection. For remote VPC segments, the engine switches to adaptive ICMP sweeps with intelligent retry logic."
                />
                <DocItem 
                  title="Production Scale" 
                  icon={<Zap className="text-yellow-400" />}
                  content="For 1k+ node environments, the system replaces SQLite with Postgres and introduces a Redis cluster to buffer high-frequency telemetry heartbeats."
                />
              </div>

              <section className="bg-slate-900 border border-slate-800 rounded-2xl lg:rounded-3xl p-6 lg:p-8 space-y-8">
                <h2 className="text-2xl font-bold flex items-center justify-center lg:justify-start gap-3"><Info className="text-blue-500" /> Operational FAQ</h2>
                <div className="space-y-6">
                  <FAQItem q="Subnet Auto-Detection Mechanism?" a="Queries host routing tables and interface config descriptors to dynamically identify primary egress subnets and local adjacency masks." />
                  <FAQItem q="Handling 'Dark' Infrastructure?" a="Nodes blocking ICMP are verified via 'Secondary Port Probing' (e.g. TCP 443 handshake). Successful SYNs confirm availability regardless of ICMP state." />
                  <FAQItem q="Security & Policy Compliance?" a="Scanning vectors are rate-limited to avoid triggering IDS/IPS thresholds. All administrative actions are logged to an append-only audit trail." />
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// Sub-components
const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    type="button" 
    onClick={onClick} 
    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`} 
    aria-current={active ? 'page' : undefined}
  >
    <span className="shrink-0">{icon}</span>
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard: React.FC<{ label: string; value: string | number; subValue: string; icon: React.ReactNode; action?: React.ReactNode }> = ({ label, value, subValue, icon, action }) => (
  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm hover:border-slate-700 transition-all duration-200 group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-slate-700 transition-colors duration-200">{icon}</div>
      {action}
    </div>
    <div className="space-y-1">
      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{label}</p>
      <div className="flex items-baseline gap-2">
        <h4 className="text-2xl font-bold text-white tracking-tight">{value}</h4>
        <span className="text-[10px] text-slate-500 font-medium whitespace-nowrap">{subValue}</span>
      </div>
    </div>
  </div>
);

const StatusBadge: React.FC<{ status: DeviceStatus }> = ({ status }) => {
  const styles = {
    [DeviceStatus.ONLINE]: 'bg-green-500/10 text-green-500 border-green-500/20',
    [DeviceStatus.OFFLINE]: 'bg-red-500/10 text-red-500 border-red-500/20',
    [DeviceStatus.WARNING]: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  };
  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider ${styles[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === DeviceStatus.ONLINE ? 'bg-green-500 animate-pulse' : (status === DeviceStatus.WARNING ? 'bg-yellow-500' : 'bg-red-500')}`}></span>
      <span>{status}</span>
    </div>
  );
};

const DetailItem: React.FC<{ label: string; value: string; mono?: boolean }> = ({ label, value, mono }) => (
  <div>
    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-sm break-all ${mono ? 'font-mono text-blue-400' : 'text-slate-100'}`}>{value}</p>
  </div>
);

const AiSummary: React.FC<{ analysis: GeminiAnalysis }> = ({ analysis }) => (
  <div className="bg-gradient-to-br from-indigo-900/20 to-blue-900/20 border border-blue-500/30 rounded-2xl p-6 space-y-4 shadow-xl shadow-blue-500/5 animate-in slide-in-from-top-4 duration-300">
    <div className="flex items-center gap-2 text-blue-400 mb-2">
      <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
      <h3 className="font-bold tracking-tight text-sm">Gemini AI Engine</h3>
    </div>
    <p className="text-xs text-slate-300 leading-relaxed italic">"{analysis.summary}"</p>
    <div className="space-y-2">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tactical Recs</p>
      {analysis.recommendations.slice(0, 3).map((rec, i) => (
        <div key={i} className="flex items-start gap-2 text-xs">
          <div className="mt-1 w-1 h-1 rounded-full bg-blue-500 shrink-0"></div>
          <span className="text-slate-300">{rec}</span>
        </div>
      ))}
    </div>
  </div>
);

const DocGrid: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">{children}</div>
);

const DocItem: React.FC<{ title: string; content: string; icon: React.ReactNode }> = ({ title, content, icon }) => (
  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 hover:border-slate-700 transition-colors">
    <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center">{icon}</div>
    <h3 className="text-base font-bold">{title}</h3>
    <p className="text-slate-400 text-xs leading-relaxed">{content}</p>
  </div>
);

const FAQItem: React.FC<{ q: string; a: string }> = ({ q, a }) => (
  <div className="space-y-2 group cursor-default">
    <div className="flex items-start lg:items-center gap-2 text-slate-100 font-semibold group-hover:text-blue-400 transition-colors">
      <ChevronRight size={16} className="text-blue-500 shrink-0 mt-1 lg:mt-0" />
      <span className="text-sm">{q}</span>
    </div>
    <p className="text-slate-400 text-xs pl-6 border-l border-slate-800 ml-2 py-1 leading-relaxed">{a}</p>
  </div>
);

export default App;

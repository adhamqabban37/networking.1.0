# Analytics & Insights Features

## Overview

NetPulse Pro now includes advanced analytics and insights capabilities to provide comprehensive network health monitoring, intelligent device classification, and performance testing.

## 🎯 Features

### 1. Network Health Score (0-100)

A comprehensive scoring system that evaluates your network's overall health based on multiple factors.

#### Scoring Algorithm

The health score starts at 100 and deductions are applied based on:

- **Offline Devices**: -40 points max (proportional to offline %)
- **High Latency**: -20 points max (based on average latency)
- **Packet Loss**: -20 points max (devices with packet loss)
- **Unknown Devices**: -10 points max (unidentified devices)
- **High Latency Devices**: -10 points max (devices >100ms latency)

#### Health Status Ranges

- **90-100**: 🟢 Excellent - Network performing optimally
- **70-89**: 🟡 Good - Minor issues detected
- **50-69**: 🟠 Fair - Multiple issues require attention
- **0-49**: 🔴 Poor - Critical issues detected

#### API Endpoint

```
GET /network/health
```

**Response:**

```json
{
  "score": 92,
  "status": "Excellent",
  "emoji": "🟢",
  "onlineDevices": 45,
  "totalDevices": 50,
  "offlineDevices": 5,
  "avgLatency": 12.5,
  "packetLossDevices": 2,
  "unknownDevices": 0,
  "highLatencyDevices": 3,
  "deviceTypeBreakdown": {
    "Desktop PC": 15,
    "Laptop": 10,
    "Smartphone": 8,
    "Router": 2,
    "Server": 5,
    "IoT Device": 10
  }
}
```

### 2. Smart Device Recognition

Automatically identifies device types based on vendor, hostname patterns, and open ports.

#### Supported Device Types

| Type            | Icon | Detection Criteria                                              |
| --------------- | ---- | --------------------------------------------------------------- |
| Router          | 🌐   | Vendor: Cisco, Netgear, TP-Link, etc. Hostname: router, gateway |
| Server          | 🖥️   | Vendor: Dell, HP. Hostname: server, srv. Ports: 22, 80, 443     |
| Desktop PC      | 💻   | Vendor: Intel, AMD. Hostname: desktop, pc, workstation          |
| Laptop          | 💼   | Hostname: laptop, notebook, macbook                             |
| Smartphone      | 📱   | Vendor: Apple, Samsung, Google                                  |
| Tablet          | 📲   | Hostname: ipad, tablet                                          |
| IoT Device      | 🔌   | Vendor: Ring, Nest, Philips Hue                                 |
| Printer         | 🖨️   | Vendor: HP, Canon, Epson. Ports: 9100, 631                      |
| NAS             | 💾   | Vendor: Synology, QNAP. Ports: 445, 5000, 5001                  |
| Switch          | 🔀   | Vendor: Cisco, Ubiquiti. Hostname: switch, sw-                  |
| Smart TV        | 📺   | Vendor: Samsung, LG, Sony                                       |
| Virtual Machine | 🔷   | Vendor: VMware. Hostname: vm-                                   |

#### Detection Scoring

Device type is determined by scoring:

- **Vendor Match**: 50 points
- **Hostname Pattern**: 30 points
- **Port Match**: 10 points per matching port
- **Fallback**: "Unknown Device" ❓ if no match

#### API Integration

Device type information is automatically included in the `/devices` endpoint:

```json
{
  "ip": "192.168.1.10",
  "hostname": "MacBook-Pro",
  "vendor": "Apple",
  "deviceType": "Laptop",
  "deviceIcon": "💼",
  ...
}
```

### 3. Per-Device Speed Testing

Comprehensive speed testing for individual network devices.

#### Test Components

1. **Ping Statistics**

   - Average ping (ms)
   - Minimum ping (ms)
   - Maximum ping (ms)
   - Jitter (ping variation)
   - Packet loss (%)

2. **Bandwidth Estimation**
   - Download speed (Mbps)
   - Upload speed (Mbps)
   - _Note: Requires open HTTP/HTTPS port_

#### API Endpoint

```
GET /devices/{ip}/speedtest?port=80
```

**Parameters:**

- `ip`: Device IP address (required)
- `port`: Port to use for bandwidth testing (default: 80)

**Response:**

```json
{
  "ip": "192.168.1.10",
  "ping": 15.3,
  "ping_min": 12.1,
  "ping_max": 18.7,
  "jitter": 2.4,
  "packet_loss": 0,
  "download": 95.32,
  "upload": 45.67,
  "timestamp": 1734567890.123
}
```

#### Usage Notes

- Speed test duration: 10-15 seconds
- Bandwidth testing requires accessible port (80, 443, or custom)
- If no suitable port is open, only ping statistics are available
- Results are not stored; run on-demand only

## 🎨 UI Components

### NetworkHealthCard Component

Displays overall network health at a glance.

**Location:** Dashboard top section

**Features:**

- Large health score with colored indicator
- Device online/offline counts
- Average latency with rating
- Device type breakdown
- Warning indicators for issues
- Auto-refreshes every 30 seconds

### SpeedTestButton Component

Provides per-device speed testing interface.

**Location:** Device detail panel

**Features:**

- Click to run test on selected device
- Loading indicator during test
- Modal with detailed results
- Color-coded metrics (green/yellow/red)
- Automatic port selection from open ports

## 📊 Frontend Integration

### Import Components

```typescript
import { NetworkHealthCard } from "./components/NetworkHealthCard";
import { SpeedTestButton } from "./components/SpeedTestButton";
```

### Use Network Health

```typescript
import { getNetworkHealth } from "./services/networkService";

const health = await getNetworkHealth();
console.log(`Network Score: ${health.score}/100`);
```

### Use Speed Test

```typescript
import { runSpeedTest } from "./services/networkService";

const result = await runSpeedTest("192.168.1.10", 80);
console.log(`Download: ${result.download} Mbps`);
```

## 🔧 Backend Implementation

### Files

- **backend/analytics.py**: Device type detection and health scoring
- **backend/speedtest.py**: Speed test implementation
- **backend/main.py**: API endpoints for analytics

### Key Classes

#### DeviceAnalyzer

```python
from analytics import DeviceAnalyzer

analyzer = DeviceAnalyzer()

# Detect device type
type_info = analyzer.detect_device_type(
    vendor="Apple",
    hostname="MacBook-Pro",
    open_ports=[22, 443]
)
# Returns: {'type': 'Laptop', 'icon': '💼', 'confidence': 80}

# Calculate health
health = analyzer.calculate_network_health(devices)
# Returns: NetworkHealthMetrics dataclass
```

#### SpeedTester

```python
from speedtest import SpeedTester

tester = SpeedTester()

# Full test
result = tester.run_full_test("192.168.1.10", port=80)

# Ping only
ping_stats = tester.measure_ping("192.168.1.10", count=10)

# Bandwidth only
bandwidth = tester.estimate_bandwidth("192.168.1.10", port=80)
```

## 🚀 Usage Examples

### Check Network Health

```bash
curl http://localhost:8001/network/health
```

### Run Speed Test

```bash
curl "http://localhost:8001/devices/192.168.1.10/speedtest?port=80"
```

### Get Devices with Types

```bash
curl http://localhost:8001/devices
```

## ⚙️ Configuration

### Customize Device Types

Edit `backend/analytics.py` → `DEVICE_TYPES` dictionary:

```python
DEVICE_TYPES = {
    'router': {
        'icon': '🌐',
        'vendors': ['Cisco', 'Netgear', ...],
        'hostname_patterns': ['router', 'gateway', ...],
        'ports': []
    },
    # Add custom types here
}
```

### Adjust Health Scoring

Edit `backend/analytics.py` → `calculate_network_health()`:

```python
# Customize deduction weights
offline_penalty = min(40, offline_percentage * 0.4)
latency_penalty = min(20, (avg_latency / 100) * 20)
# ...
```

### Speed Test Settings

Edit `backend/speedtest.py` → `SpeedTester.__init__()`:

```python
self.test_data_size = 1024 * 100  # 100KB (adjust as needed)
```

## 🧪 Testing

### Test Health Endpoint

```python
import requests

response = requests.get('http://localhost:8001/network/health')
health = response.json()
assert 0 <= health['score'] <= 100
assert health['totalDevices'] >= 0
```

### Test Speed Test

```python
response = requests.get('http://localhost:8001/devices/192.168.1.1/speedtest')
result = response.json()
assert result['ping'] >= 0
assert result['packet_loss'] <= 100
```

## 📈 Performance

- **Health Calculation**: <100ms for 100 devices
- **Device Type Detection**: <10ms per device
- **Speed Test**: 10-15 seconds per device
- **Health Card Refresh**: Every 30 seconds (configurable)

## 🔐 Security Notes

- Speed tests require network access to target devices
- Bandwidth testing may trigger firewall alerts
- Results are not stored (privacy-friendly)
- Admin privileges required for ICMP ping (backend)

## 🐛 Troubleshooting

### Health Score Always 0

**Cause**: No devices in database

**Solution**: Run network scan first: `POST /scan`

### Speed Test Returns 0 Mbps

**Cause**: No open HTTP/HTTPS port on device

**Solution**:

- Check device has port 80 or 443 open
- Specify custom port: `?port=8080`
- Results will still show ping statistics

### Device Type Shows "Unknown Device"

**Cause**: Vendor/hostname not in detection database

**Solution**: Add entry to `DEVICE_TYPES` in `backend/analytics.py`

### Frontend Not Showing Health Card

**Cause**: Backend not running or CORS issue

**Solution**:

```bash
# Restart backend
cd backend
python main.py
```

## 🎯 Future Enhancements

- [ ] Historical health score tracking
- [ ] Alerts for health score drops
- [ ] Machine learning for device type detection
- [ ] Scheduled speed tests
- [ ] Export analytics reports
- [ ] Custom device type definitions via API
- [ ] WebSocket for real-time health updates

## 📝 License

Same as main project (MIT)

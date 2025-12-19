# 🚀 Quick Start Guide - Analytics & Insights

## Prerequisites

✅ Backend running on port 8001  
✅ Frontend running on port 3000  
✅ Network devices scanned and in database

## Step-by-Step Guide

### 1️⃣ Test Backend Endpoints

Run the test script to verify all analytics features are working:

```powershell
cd backend
python test_analytics.py
```

**Expected Output:**

```
==============================================================
  NetPulse Pro - Analytics & Insights Test Suite
==============================================================

==============================================================
  1. Health Check
==============================================================
✓ Status: 200
✓ Service: NetPulse Pro API
✓ Version: 1.0.0

==============================================================
  2. Network Health Analytics
==============================================================
✓ Status: 200

📊 Health Score: 92/100 🟢
   Status: Excellent

📱 Devices:
   Online: 3/3
   Offline: 0

📡 Performance:
   Avg Latency: 12.5ms
   Packet Loss: 0 devices
   High Latency: 0 devices
   Unknown: 0 devices

🔍 Device Types:
   • Router: 1
   • Desktop PC: 1
   • Laptop: 1

==============================================================
  3. Device List with Smart Recognition
==============================================================
✓ Status: 200
✓ Found 3 devices

🌐 NETGEAR-Router
   IP: 192.168.1.1
   Type: Router
   Vendor: Netgear
   Status: online
   Latency: 5ms
   Open Ports: 80, 443

💻 Desktop-PC
   IP: 192.168.1.26
   Type: Desktop PC
   Vendor: Intel
   Status: online
   Latency: 15ms

💼 MacBook-Pro
   IP: 192.168.1.71
   Type: Laptop
   Vendor: Apple
   Status: online
   Latency: 10ms

==============================================================
  4. Speed Test
==============================================================
Testing device: 192.168.1.1
⏳ Running speed test (this may take 10-15 seconds)...

✓ Status: 200

🏓 Ping Statistics:
   Average: 5.2ms
   Min/Max: 4.8ms / 6.1ms
   Jitter: 0.3ms
   Packet Loss: 0%

⚡ Bandwidth (Estimated):
   Download: 95.32 Mbps
   Upload: 45.67 Mbps

🕐 Test Time: 14:35:22

==============================================================
  Test Summary
==============================================================
✓ PASS - Health Check
✓ PASS - Network Health
✓ PASS - Device Recognition
✓ PASS - Speed Test

Total: 4/4 tests passed

🎉 All analytics features are working correctly!
```

### 2️⃣ View in Frontend

1. **Open Browser:**

   ```
   http://localhost:3000
   ```

2. **Dashboard View:**

   - See **Network Health Card** at the top
   - Shows health score, device counts, latency
   - Displays device type breakdown

3. **Device List:**

   - Notice **device icons** (🌐💻📱) next to hostnames
   - Device types shown in gray text

4. **Speed Test:**
   - Click any device in the list
   - Device detail panel opens on right
   - Click **"Speed Test"** button
   - Wait 10-15 seconds
   - View results in modal dialog

### 3️⃣ API Usage Examples

#### Get Network Health

**PowerShell:**

```powershell
Invoke-RestMethod -Uri "http://localhost:8001/network/health" | ConvertTo-Json -Depth 3
```

**cURL:**

```bash
curl http://localhost:8001/network/health
```

#### Get Devices with Types

**PowerShell:**

```powershell
Invoke-RestMethod -Uri "http://localhost:8001/devices" | ConvertTo-Json -Depth 3
```

**cURL:**

```bash
curl http://localhost:8001/devices
```

#### Run Speed Test

**PowerShell:**

```powershell
Invoke-RestMethod -Uri "http://localhost:8001/devices/192.168.1.1/speedtest?port=80" | ConvertTo-Json -Depth 3
```

**cURL:**

```bash
curl "http://localhost:8001/devices/192.168.1.1/speedtest?port=80"
```

### 4️⃣ Understanding the UI

#### Network Health Card

```
┌─────────────────────────────────────┐
│ 🔵 Network Health         92/100 🟢 │
│                          Excellent   │
├─────────────────────────────────────┤
│ ✅ Devices Online    📊 Avg Latency │
│    45/50 (90%)           12ms ✓     │
├─────────────────────────────────────┤
│ 📴 Offline         ⚠️  Warnings     │
│    5 devices           3 issues     │
├─────────────────────────────────────┤
│ Device Types:                       │
│ Desktop PC: 15  Laptop: 10         │
│ Smartphone: 8   Router: 2          │
└─────────────────────────────────────┘
```

#### Device List with Icons

```
┌────────────────────────────────────────┐
│ Status │ Device          │ Latency     │
├────────┼─────────────────┼─────────────┤
│  🟢    │ 🌐 Router       │ ──── 5ms    │
│        │ 192.168.1.1     │             │
│        │ Router          │             │
├────────┼─────────────────┼─────────────┤
│  🟢    │ 💻 Desktop-PC   │ ──── 15ms   │
│        │ 192.168.1.26    │             │
│        │ Desktop PC      │             │
└────────┴─────────────────┴─────────────┘
```

#### Speed Test Modal

```
┌─────────────────────────────────────┐
│ ⚡ Speed Test Results               │
│ Router (192.168.1.1)                │
├─────────────────────────────────────┤
│ 📊 Ping Statistics                  │
│                                     │
│ Average    Jitter                   │
│ 5.2ms      0.3ms                    │
│                                     │
│ Min / Max  Packet Loss              │
│ 4.8 / 6.1  0%                      │
├─────────────────────────────────────┤
│ ⚡ Bandwidth (Estimated)            │
│                                     │
│ ⬇️  Download    ⬆️  Upload          │
│ 95.32 Mbps    45.67 Mbps           │
├─────────────────────────────────────┤
│ Tested 14:35:22                     │
│                                     │
│          [ Close ]                  │
└─────────────────────────────────────┘
```

### 5️⃣ Troubleshooting

#### Health Card Shows "Loading..."

**Problem:** Backend not responding  
**Solution:**

```powershell
# Check if backend is running
Get-Process python

# Restart backend
cd backend
python main.py
```

#### Device Types Show "Unknown Device"

**Problem:** Device not in detection database  
**Solution:** Add to `backend/analytics.py` → `DEVICE_TYPES`

#### Speed Test Returns 0 Mbps

**Problem:** No open HTTP port on device  
**Solution:**

- Device firewall blocking port 80/443
- Try different port: `?port=8080`
- Ping statistics will still work

#### Health Score is 0

**Problem:** No devices in database  
**Solution:**

```powershell
# Run network scan
Invoke-RestMethod -Uri "http://localhost:8001/scan" -Method Post
```

### 6️⃣ Next Steps

1. **Explore Documentation:**

   - Read `ANALYTICS_FEATURES.md` for detailed API docs
   - Read `ANALYTICS_IMPLEMENTATION.md` for code details

2. **Customize:**

   - Edit device types in `backend/analytics.py`
   - Adjust health scoring weights
   - Modify UI colors and layout

3. **Extend:**
   - Add historical health tracking
   - Implement alerts for health drops
   - Schedule automatic speed tests

## 📚 Additional Resources

- **API Docs:** http://localhost:8001/docs (FastAPI auto-generated)
- **Backend Code:** `backend/analytics.py`, `backend/speedtest.py`
- **Frontend Components:** `components/NetworkHealthCard.tsx`, `components/SpeedTestButton.tsx`
- **Full Documentation:** `ANALYTICS_FEATURES.md`

## 🎉 You're All Set!

The analytics features are now fully integrated and ready to use. Enjoy monitoring your network! 🚀

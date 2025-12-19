
# NetPulse Pro: Network Monitoring Dashboard

A full-stack solution for local network discovery, latency tracking, and security auditing.

## 🏗 Architecture
- **Backend**: Python 3.10+ with FastAPI.
- **Scanning**: Layer 2 ARP discovery via Scapy (requires root/sudo).
- **Database**: SQLite3 for local persistence.
- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, and Recharts.
- **AI**: Google Gemini API for automated security analysis.

## 🚀 How to Run

### 1. Backend (Python)
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run the server (Root/Admin required for ARP scanning):
   ```bash
   sudo python main.py
   ```
   *The API will be available at `http://localhost:8000`*

### 2. Frontend (Web)
1. Open `index.html` in a modern browser.
2. In a real production deployment, the frontend `App.tsx` would be updated to fetch from `http://localhost:8000/devices` instead of the simulator.

## 🛠 Networking Concepts Used
- **ARP (Address Resolution Protocol)**: Used to discover MAC addresses on the local segment.
- **ICMP (Internet Control Message Protocol)**: Used for latency heartbeats (Ping).
- **OUI (Organizationally Unique Identifier)**: First 3 octets of MAC used for vendor identification.
- **CIDR (Classless Inter-Domain Routing)**: Subnetting logic handled by Scapy.

## 🔒 Security
- **Least Privilege**: Only scanning required ports.
- **Audit Logs**: All discovered devices are timestamped in SQLite.
- **AI Audit**: Patterns of open ports are sent to Gemini to identify "Shadow IT" or rogue devices.

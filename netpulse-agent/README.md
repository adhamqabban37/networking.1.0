# NetPulse Agent

Local network monitoring agent that runs on your network and reports to NetPulse Cloud.

## Quick Start

### Run with Docker (Recommended)

```bash
docker build -t netpulse-agent .

docker run --network host \
  -e AGENT_KEY=your-agent-key \
  -e CLOUD_API_URL=https://api.netpulsepro.com \
  netpulse-agent
```

### Run with Python

```bash
pip install -r requirements.txt

export AGENT_KEY=your-agent-key
export CLOUD_API_URL=https://api.netpulsepro.com
export SCAN_INTERVAL=300

sudo python agent.py  # Requires root for network scanning
```

## Environment Variables

| Variable        | Description                              | Default                 |
| --------------- | ---------------------------------------- | ----------------------- |
| `AGENT_KEY`     | Your agent authentication key (required) | -                       |
| `CLOUD_API_URL` | NetPulse Cloud API URL                   | `http://localhost:8000` |
| `SCAN_INTERVAL` | Time between scans in seconds            | `300` (5 min)           |

## What It Does

1. **Scans your local network** every 5 minutes (configurable)
2. **Detects devices** using ARP scanning
3. **Measures latency** via ICMP ping
4. **Identifies device types** (routers, phones, IoT, etc.)
5. **Reports to cloud** for dashboard access from anywhere

## Security

- Agent requires `AGENT_KEY` to authenticate with cloud
- No incoming ports exposed (agent pushes data)
- All data encrypted in transit (HTTPS)
- Local database stored at `agent_data.db`

## Troubleshooting

**Permission denied errors:**

```bash
# Linux/Mac
sudo python agent.py

# Or with Docker
docker run --privileged --network host netpulse-agent
```

**Can't connect to cloud:**

- Agent runs in offline mode automatically
- Data stored locally in `agent_data.db`
- Will retry cloud connection on next scan

## Advanced Usage

**Custom scan interval (every 1 minute):**

```bash
docker run --network host \
  -e AGENT_KEY=xxx \
  -e SCAN_INTERVAL=60 \
  netpulse-agent
```

**Run in background:**

```bash
docker run -d --restart unless-stopped \
  --network host \
  -e AGENT_KEY=xxx \
  --name netpulse \
  netpulse-agent

# Check logs
docker logs -f netpulse
```

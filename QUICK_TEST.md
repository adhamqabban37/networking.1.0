# Quick Test Guide

## Test Locally (Before Cloud Deployment)

### 1. Test Cloud API Locally

```bash
cd netpulse-cloud/api
pip install -r requirements.txt
python main.py
```

API running at: http://localhost:8000

### 2. Test Agent (in another terminal)

```bash
cd netpulse-agent

# Copy backend files needed by agent
copy ..\backend\network_scanner.py .
copy ..\backend\database.py .
copy ..\backend\analytics.py .
copy ..\backend\speedtest.py .

# Install requirements
pip install -r requirements.txt

# Run agent
set AGENT_KEY=test-key-123
set CLOUD_API_URL=http://localhost:8000
set SCAN_INTERVAL=60

python agent.py
```

### 3. Verify Data Flow

Check API health:

```bash
curl http://localhost:8000/health
```

Check networks:

```bash
curl http://localhost:8000/api/networks
```

You should see your network data!

---

## Next Steps

1. ✅ Local testing complete
2. 🚀 Deploy cloud API to Fly.io
3. 🌐 Deploy frontend to Vercel
4. 📦 Build agent Docker image
5. 🎉 Access from anywhere!

See DEPLOYMENT_GUIDE.md for full instructions.

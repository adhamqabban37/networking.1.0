# NetPulse Cloud - Deployment Guide

## ✅ ARCHITECTURE COMPLETE

Your project is now split into:

```
netpulse-pro/
├── netpulse-agent/          ← Runs on user's network
│   ├── agent.py             (Network scanner)
│   ├── Dockerfile           (Docker image)
│   └── README.md            (User instructions)
│
├── netpulse-cloud/          ← Deployed to internet
│   ├── api/                 (FastAPI backend)
│   │   ├── main.py          (Multi-tenant API)
│   │   ├── Dockerfile       
│   │   └── fly.toml         (Fly.io config)
│   │
│   └── frontend/            (React dashboard)
│       ├── package.json
│       └── ...              (Copy from root)
│
└── backend/                 ← Original (for reference)
```

---

## 🚀 DEPLOYMENT STEPS

### 1. Deploy Cloud API (Fly.io)

```bash
cd netpulse-cloud/api

# Install Fly CLI
# Windows: iwr https://fly.io/install.ps1 -useb | iex
# Mac: curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Launch app
fly launch --name netpulse-api --region iad

# Deploy
fly deploy

# Your API is now live at:
# https://netpulse-api.fly.dev
```

### 2. Deploy Frontend (Vercel)

```bash
cd netpulse-cloud/frontend

# Copy your existing frontend files here first:
# - App.tsx
# - components/
# - services/
# - types.ts
# - etc.

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Your frontend is now live at:
# https://netpulse.vercel.app
```

### 3. Update Frontend API URL

In `netpulse-cloud/frontend/services/networkService.ts`:

```typescript
// Change from:
const API_BASE_URL = "http://localhost:8001";

// To:
const API_BASE_URL = "https://netpulse-api.fly.dev";
```

Then redeploy:
```bash
vercel --prod
```

### 4. Test Agent Locally

```bash
cd netpulse-agent

# Build Docker image
docker build -t netpulse-agent .

# Run with your cloud API
docker run --network host \
  -e AGENT_KEY=test-key-123 \
  -e CLOUD_API_URL=https://netpulse-api.fly.dev \
  netpulse-agent

# Check logs - should see:
# ✓ Agent registered successfully
# ✓ Scan complete: X devices found
# ✓ Data reported to cloud successfully
```

### 5. Verify End-to-End

1. Agent running on your network ✓
2. Cloud API receiving data ✓
3. Frontend showing your devices ✓

Visit: **https://netpulse.vercel.app**

You should see your network and devices!

---

## 🎯 NEXT: MULTI-TENANT SETUP

### Add Supabase (Database + Auth)

```bash
# Create Supabase project at https://supabase.com

# SQL to run in Supabase SQL Editor:
```

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agents table  
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  agent_key TEXT UNIQUE NOT NULL,
  network_name TEXT,
  last_seen TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Device snapshots table
CREATE TABLE device_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agents(id),
  devices JSONB NOT NULL,
  metrics JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_snapshots_agent ON device_snapshots(agent_id, created_at DESC);
```

Then update `netpulse-cloud/api/main.py` to use Supabase instead of in-memory storage.

---

## 📦 PUBLISH AGENT TO DOCKER HUB

```bash
cd netpulse-agent

# Login to Docker Hub
docker login

# Build and tag
docker build -t yourusername/netpulse-agent:latest .

# Push
docker push yourusername/netpulse-agent:latest
```

Now users can run:
```bash
docker run --network host \
  -e AGENT_KEY=their-key \
  yourusername/netpulse-agent
```

---

## 🌐 USER FLOW (FINAL STATE)

1. User visits **https://netpulse.vercel.app**
2. Signs up / logs in (Supabase Auth)
3. Dashboard shows: "Install NetPulse Agent"
4. Displays their unique `AGENT_KEY`
5. User runs:
   ```bash
   docker run --network host \
     -e AGENT_KEY=abc123xyz \
     netpulse-agent
   ```
6. Their network appears in dashboard 🎉
7. They can access from anywhere (phone, work, etc.)

---

## 💡 OPTIONAL ENHANCEMENTS

- **Alerts**: Email when devices go offline
- **Mobile App**: React Native wrapper
- **Cloudflare Workers**: Edge caching for faster dashboard
- **Raspberry Pi Image**: Pre-configured SD card image

---

## ✅ STATUS

- ✅ Architecture split complete
- ✅ Agent Docker image ready
- ✅ Cloud API ready (multi-tenant)
- ⏳ Need to deploy API (5 min)
- ⏳ Need to deploy frontend (5 min)
- ⏳ Need to copy frontend files to cloud folder
- ⏳ Need to add Supabase (optional but recommended)

**Ready to deploy! Want me to help with the next step?**

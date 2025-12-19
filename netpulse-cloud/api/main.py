"""
NetPulse Cloud API
Multi-tenant cloud backend for NetPulse agents
"""

from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import os
import secrets
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="NetPulse Cloud API",
    description="Multi-tenant network monitoring cloud backend",
    version="1.0.0"
)

# CORS for web dashboard
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://netpulsepro.vercel.app",  # Your Vercel domain
        "https://*.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage (replace with Supabase/PostgreSQL in production)
agents_db = {}
networks_db = {}
device_snapshots = []

# Pydantic Models


class AgentRegistration(BaseModel):
    hostname: str
    network_name: str
    agent_version: str


class DeviceReport(BaseModel):
    ip: str
    mac: str
    hostname: Optional[str] = None
    vendor: Optional[str] = None
    latency: Optional[int] = None
    open_ports: List[int] = []
    device_type: Optional[str] = None
    device_icon: Optional[str] = None


class NetworkMetrics(BaseModel):
    total_devices: int
    online_devices: int
    offline_devices: int
    avg_latency: float
    timestamp: str


class AgentReport(BaseModel):
    agentId: str
    networkName: str
    devices: List[DeviceReport]
    metrics: NetworkMetrics
    timestamp: str


class User(BaseModel):
    email: str
    name: str

# Authentication dependency


async def verify_agent_key(authorization: str = Header(None)):
    """Verify agent API key from Authorization header"""
    if not authorization:
        raise HTTPException(
            status_code=401, detail="Missing authorization header")

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401, detail="Invalid authorization format")

    agent_key = authorization.replace("Bearer ", "")

    # In production, verify against database
    # For now, accept any non-empty key
    if len(agent_key) < 8:
        raise HTTPException(status_code=401, detail="Invalid agent key")

    return agent_key

# Root endpoint


@app.get("/")
async def root():
    return {
        "service": "NetPulse Cloud API",
        "status": "online",
        "version": "1.0.0",
        "endpoints": {
            "agent_register": "/api/agent/register",
            "agent_report": "/api/agent/report",
            "networks_list": "/api/networks",
            "devices_list": "/api/networks/{network_id}/devices"
        }
    }

# Agent Endpoints


@app.post("/api/agent/register")
async def register_agent(
    registration: AgentRegistration,
    agent_key: str = Depends(verify_agent_key)
):
    """
    Register a new agent
    Returns agent ID for future communications
    """
    agent_id = secrets.token_urlsafe(16)

    agents_db[agent_id] = {
        "agent_id": agent_id,
        "agent_key": agent_key,
        "hostname": registration.hostname,
        "network_name": registration.network_name,
        "version": registration.agent_version,
        "registered_at": datetime.now().isoformat(),
        "last_seen": datetime.now().isoformat()
    }

    logger.info(
        f"✓ Agent registered: {agent_id} - {registration.network_name}")

    return {
        "agentId": agent_id,
        "message": "Agent registered successfully"
    }


@app.post("/api/agent/report")
async def receive_agent_report(
    report: AgentReport,
    agent_key: str = Depends(verify_agent_key)
):
    """
    Receive device scan data from agent
    Stores network snapshot for dashboard access
    """
    # Store network state
    network_id = report.agentId

    networks_db[network_id] = {
        "network_id": network_id,
        "network_name": report.networkName,
        "devices": [d.dict() for d in report.devices],
        "metrics": report.metrics.dict(),
        "last_update": report.timestamp
    }

    # Store snapshot for history
    device_snapshots.append({
        "network_id": network_id,
        "timestamp": report.timestamp,
        "devices": [d.dict() for d in report.devices],
        "metrics": report.metrics.dict()
    })

    logger.info(
        f"✓ Report received from {network_id}: {report.metrics.total_devices} devices")

    return {
        "status": "success",
        "message": f"Received data for {len(report.devices)} devices"
    }

# Dashboard Endpoints (for web UI)


@app.get("/api/networks")
async def list_networks():
    """
    Get all monitored networks
    Used by web dashboard to show user's networks
    """
    return {
        "networks": list(networks_db.values()),
        "total": len(networks_db)
    }


@app.get("/api/networks/{network_id}/devices")
async def get_network_devices(network_id: str):
    """
    Get current devices for a specific network
    """
    if network_id not in networks_db:
        raise HTTPException(status_code=404, detail="Network not found")

    network = networks_db[network_id]

    return {
        "network_id": network_id,
        "network_name": network["network_name"],
        "devices": network["devices"],
        "metrics": network["metrics"],
        "last_update": network["last_update"]
    }


@app.get("/api/networks/{network_id}/history")
async def get_network_history(network_id: str, limit: int = 20):
    """
    Get historical snapshots for a network
    Used for charts and trends
    """
    # Filter snapshots for this network
    network_snapshots = [
        s for s in device_snapshots
        if s["network_id"] == network_id
    ]

    # Sort by timestamp (newest first) and limit
    network_snapshots.sort(key=lambda x: x["timestamp"], reverse=True)
    network_snapshots = network_snapshots[:limit]

    return {
        "network_id": network_id,
        "snapshots": network_snapshots,
        "total": len(network_snapshots)
    }

# Health check


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "agents": len(agents_db),
        "networks": len(networks_db),
        "snapshots": len(device_snapshots)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        log_level="info"
    )

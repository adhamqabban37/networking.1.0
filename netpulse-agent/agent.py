"""
NetPulse Agent - Local Network Scanner
Runs on user's network, scans devices, sends data to cloud API
"""

import os
import sys
import time
import requests
import logging
from datetime import datetime
from typing import Optional

# Import scanning modules from parent backend
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))
from network_scanner import NetworkScanner
from database import DatabaseManager
from analytics import DeviceAnalyzer
from speedtest import SpeedTester

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class NetPulseAgent:
    """Local network monitoring agent that reports to cloud"""
    
    def __init__(
        self,
        agent_key: str,
        cloud_api_url: str = "https://api.netpulsepro.com",
        scan_interval: int = 300  # 5 minutes
    ):
        """
        Initialize NetPulse Agent
        
        Args:
            agent_key: Authentication key for cloud API
            cloud_api_url: URL of cloud API
            scan_interval: Time between scans in seconds
        """
        self.agent_key = agent_key
        self.cloud_api_url = cloud_api_url.rstrip('/')
        self.scan_interval = scan_interval
        
        # Initialize components
        self.scanner = NetworkScanner()
        self.db = DatabaseManager("agent_data.db")
        self.analyzer = DeviceAnalyzer()
        self.speed_tester = SpeedTester()
        
        # Initialize database
        self.db.init_database()
        
        logger.info(f"Agent initialized - API: {cloud_api_url}")
        logger.info(f"Scan interval: {scan_interval}s")
    
    def register_agent(self) -> Optional[str]:
        """
        Register this agent with the cloud
        
        Returns:
            Agent ID if successful, None otherwise
        """
        try:
            response = requests.post(
                f"{self.cloud_api_url}/api/agent/register",
                headers={"Authorization": f"Bearer {self.agent_key}"},
                json={
                    "hostname": os.getenv("HOSTNAME", "unknown"),
                    "network_name": "Local Network",  # Can be configured
                    "agent_version": "1.0.0"
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                agent_id = data.get("agentId")
                logger.info(f"✓ Agent registered successfully: {agent_id}")
                return agent_id
            else:
                logger.error(f"Registration failed: {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"Registration error: {e}")
            return None
    
    def scan_network(self) -> dict:
        """
        Perform network scan and analyze results
        
        Returns:
            Dictionary with scan results
        """
        logger.info("🔍 Starting network scan...")
        
        # Discover devices
        devices = self.scanner.scan_network()
        
        if not devices:
            logger.warning("No devices found")
            return {"devices": [], "metrics": {}}
        
        # Store in local database
        for device in devices:
            self.db.upsert_device(
                ip=device['ip'],
                mac=device['mac'],
                hostname=device.get('hostname'),
                vendor=device.get('vendor'),
                latency=device.get('latency'),
                open_ports=device.get('open_ports', [])
            )
        
        # Analyze devices
        analyzed_devices = []
        for device in devices:
            device_type, device_icon = self.analyzer.detect_device_type(
                vendor=device.get('vendor', ''),
                hostname=device.get('hostname', ''),
                open_ports=device.get('open_ports', [])
            )
            
            analyzed_devices.append({
                **device,
                'device_type': device_type,
                'device_icon': device_icon
            })
        
        # Calculate network metrics
        online_devices = [d for d in devices if d.get('latency')]
        avg_latency = sum(d['latency'] for d in online_devices) / len(online_devices) if online_devices else 0
        
        metrics = {
            "total_devices": len(devices),
            "online_devices": len(online_devices),
            "offline_devices": len(devices) - len(online_devices),
            "avg_latency": round(avg_latency, 2),
            "timestamp": datetime.now().isoformat()
        }
        
        logger.info(f"✓ Scan complete: {len(devices)} devices found")
        
        return {
            "devices": analyzed_devices,
            "metrics": metrics
        }
    
    def report_to_cloud(self, scan_data: dict) -> bool:
        """
        Send scan data to cloud API
        
        Args:
            scan_data: Dictionary with devices and metrics
            
        Returns:
            True if successful, False otherwise
        """
        try:
            response = requests.post(
                f"{self.cloud_api_url}/api/agent/report",
                headers={
                    "Authorization": f"Bearer {self.agent_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "agentId": self.agent_key[:8],  # Use first 8 chars as ID
                    "networkName": "Home Network",
                    "devices": scan_data["devices"],
                    "metrics": scan_data["metrics"],
                    "timestamp": datetime.now().isoformat()
                },
                timeout=30
            )
            
            if response.status_code == 200:
                logger.info("✓ Data reported to cloud successfully")
                return True
            else:
                logger.error(f"Cloud report failed: {response.status_code} - {response.text}")
                return False
                
        except requests.exceptions.ConnectionError:
            logger.error("Cannot connect to cloud API - running in offline mode")
            return False
        except Exception as e:
            logger.error(f"Report error: {e}")
            return False
    
    def run(self):
        """
        Main agent loop - continuously scan and report
        """
        logger.info("🚀 NetPulse Agent starting...")
        
        # Try to register
        agent_id = self.register_agent()
        
        if not agent_id:
            logger.warning("Running in offline mode (no cloud connection)")
        
        # Main loop
        scan_count = 0
        while True:
            try:
                scan_count += 1
                logger.info(f"\n{'='*60}")
                logger.info(f"Scan #{scan_count} - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
                logger.info(f"{'='*60}")
                
                # Scan network
                scan_data = self.scan_network()
                
                # Report to cloud (if connected)
                if agent_id or self.cloud_api_url:
                    self.report_to_cloud(scan_data)
                
                # Wait for next scan
                logger.info(f"💤 Sleeping for {self.scan_interval}s...")
                time.sleep(self.scan_interval)
                
            except KeyboardInterrupt:
                logger.info("\n👋 Agent stopped by user")
                break
            except Exception as e:
                logger.error(f"Agent error: {e}")
                logger.info(f"Retrying in {self.scan_interval}s...")
                time.sleep(self.scan_interval)


def main():
    """Entry point for agent"""
    
    # Get configuration from environment variables
    agent_key = os.getenv("AGENT_KEY")
    cloud_api_url = os.getenv("CLOUD_API_URL", "http://localhost:8000")
    scan_interval = int(os.getenv("SCAN_INTERVAL", "300"))
    
    if not agent_key:
        logger.error("❌ AGENT_KEY environment variable not set!")
        logger.info("\nUsage:")
        logger.info("  export AGENT_KEY=your-api-key")
        logger.info("  python agent.py")
        logger.info("\nOr with Docker:")
        logger.info("  docker run -e AGENT_KEY=xxx netpulse-agent")
        sys.exit(1)
    
    # Create and run agent
    agent = NetPulseAgent(
        agent_key=agent_key,
        cloud_api_url=cloud_api_url,
        scan_interval=scan_interval
    )
    
    agent.run()


if __name__ == "__main__":
    main()

FROM python:3.11-slim

# Install system dependencies for network scanning
RUN apt-get update && apt-get install -y \
    tcpdump \
    libpcap-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy agent and dependencies
COPY agent.py .
COPY requirements.txt .

# Copy backend modules (scanner, database, analytics)
COPY ../backend/network_scanner.py ./
COPY ../backend/database.py ./
COPY ../backend/analytics.py ./
COPY ../backend/speedtest.py ./

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Run as root for network scanning (required for scapy)
# In production, consider using capabilities instead
ENV PYTHONUNBUFFERED=1

CMD ["python", "-u", "agent.py"]

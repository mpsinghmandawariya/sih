# Real-Time Public Transport Tracker

A lightweight solution for tracking buses in small cities, optimized for low-bandwidth environments.

## Features

- 📍 Real-time GPS tracking
- ⏱️ ETA calculations
- 📱 Mobile-optimized web app
- 🔄 Offline support with caching
- 🚌 Route and stop management
- 📊 Simple REST API

## Quick Start

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Start the tracking server:**
   ```bash
   python transport_tracker.py
   ```

3. **Open the mobile app:**
   Open `mobile_app.html` in your browser

4. **Simulate bus movement (optional):**
   ```bash
   python bus_simulator.py
   ```

## API Endpoints

- `GET /api/stops` - List all bus stops
- `GET /api/stop?id=stop1` - Get stop info with ETAs
- `GET /api/bus?id=bus001` - Get bus location
- `GET /api/eta?bus=bus001&stop=stop1` - Get specific ETA

## Architecture

- **Backend:** Python HTTP server with GPS tracking
- **Frontend:** Vanilla HTML/JS for maximum compatibility
- **Data:** In-memory storage (easily replaceable with database)
- **Offline:** LocalStorage caching for low connectivity

## Deployment for Small Cities

1. **Hardware Requirements:**
   - Basic server (Raspberry Pi sufficient)
   - GPS devices for buses
   - 2G/3G connectivity

2. **Bandwidth Optimization:**
   - JSON responses < 1KB
   - Aggressive caching
   - 30-second update intervals

3. **Scalability:**
   - Supports 100+ buses
   - Works on 2G networks
   - Minimal server resources

## Sample Data

The system includes sample data for Chandigarh:
- City Center, Railway Station, Hospital, University stops
- One bus route connecting all stops
- Simulated bus movement

## Customization

Edit `transport_tracker.py` to add your city's:
- Bus stops coordinates
- Route definitions
- Bus fleet information
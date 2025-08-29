#!/usr/bin/env python3
"""
Real-Time Public Transport Tracking System for Small Cities
Optimized for low-bandwidth environments
"""

import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import sqlite3

class GPSTracker:
    """Simulates GPS tracking for buses"""
    
    def __init__(self):
        self.buses = {}
    
    def update_location(self, bus_id: str, lat: float, lon: float, speed: float = 0):
        """Update bus location"""
        self.buses[bus_id] = {
            'lat': lat,
            'lon': lon,
            'speed': speed,
            'timestamp': datetime.now().isoformat(),
            'status': 'active' if speed > 0 else 'stopped'
        }
    
    def get_location(self, bus_id: str) -> Optional[Dict]:
        """Get current bus location"""
        return self.buses.get(bus_id)

class RouteManager:
    """Manages bus routes and stops"""
    
    def __init__(self):
        self.routes = {}
        self.stops = {}
    
    def add_route(self, route_id: str, stops: List[str], name: str):
        """Add a bus route"""
        self.routes[route_id] = {
            'name': name,
            'stops': stops,
            'active': True
        }
    
    def add_stop(self, stop_id: str, name: str, lat: float, lon: float):
        """Add a bus stop"""
        self.stops[stop_id] = {
            'name': name,
            'lat': lat,
            'lon': lon
        }
    
    def get_route_stops(self, route_id: str) -> List[Dict]:
        """Get all stops for a route"""
        if route_id not in self.routes:
            return []
        
        stop_ids = self.routes[route_id]['stops']
        return [self.stops[sid] for sid in stop_ids if sid in self.stops]

class ETACalculator:
    """Calculate estimated arrival times"""
    
    @staticmethod
    def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Simple distance calculation (km)"""
        return ((lat2 - lat1) ** 2 + (lon2 - lon1) ** 2) ** 0.5 * 111
    
    def estimate_arrival(self, bus_location: Dict, stop_location: Dict, avg_speed: float = 25) -> int:
        """Estimate arrival time in minutes"""
        if not bus_location or not stop_location:
            return -1
        
        distance = self.calculate_distance(
            bus_location['lat'], bus_location['lon'],
            stop_location['lat'], stop_location['lon']
        )
        
        # Account for traffic and stops
        adjusted_speed = avg_speed * 0.7
        eta_hours = distance / adjusted_speed
        return int(eta_hours * 60)

class TransportTracker:
    """Main tracking system"""
    
    def __init__(self):
        self.gps = GPSTracker()
        self.routes = RouteManager()
        self.eta_calc = ETACalculator()
        self.init_sample_data()
    
    def init_sample_data(self):
        """Initialize with sample data for demonstration"""
        # Add sample stops
        self.routes.add_stop('stop1', 'City Center', 30.7333, 76.7794)
        self.routes.add_stop('stop2', 'Railway Station', 30.7400, 76.7800)
        self.routes.add_stop('stop3', 'Hospital', 30.7300, 76.7750)
        self.routes.add_stop('stop4', 'University', 30.7450, 76.7850)
        
        # Add sample route
        self.routes.add_route('route1', ['stop1', 'stop2', 'stop3', 'stop4'], 'Main Line')
        
        # Add sample bus
        self.gps.update_location('bus001', 30.7320, 76.7780, 20)
    
    def get_bus_eta(self, bus_id: str, stop_id: str) -> Dict:
        """Get ETA for a bus at a specific stop"""
        bus_loc = self.gps.get_location(bus_id)
        stop_loc = self.routes.stops.get(stop_id)
        
        if not bus_loc or not stop_loc:
            return {'error': 'Bus or stop not found'}
        
        eta_minutes = self.eta_calc.estimate_arrival(bus_loc, stop_loc)
        
        return {
            'bus_id': bus_id,
            'stop_id': stop_id,
            'eta_minutes': eta_minutes,
            'bus_status': bus_loc['status'],
            'last_updated': bus_loc['timestamp']
        }
    
    def get_stop_info(self, stop_id: str) -> Dict:
        """Get all buses arriving at a stop"""
        if stop_id not in self.routes.stops:
            return {'error': 'Stop not found'}
        
        stop_info = self.routes.stops[stop_id].copy()
        stop_info['buses'] = []
        
        # Find all buses that serve this stop
        for route_id, route_data in self.routes.routes.items():
            if stop_id in route_data['stops']:
                for bus_id in self.gps.buses:
                    eta_info = self.get_bus_eta(bus_id, stop_id)
                    if 'error' not in eta_info:
                        stop_info['buses'].append(eta_info)
        
        return stop_info

# Simple web API using built-in HTTP server
from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.parse

class TransportAPI(BaseHTTPRequestHandler):
    tracker = TransportTracker()
    
    def do_GET(self):
        """Handle GET requests"""
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path
        query = urllib.parse.parse_qs(parsed_path.query)
        
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        response = {}
        
        if path == '/api/stops':
            response = list(self.tracker.routes.stops.keys())
        elif path == '/api/stop':
            stop_id = query.get('id', [''])[0]
            response = self.tracker.get_stop_info(stop_id)
        elif path == '/api/bus':
            bus_id = query.get('id', [''])[0]
            response = self.tracker.gps.get_location(bus_id)
        elif path == '/api/eta':
            bus_id = query.get('bus', [''])[0]
            stop_id = query.get('stop', [''])[0]
            response = self.tracker.get_bus_eta(bus_id, stop_id)
        else:
            response = {'error': 'Endpoint not found'}
        
        self.wfile.write(json.dumps(response, indent=2).encode())

def run_server(port=8080):
    """Run the tracking server"""
    server = HTTPServer(('localhost', port), TransportAPI)
    print(f"Transport Tracker running on http://localhost:{port}")
    print("API Endpoints:")
    print("  /api/stops - List all stops")
    print("  /api/stop?id=stop1 - Get stop info with ETAs")
    print("  /api/bus?id=bus001 - Get bus location")
    print("  /api/eta?bus=bus001&stop=stop1 - Get specific ETA")
    server.serve_forever()

if __name__ == '__main__':
    run_server()
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.parse
import hashlib
from database import Database

# Data models are now handled by the database module

class SmartTransitSystem:
    def __init__(self):
        self.db = Database()
        self.sessions = {}
    

    
    def authenticate(self, username: str, password: str) -> Optional[Dict]:
        """Authenticate user and return session info"""
        user = self.db.get_user(username)
        if user:
            password_hash = hashlib.sha256(password.encode()).hexdigest()
            if user['password_hash'] == password_hash:
                session_id = hashlib.sha256(f"{username}{time.time()}".encode()).hexdigest()
                self.sessions[session_id] = {
                    'user_id': user['user_id'],
                    'username': username,
                    'role': user['role'],
                    'name': user['name'],
                    'created_at': datetime.now()
                }
                return {'session_id': session_id, 'role': user['role'], 'name': user['name']}
        return None
    
    def get_dashboard_data(self, role: str) -> Dict:
        """Get role-specific dashboard data"""
        if role == 'management':
            return self.get_management_dashboard()
        elif role == 'driver':
            return self.get_driver_dashboard()
        elif role == 'traveler':
            return self.get_traveler_dashboard()
        return {}
    
    def get_management_dashboard(self) -> Dict:
        """Get management dashboard data"""
        buses = self.db.get_all_buses()
        routes = {r['route_id']: r for r in self.db.get_all_routes()}
        
        active_buses = len([b for b in buses if b['status'] == 'active'])
        total_passengers = sum(b['passenger_count'] for b in buses)
        avg_fuel = sum(b['fuel_level'] for b in buses) / len(buses) if buses else 0
        
        return {
            'stats': {
                'active_buses': active_buses,
                'total_buses': len(buses),
                'total_passengers': total_passengers,
                'avg_fuel_level': round(avg_fuel, 1),
                'on_time_performance': 87
            },
            'buses': [
                {
                    'bus_id': bus['bus_id'],
                    'route': routes.get(bus['route_id'], {}).get('name', 'Unknown'),
                    'status': bus['status'],
                    'passengers': bus['passenger_count'],
                    'fuel': bus['fuel_level'],
                    'lat': bus['lat'],
                    'lon': bus['lon'],
                    'last_updated': bus['last_updated']
                }
                for bus in buses
            ]
        }
    
    def get_driver_dashboard(self) -> Dict:
        """Get driver dashboard data"""
        buses = self.db.get_all_buses()
        routes = {r['route_id']: r for r in self.db.get_all_routes()}
        
        active_bus = next((b for b in buses if b['status'] == 'active'), None)
        if not active_bus:
            return {'error': 'No active trip'}
        
        return {
            'current_trip': {
                'bus_id': active_bus['bus_id'],
                'route': routes.get(active_bus['route_id'], {}).get('name', 'Unknown'),
                'passengers': active_bus['passenger_count'],
                'fuel_level': active_bus['fuel_level'],
                'status': active_bus['status'],
                'next_stop': 'Railway Station',
                'eta_next_stop': 8
            }
        }
    
    def get_traveler_dashboard(self) -> Dict:
        """Get traveler dashboard data"""
        buses = self.db.get_all_buses()
        routes = {r['route_id']: r for r in self.db.get_all_routes()}
        
        nearby_buses = []
        for bus in buses:
            if bus['status'] == 'active':
                eta = 5 + len(nearby_buses) * 7
                nearby_buses.append({
                    'bus_id': bus['bus_id'],
                    'route': routes.get(bus['route_id'], {}).get('name', 'Unknown'),
                    'eta_minutes': eta,
                    'occupancy': 'Medium' if bus['passenger_count'] < 30 else 'High',
                    'lat': bus['lat'],
                    'lon': bus['lon']
                })
        
        return {
            'nearby_buses': nearby_buses[:3],
            'favorite_routes': ['City Center - Airport'],
            'recent_trips': []
        }
    
    def update_bus_status(self, bus_id: str, data: Dict) -> bool:
        """Update bus status (driver function)"""
        return self.db.update_bus(bus_id, data)
    
    def trigger_sos(self, user_id: str, location: Dict) -> Dict:
        """Handle SOS alert"""
        alert_id = f"SOS_{int(time.time())}"
        alert_data = {
            'alert_id': alert_id,
            'user_id': user_id,
            'lat': location.get('lat', 0),
            'lon': location.get('lon', 0)
        }
        
        if self.db.create_sos_alert(alert_data):
            return {
                'alert_id': alert_id,
                'status': 'sent',
                'message': 'Emergency services notified',
                'estimated_response': '5-10 minutes'
            }
        return {'error': 'Failed to send SOS alert'}

class SmartTransitAPI(BaseHTTPRequestHandler):
    system = SmartTransitSystem()
    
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
        
        if path == '/api/login':
            username = query.get('username', [''])[0]
            password = query.get('password', [''])[0]
            auth_result = self.system.authenticate(username, password)
            response = auth_result if auth_result else {'error': 'Invalid credentials'}
        
        elif path == '/api/dashboard':
            role = query.get('role', [''])[0]
            response = self.system.get_dashboard_data(role)
        
        elif path == '/api/buses':
            response = self.system.get_management_dashboard()['buses']
        
        elif path == '/api/routes':
            response = self.system.db.get_all_routes()
        
        elif path == '/api/stops':
            response = self.system.db.get_all_stops()
        
        else:
            response = {'error': 'Endpoint not found'}
        
        self.wfile.write(json.dumps(response, indent=2, default=str).encode())
    
    def do_POST(self):
        """Handle POST requests"""
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data.decode('utf-8'))
        
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path
        
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        response = {}
        
        if path == '/api/update_bus':
            bus_id = data.get('bus_id')
            success = self.system.update_bus_status(bus_id, data)
            response = {'success': success}
        
        elif path == '/api/sos':
            user_id = data.get('user_id', 'anonymous')
            location = data.get('location', {})
            response = self.system.trigger_sos(user_id, location)
        
        else:
            response = {'error': 'Endpoint not found'}
        
        self.wfile.write(json.dumps(response, indent=2, default=str).encode())onse = auth_result if auth_result else {'error': 'Invalid credentials'}
        
        elif path == '/api/dashboard':
             role = query.get('role', [''])[0]
            response = self.system.get_dashboard_data(role)
        
        elif path == '/api/buses':
            response = self.system.get_management_dashboard()['buses']
        
        elif path == '/api/routes':
            response = self.system.db.get_all_routes()
        
        elif path == '/api/stops':
            response = self.system.db.get_all_stops()
        
        else:
            response = {'error': 'Endpoint not found'}
        
        self.wfile.write(json.dumps(response, indent=2, default=str).encode())
    
    def do_POST(self):
        """Handle POST requests"""
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data.decode('utf-8'))
        
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path
        
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        response = {}
        
        if path == '/api/update_bus':
            bus_id = data.get('bus_id')
            success = self.system.update_bus_status(bus_id, data)
            response = {'success': success}
        
        elif path == '/api/sos':
            user_id = data.get('user_id', 'anonymous')
            location = data.get('location', {})
            response = self.system.trigger_sos(user_id, location)
        
        else:
            response = {'error': 'Endpoint not found'}
        
        self.wfile.write(json.dumps(response, indent=2, default=str).encode())

def run_server(port=8080):
    """Run the SmartTransit server"""
    server = HTTPServer(('localhost', port), SmartTransitAPI)
    print(f"SmartTransit API running on http://localhost:{port}")
    print("Database: SQLite (smarttransit.db)")
    print("Sample Login Credentials:")
    print("  Management: admin / admin123")
    print("  Driver: driver1 / driver123")
    print("  Traveler: user1 / user123")
    print("\nAPI Endpoints:")
    print("  GET /api/login?username=admin&password=admin123")
    print("  GET /api/dashboard?role=management")
    print("  GET /api/buses")
    print("  POST /api/update_bus")
    print("  POST /api/sos")
    server.serve_forever()

if __name__ == '__main__':
    run_server()
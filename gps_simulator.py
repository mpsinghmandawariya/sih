#!/usr/bin/env python3
"""
Enhanced GPS Simulator with realistic movement patterns
"""

import requests
import time
import math
import random
from datetime import datetime

class EnhancedGPSSimulator:
    def __init__(self, api_url="http://localhost:8080"):
        self.api_url = api_url
        self.buses = {
            'BUS-001': {
                'route': [(30.7333, 76.7794), (30.7400, 76.7800), (30.7300, 76.7750), (30.7450, 76.7850)],
                'position_index': 0,
                'progress': 0.0,
                'direction': 1,
                'speed': 25
            },
            'BUS-002': {
                'route': [(30.7400, 76.7800), (30.7300, 76.7750), (30.7450, 76.7850), (30.7333, 76.7794)],
                'position_index': 0,
                'progress': 0.0,
                'direction': 1,
                'speed': 30
            },
            'BUS-003': {
                'route': [(30.7300, 76.7750), (30.7450, 76.7850), (30.7333, 76.7794), (30.7400, 76.7800)],
                'position_index': 0,
                'progress': 0.0,
                'direction': 1,
                'speed': 22
            }
        }
    
    def interpolate_position(self, start, end, progress):
        """Interpolate between two GPS coordinates"""
        lat = start[0] + (end[0] - start[0]) * progress
        lon = start[1] + (end[1] - start[1]) * progress
        return lat, lon
    
    def simulate_realistic_movement(self):
        """Simulate realistic bus movement with stops and traffic"""
        print("🚌 Enhanced GPS Simulation Started")
        print("Real-time tracking with realistic movement patterns")
        
        try:
            while True:
                for bus_id, bus_data in self.buses.items():
                    route = bus_data['route']
                    current_index = bus_data['position_index']
                    progress = bus_data['progress']
                    direction = bus_data['direction']
                    base_speed = bus_data['speed']
                    
                    # Get current and next waypoints
                    current_point = route[current_index]
                    next_index = (current_index + direction) % len(route)
                    next_point = route[next_index]
                    
                    # Interpolate current position
                    current_lat, current_lon = self.interpolate_position(
                        current_point, next_point, progress
                    )
                    
                    # Add realistic variations
                    # Traffic simulation
                    traffic_factor = random.uniform(0.7, 1.3)
                    current_speed = base_speed * traffic_factor
                    
                    # GPS noise
                    lat_noise = random.uniform(-0.0001, 0.0001)
                    lon_noise = random.uniform(-0.0001, 0.0001)
                    
                    final_lat = current_lat + lat_noise
                    final_lon = current_lon + lon_noise
                    
                    # Passenger count simulation
                    passenger_count = random.randint(15, 45)
                    
                    # Fuel consumption
                    fuel_level = max(20, 100 - (time.time() % 3600) / 36)
                    
                    # Update bus position
                    self.update_bus_location(bus_id, final_lat, final_lon, 
                                           current_speed, passenger_count, fuel_level)
                    
                    # Update progress
                    progress_increment = 0.02  # Adjust for speed
                    bus_data['progress'] += progress_increment
                    
                    # Check if reached next waypoint
                    if bus_data['progress'] >= 1.0:
                        bus_data['progress'] = 0.0
                        bus_data['position_index'] = next_index
                        
                        # Simulate bus stop delay
                        print(f"🚏 {bus_id} reached stop, waiting...")
                        time.sleep(2)
                
                print(f"📍 {datetime.now().strftime('%H:%M:%S')} - GPS positions updated")
                time.sleep(3)  # Update every 3 seconds
                
        except KeyboardInterrupt:
            print("\n🛑 GPS Simulation stopped")
    
    def update_bus_location(self, bus_id, lat, lon, speed, passengers, fuel):
        """Update bus location via API"""
        try:
            response = requests.post(f"{self.api_url}/api/update_bus", 
                json={
                    'bus_id': bus_id,
                    'lat': lat,
                    'lon': lon,
                    'speed': speed,
                    'passenger_count': passengers,
                    'fuel_level': fuel,
                    'status': 'active'
                }, timeout=5)
            
            if response.status_code == 200:
                result = response.json()
                if not result.get('success'):
                    print(f"⚠️ Failed to update {bus_id}")
        except requests.exceptions.RequestException as e:
            print(f"❌ API Error for {bus_id}: {e}")

if __name__ == '__main__':
    simulator = EnhancedGPSSimulator()
    simulator.simulate_realistic_movement()
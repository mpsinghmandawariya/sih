#!/usr/bin/env python3
"""
Bus GPS Simulator - Simulates real bus movement for testing
"""

import time
import random
import requests
import json
from datetime import datetime

class BusSimulator:
    def __init__(self, api_url="http://localhost:8080"):
        self.api_url = api_url
        self.buses = {
            'bus001': {
                'route': [(30.7320, 76.7780), (30.7333, 76.7794), (30.7400, 76.7800), (30.7300, 76.7750)],
                'position': 0,
                'direction': 1
            }
        }
    
    def simulate_movement(self):
        """Simulate bus movement along routes"""
        print("🚌 Starting bus simulation...")
        print("Press Ctrl+C to stop")
        
        try:
            while True:
                for bus_id, bus_data in self.buses.items():
                    route = bus_data['route']
                    pos = bus_data['position']
                    direction = bus_data['direction']
                    
                    # Get current and next position
                    current_lat, current_lon = route[pos]
                    
                    # Add some random movement
                    lat_offset = random.uniform(-0.001, 0.001)
                    lon_offset = random.uniform(-0.001, 0.001)
                    
                    new_lat = current_lat + lat_offset
                    new_lon = current_lon + lon_offset
                    speed = random.uniform(15, 35)  # km/h
                    
                    # Update position in tracker
                    self.update_bus_location(bus_id, new_lat, new_lon, speed)
                    
                    # Move to next stop occasionally
                    if random.random() < 0.1:  # 10% chance to move to next stop
                        next_pos = pos + direction
                        if next_pos >= len(route):
                            bus_data['direction'] = -1
                            next_pos = pos - 1
                        elif next_pos < 0:
                            bus_data['direction'] = 1
                            next_pos = pos + 1
                        
                        bus_data['position'] = next_pos
                
                print(f"📍 {datetime.now().strftime('%H:%M:%S')} - Updated bus positions")
                time.sleep(10)  # Update every 10 seconds
                
        except KeyboardInterrupt:
            print("\n🛑 Simulation stopped")
    
    def update_bus_location(self, bus_id, lat, lon, speed):
        """Update bus location in the tracking system"""
        # In a real system, this would be done by GPS devices on buses
        # For simulation, we directly update the tracker
        try:
            from transport_tracker import TransportAPI
            if hasattr(TransportAPI, 'tracker'):
                TransportAPI.tracker.gps.update_location(bus_id, lat, lon, speed)
        except ImportError:
            pass  # Tracker not available

if __name__ == '__main__':
    simulator = BusSimulator()
    simulator.simulate_movement()
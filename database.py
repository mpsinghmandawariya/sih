#!/usr/bin/env python3
"""
Database module for SmartTransit system using SQLite
"""

import sqlite3
import json
from datetime import datetime
from typing import Dict, List, Optional

class Database:
    def __init__(self, db_path: str = "smarttransit.db"):
        self.db_path = db_path
        self.init_database()
    
    def get_connection(self):
        """Get database connection"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn
    
    def init_database(self):
        """Initialize database tables"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Users table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                user_id TEXT PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL,
                name TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Buses table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS buses (
                bus_id TEXT PRIMARY KEY,
                route_id TEXT,
                driver_id TEXT,
                lat REAL DEFAULT 0,
                lon REAL DEFAULT 0,
                speed REAL DEFAULT 0,
                fuel_level REAL DEFAULT 100,
                passenger_count INTEGER DEFAULT 0,
                status TEXT DEFAULT 'inactive',
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Routes table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS routes (
                route_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                stops TEXT,
                distance REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Stops table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS stops (
                stop_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                lat REAL NOT NULL,
                lon REAL NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Trips table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS trips (
                trip_id TEXT PRIMARY KEY,
                bus_id TEXT NOT NULL,
                driver_id TEXT NOT NULL,
                route_id TEXT NOT NULL,
                start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                end_time TIMESTAMP,
                status TEXT DEFAULT 'active',
                passenger_count INTEGER DEFAULT 0,
                fuel_consumed REAL DEFAULT 0
            )
        ''')
        
        # SOS alerts table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sos_alerts (
                alert_id TEXT PRIMARY KEY,
                user_id TEXT,
                lat REAL,
                lon REAL,
                status TEXT DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP
            )
        ''')
        
        # Ratings table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS ratings (
                rating_id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                bus_id TEXT NOT NULL,
                driver_id TEXT,
                rating INTEGER CHECK(rating >= 1 AND rating <= 5),
                comment TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
        
        # Insert sample data if tables are empty
        self.insert_sample_data()
    
    def insert_sample_data(self):
        """Insert sample data if database is empty"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Check if users exist
        cursor.execute("SELECT COUNT(*) FROM users")
        if cursor.fetchone()[0] == 0:
            # Insert sample users
            users = [
                ('admin', 'admin', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'management', 'System Admin'),
                ('driver1', 'driver1', 'b109f3bbbc244eb82441917ed06d618b9008dd09b3befd1b5e07394c706a8bb980b1d7785e5976ec049b46df5f1326af5a2ea6d103fd07c95385ffab0cacbc86', 'driver', 'John Driver'),
                ('user1', 'user1', 'b14361404c078ffd549c03db443c3fede2f3e534d73f78f77301ed97d4a436a9fd9db05ee8b325c0ad36438b43fec78c9', 'traveler', 'Jane Traveler')
            ]
            
            for user_id, username, password_hash, role, name in users:
                cursor.execute('''
                    INSERT INTO users (user_id, username, password_hash, role, name)
                    VALUES (?, ?, ?, ?, ?)
                ''', (user_id, username, password_hash, role, name))
        
        # Insert sample stops
        cursor.execute("SELECT COUNT(*) FROM stops")
        if cursor.fetchone()[0] == 0:
            stops = [
                ('stop1', 'City Center', 30.7333, 76.7794),
                ('stop2', 'Railway Station', 30.7400, 76.7800),
                ('stop3', 'Hospital', 30.7300, 76.7750),
                ('stop4', 'Airport', 30.7450, 76.7850)
            ]
            
            for stop_id, name, lat, lon in stops:
                cursor.execute('''
                    INSERT INTO stops (stop_id, name, lat, lon)
                    VALUES (?, ?, ?, ?)
                ''', (stop_id, name, lat, lon))
        
        # Insert sample routes
        cursor.execute("SELECT COUNT(*) FROM routes")
        if cursor.fetchone()[0] == 0:
            cursor.execute('''
                INSERT INTO routes (route_id, name, stops, distance)
                VALUES (?, ?, ?, ?)
            ''', ('route1', 'City Center - Airport', json.dumps(['stop1', 'stop2', 'stop3', 'stop4']), 25.5))
        
        # Insert sample buses
        cursor.execute("SELECT COUNT(*) FROM buses")
        if cursor.fetchone()[0] == 0:
            for i in range(1, 6):
                bus_id = f'BUS-00{i}'
                status = 'active' if i <= 3 else 'inactive'
                lat = 30.7333 + (i * 0.01) if i <= 3 else 30.7333
                lon = 76.7794 + (i * 0.01) if i <= 3 else 76.7794
                passengers = 15 + (i * 5) if i <= 3 else 0
                fuel = 80 - (i * 10) if i <= 3 else 100
                
                cursor.execute('''
                    INSERT INTO buses (bus_id, route_id, lat, lon, passenger_count, fuel_level, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', (bus_id, 'route1', lat, lon, passengers, fuel, status))
        
        conn.commit()
        conn.close()
    
    # User operations
    def get_user(self, username: str) -> Optional[Dict]:
        """Get user by username"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE username = ?", (username,))
        row = cursor.fetchone()
        conn.close()
        return dict(row) if row else None
    
    def create_user(self, user_data: Dict) -> bool:
        """Create new user"""
        conn = self.get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('''
                INSERT INTO users (user_id, username, password_hash, role, name)
                VALUES (?, ?, ?, ?, ?)
            ''', (user_data['user_id'], user_data['username'], user_data['password_hash'], 
                  user_data['role'], user_data['name']))
            conn.commit()
            return True
        except sqlite3.IntegrityError:
            return False
        finally:
            conn.close()
    
    # Bus operations
    def get_all_buses(self) -> List[Dict]:
        """Get all buses"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM buses")
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]
    
    def get_bus(self, bus_id: str) -> Optional[Dict]:
        """Get bus by ID"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM buses WHERE bus_id = ?", (bus_id,))
        row = cursor.fetchone()
        conn.close()
        return dict(row) if row else None
    
    def update_bus(self, bus_id: str, data: Dict) -> bool:
        """Update bus data"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        set_clauses = []
        values = []
        
        for key, value in data.items():
            if key in ['lat', 'lon', 'speed', 'fuel_level', 'passenger_count', 'status']:
                set_clauses.append(f"{key} = ?")
                values.append(value)
        
        if set_clauses:
            set_clauses.append("last_updated = CURRENT_TIMESTAMP")
            values.append(bus_id)
            
            query = f"UPDATE buses SET {', '.join(set_clauses)} WHERE bus_id = ?"
            cursor.execute(query, values)
            conn.commit()
            success = cursor.rowcount > 0
        else:
            success = False
        
        conn.close()
        return success
    
    def create_bus(self, bus_data: Dict) -> bool:
        """Create new bus"""
        conn = self.get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('''
                INSERT INTO buses (bus_id, route_id, driver_id, status)
                VALUES (?, ?, ?, ?)
            ''', (bus_data['bus_id'], bus_data['route_id'], 
                  bus_data.get('driver_id'), bus_data.get('status', 'inactive')))
            conn.commit()
            return True
        except sqlite3.IntegrityError:
            return False
        finally:
            conn.close()
    
    def delete_bus(self, bus_id: str) -> bool:
        """Delete bus"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM buses WHERE bus_id = ?", (bus_id,))
        conn.commit()
        success = cursor.rowcount > 0
        conn.close()
        return success
    
    # Rating operations
    def add_rating(self, rating_data: Dict) -> bool:
        """Add bus/driver rating"""
        conn = self.get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('''
                INSERT INTO ratings (user_id, bus_id, driver_id, rating, comment)
                VALUES (?, ?, ?, ?, ?)
            ''', (rating_data['user_id'], rating_data['bus_id'], 
                  rating_data.get('driver_id'), rating_data['rating'], 
                  rating_data.get('comment', '')))
            conn.commit()
            return True
        except sqlite3.Error:
            return False
        finally:
            conn.close()
    
    def get_bus_ratings(self, bus_id: str) -> List[Dict]:
        """Get ratings for a bus"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
            SELECT r.*, u.name as user_name 
            FROM ratings r 
            JOIN users u ON r.user_id = u.user_id 
            WHERE r.bus_id = ? 
            ORDER BY r.created_at DESC
        ''', (bus_id,))
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]
    
    def get_average_rating(self, bus_id: str) -> float:
        """Get average rating for a bus"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT AVG(rating) FROM ratings WHERE bus_id = ?", (bus_id,))
        result = cursor.fetchone()[0]
        conn.close()
        return round(result, 1) if result else 0.0
    
    # Route operations
    def get_all_routes(self) -> List[Dict]:
        """Get all routes"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM routes")
        rows = cursor.fetchall()
        conn.close()
        
        routes = []
        for row in rows:
            route = dict(row)
            route['stops'] = json.loads(route['stops']) if route['stops'] else []
            routes.append(route)
        return routes
    
    def get_route(self, route_id: str) -> Optional[Dict]:
        """Get route by ID"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM routes WHERE route_id = ?", (route_id,))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            route = dict(row)
            route['stops'] = json.loads(route['stops']) if route['stops'] else []
            return route
        return None
    
    # Stop operations
    def get_all_stops(self) -> List[Dict]:
        """Get all stops"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM stops")
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]
    
    # Trip operations
    def create_trip(self, trip_data: Dict) -> bool:
        """Create new trip"""
        conn = self.get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('''
                INSERT INTO trips (trip_id, bus_id, driver_id, route_id, passenger_count)
                VALUES (?, ?, ?, ?, ?)
            ''', (trip_data['trip_id'], trip_data['bus_id'], trip_data['driver_id'], 
                  trip_data['route_id'], trip_data.get('passenger_count', 0)))
            conn.commit()
            return True
        except sqlite3.Error:
            return False
        finally:
            conn.close()
    
    def end_trip(self, trip_id: str) -> bool:
        """End a trip"""
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE trips SET status = 'completed', end_time = CURRENT_TIMESTAMP
            WHERE trip_id = ? AND status = 'active'
        ''', (trip_id,))
        conn.commit()
        success = cursor.rowcount > 0
        conn.close()
        return success
    
    # SOS operations
    def create_sos_alert(self, alert_data: Dict) -> bool:
        """Create SOS alert"""
        conn = self.get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('''
                INSERT INTO sos_alerts (alert_id, user_id, lat, lon)
                VALUES (?, ?, ?, ?)
            ''', (alert_data['alert_id'], alert_data['user_id'], 
                  alert_data.get('lat', 0), alert_data.get('lon', 0)))
            conn.commit()
            return True
        except sqlite3.Error:
            return False
        finally:
            conn.close()
#!/usr/bin/env python3
"""
SmartTransit System Launcher
Starts the complete integrated system
"""

import subprocess
import sys
import os
import webbrowser
import time
from threading import Thread

def check_dependencies():
    """Check if required files exist"""
    required_files = [
        'database.py',
        'hackathon_backend.py', 
        'hackathon_app.html',
        'app_integration.js'
    ]
    
    missing_files = []
    for file in required_files:
        if not os.path.exists(file):
            missing_files.append(file)
    
    if missing_files:
        print("❌ Missing required files:")
        for file in missing_files:
            print(f"   - {file}")
        return False
    
    print("✅ All required files found")
    return True

def start_backend():
    """Start the backend server"""
    print("🚀 Starting SmartTransit Backend Server...")
    try:
        subprocess.run([sys.executable, 'hackathon_backend.py'], check=True)
    except KeyboardInterrupt:
        print("\n🛑 Backend server stopped")
    except Exception as e:
        print(f"❌ Backend error: {e}")

def open_frontend():
    """Open the frontend in browser"""
    time.sleep(2)  # Wait for backend to start
    frontend_path = os.path.abspath('hackathon_app.html')
    print(f"🌐 Opening frontend: {frontend_path}")
    webbrowser.open(f'file://{frontend_path}')

def main():
    """Main launcher function"""
    print("🚌 SmartTransit System Launcher")
    print("=" * 40)
    
    # Check dependencies
    if not check_dependencies():
        print("\n❌ System cannot start due to missing files")
        return
    
    print("\n📋 System Components:")
    print("   - SQLite Database (smarttransit.db)")
    print("   - Backend API Server (Port 8080)")
    print("   - Frontend Web Application")
    print("   - Real-time Data Integration")
    
    print("\n🔑 Login Credentials:")
    print("   Management: admin / admin123")
    print("   Driver: driver1 / driver123")
    print("   Traveler: user1 / user123")
    
    print("\n🚀 Starting system...")
    
    # Start frontend in separate thread
    frontend_thread = Thread(target=open_frontend, daemon=True)
    frontend_thread.start()
    
    # Start backend (blocking)
    try:
        start_backend()
    except KeyboardInterrupt:
        print("\n\n🛑 SmartTransit System Stopped")
        print("Thank you for using SmartTransit!")

if __name__ == '__main__':
    main()
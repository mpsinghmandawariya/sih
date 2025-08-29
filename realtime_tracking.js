// Real-time GPS Tracking System

class RealTimeTracker {
    constructor(apiBase) {
        this.apiBase = apiBase;
        this.trackingInterval = null;
        this.simulationInterval = null;
        this.isTracking = false;
    }

    // Start real-time tracking
    startTracking() {
        if (this.isTracking) return;
        
        this.isTracking = true;
        this.trackingInterval = setInterval(() => {
            this.updateBusLocations();
        }, 5000); // Update every 5 seconds
        
        // Start GPS simulation for demo
        this.startGPSSimulation();
        console.log('🔴 Real-time tracking started');
    }

    // Stop tracking
    stopTracking() {
        if (this.trackingInterval) {
            clearInterval(this.trackingInterval);
            this.trackingInterval = null;
        }
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
        this.isTracking = false;
        console.log('⏹️ Real-time tracking stopped');
    }

    // Simulate GPS movement for demo
    startGPSSimulation() {
        const buses = ['BUS-001', 'BUS-002', 'BUS-003'];
        let step = 0;
        
        this.simulationInterval = setInterval(() => {
            buses.forEach((busId, index) => {
                const baseLatitude = 30.7333 + (index * 0.01);
                const baseLongitude = 76.7794 + (index * 0.01);
                
                // Simulate movement along route
                const latOffset = Math.sin(step * 0.1) * 0.005;
                const lonOffset = Math.cos(step * 0.1) * 0.005;
                
                const newLat = baseLatitude + latOffset;
                const newLon = baseLongitude + lonOffset;
                const speed = 20 + Math.random() * 15; // 20-35 km/h
                
                this.updateBusGPS(busId, newLat, newLon, speed);
            });
            step++;
        }, 3000); // Update GPS every 3 seconds
    }

    // Update bus GPS coordinates
    async updateBusGPS(busId, lat, lon, speed) {
        try {
            await fetch(`${this.apiBase}/update_bus`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bus_id: busId,
                    lat: lat,
                    lon: lon,
                    speed: speed
                })
            });
        } catch (error) {
            console.error('GPS update error:', error);
        }
    }

    // Get live bus locations
    async updateBusLocations() {
        try {
            const response = await fetch(`${this.apiBase}/buses`);
            const buses = await response.json();
            
            if (buses && !buses.error) {
                this.displayLiveBuses(buses);
                this.updateMapMarkers(buses);
            }
        } catch (error) {
            console.error('Location update error:', error);
        }
    }

    // Display live buses in UI
    displayLiveBuses(buses) {
        const activeBuses = buses.filter(bus => bus.status === 'active');
        
        // Update traveler dashboard
        const travelerBusList = document.querySelector('#traveler .bus-list');
        if (travelerBusList) {
            travelerBusList.innerHTML = activeBuses.map(bus => `
                <div class="bus-item" onclick="focusBusOnMap('${bus.bus_id}')">
                    <div>
                        <strong>${bus.bus_id}</strong><br>
                        <small>${bus.route}</small><br>
                        <span style="color: #10b981;">🔴 Live • ${Math.round(bus.speed || 0)} km/h</span>
                    </div>
                    <div>
                        <span class="status-badge status-active">
                            ${this.calculateETA(bus)} min
                        </span>
                    </div>
                </div>
            `).join('');
        }
    }

    // Calculate ETA based on distance and speed
    calculateETA(bus) {
        const distance = Math.random() * 5 + 1; // Mock distance 1-6 km
        const speed = bus.speed || 25;
        return Math.round((distance / speed) * 60);
    }

    // Update map markers using city map
    updateMapMarkers(buses) {
        if (window.cityMap) {
            window.cityMap.updateBuses(buses);
        }
        
        // Also update traveler map if exists
        if (window.travelerMap) {
            window.travelerMap.updateBuses(buses);
        }
    }
}

// Bus popup on map click
function showBusPopup(busId, lat, lon) {
    const popup = `
        <div id="busPopup" class="modal" style="display: block;">
            <div class="modal-content" style="max-width: 400px;">
                <span class="close" onclick="closeBusPopup()">&times;</span>
                <h3>🚌 ${busId} - Live Tracking</h3>
                
                <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 15px 0;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                        <div><strong>Status:</strong> 🔴 Live</div>
                        <div><strong>Speed:</strong> ${Math.round(Math.random() * 15 + 20)} km/h</div>
                        <div><strong>Latitude:</strong> ${lat.toFixed(4)}</div>
                        <div><strong>Longitude:</strong> ${lon.toFixed(4)}</div>
                    </div>
                </div>
                
                <div style="background: #e0f2fe; padding: 10px; border-radius: 6px; margin: 10px 0;">
                    <strong>📍 Current Location:</strong><br>
                    Near ${['City Center', 'Railway Station', 'Hospital'][Math.floor(Math.random() * 3)]}
                </div>
                
                <div style="background: #f0fdf4; padding: 10px; border-radius: 6px; margin: 10px 0;">
                    <strong>⏱️ Next Stop:</strong> Railway Station (${Math.floor(Math.random() * 8 + 2)} min)
                </div>
                
                <button class="btn btn-primary" onclick="trackThisBus('${busId}')">📱 Track This Bus</button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', popup);
}

function closeBusPopup() {
    const popup = document.getElementById('busPopup');
    if (popup) popup.remove();
}

function trackThisBus(busId) {
    alert(`📱 Now tracking ${busId}! You'll receive notifications about arrival times.`);
    closeBusPopup();
}

function focusBusOnMap(busId) {
    const marker = document.getElementById(`marker-${busId}`);
    if (marker) {
        marker.style.animation = 'pulse 0.5s ease-in-out 3';
        marker.style.background = '#f59e0b';
        setTimeout(() => {
            marker.style.background = '#3b82f6';
        }, 1500);
    }
}

// Live tracking controls
function toggleTracking() {
    if (window.tracker && window.tracker.isTracking) {
        window.tracker.stopTracking();
        updateTrackingButton(false);
    } else {
        if (!window.tracker) {
            window.tracker = new RealTimeTracker(app.apiBase);
        }
        window.tracker.startTracking();
        updateTrackingButton(true);
    }
}

function updateTrackingButton(isTracking) {
    const button = document.getElementById('trackingToggle');
    if (button) {
        button.textContent = isTracking ? '⏹️ Stop Tracking' : '🔴 Start Live Tracking';
        button.className = isTracking ? 'btn btn-warning' : 'btn btn-success';
    }
}

// Initialize tracking and maps on page load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize city maps
    setTimeout(() => {
        if (document.getElementById('cityMapContainer')) {
            window.cityMap = new CityMap('cityMapContainer');
            window.cityMap.createMap();
        }
        
        if (document.getElementById('travelerMapContainer')) {
            window.travelerMap = new CityMap('travelerMapContainer');
            window.travelerMap.createMap();
        }
        
        // Update city display
        updateCityDisplay();
        
        // Auto-start tracking for demo
        if (!window.tracker) {
            window.tracker = new RealTimeTracker(app.apiBase);
            window.tracker.startTracking();
        }
    }, 2000);
});

// Update city display in UI
function updateCityDisplay() {
    if (window.citySelector) {
        const cityName = citySelector.getCurrentCityName();
        const display = document.getElementById('currentCityDisplay');
        if (display) {
            display.textContent = `📍 ${cityName}`;
        }
    }
}
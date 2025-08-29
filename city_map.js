// Simple City Map Implementation

class CityMap {
    constructor(containerId) {
        this.containerId = containerId;
        this.buses = [];
        this.stops = [
            { id: 'stop1', name: 'City Center', x: 25, y: 30, lat: 30.7333, lon: 76.7794 },
            { id: 'stop2', name: 'Railway Station', x: 60, y: 45, lat: 30.7400, lon: 76.7800 },
            { id: 'stop3', name: 'Hospital', x: 40, y: 70, lat: 30.7300, lon: 76.7750 },
            { id: 'stop4', name: 'Airport', x: 75, y: 25, lat: 30.7450, lon: 76.7850 }
        ];
        this.roads = [
            { from: { x: 25, y: 30 }, to: { x: 60, y: 45 } },
            { from: { x: 60, y: 45 }, to: { x: 40, y: 70 } },
            { from: { x: 40, y: 70 }, to: { x: 75, y: 25 } },
            { from: { x: 75, y: 25 }, to: { x: 25, y: 30 } }
        ];
    }

    createMap() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        container.innerHTML = `
            <div class="city-map" style="
                position: relative; 
                width: 100%; 
                height: 400px; 
                background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%);
                border-radius: 12px;
                overflow: hidden;
                border: 2px solid #d1d5db;
            ">
                <!-- City Background -->
                <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0.1;">
                    ${this.createCityGrid()}
                </div>
                
                <!-- Roads -->
                <svg style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1;">
                    ${this.createRoads()}
                </svg>
                
                <!-- Landmarks -->
                ${this.createLandmarks()}
                
                <!-- Bus Stops -->
                ${this.createBusStops()}
                
                <!-- Buses Container -->
                <div id="busesContainer" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 10;"></div>
                
                <!-- Map Legend -->
                <div style="position: absolute; top: 10px; right: 10px; background: rgba(255,255,255,0.9); padding: 8px; border-radius: 6px; font-size: 11px;">
                    <div>🚌 Active Bus</div>
                    <div>🚏 Bus Stop</div>
                    <div>🏢 Landmark</div>
                </div>
                
                <!-- Live Status -->
                <div id="mapStatus" style="position: absolute; bottom: 10px; left: 10px; background: rgba(16,185,129,0.9); color: white; padding: 6px 12px; border-radius: 15px; font-size: 12px; font-weight: 500;">
                    🔴 LIVE TRACKING
                </div>
            </div>
        `;
    }

    createCityGrid() {
        let grid = '';
        for (let i = 0; i < 20; i++) {
            for (let j = 0; j < 15; j++) {
                grid += `<div style="position: absolute; left: ${i*5}%; top: ${j*6.67}%; width: 4%; height: 5%; border: 1px solid #ccc; opacity: 0.3;"></div>`;
            }
        }
        return grid;
    }

    createRoads() {
        return this.roads.map(road => `
            <line x1="${road.from.x}%" y1="${road.from.y}%" 
                  x2="${road.to.x}%" y2="${road.to.y}%" 
                  stroke="#6b7280" stroke-width="4" opacity="0.8"/>
            <line x1="${road.from.x}%" y1="${road.from.y}%" 
                  x2="${road.to.x}%" y2="${road.to.y}%" 
                  stroke="#f3f4f6" stroke-width="2" stroke-dasharray="8,4"/>
        `).join('');
    }

    createLandmarks() {
        const landmarks = [
            { name: '🏛️ City Hall', x: 20, y: 20 },
            { name: '🏪 Mall', x: 50, y: 35 },
            { name: '🏥 Hospital', x: 35, y: 65 },
            { name: '✈️ Airport', x: 70, y: 20 },
            { name: '🚉 Railway', x: 55, y: 40 },
            { name: '🏫 University', x: 80, y: 60 },
            { name: '🏞️ Park', x: 15, y: 55 }
        ];

        return landmarks.map(landmark => `
            <div style="position: absolute; left: ${landmark.x}%; top: ${landmark.y}%; 
                        background: rgba(59,130,246,0.1); border: 1px solid #3b82f6;
                        padding: 2px 4px; border-radius: 4px; font-size: 9px;
                        white-space: nowrap; pointer-events: none;">
                ${landmark.name}
            </div>
        `).join('');
    }

    createBusStops() {
        return this.stops.map(stop => `
            <div class="bus-stop" style="position: absolute; left: ${stop.x}%; top: ${stop.y}%; 
                                        transform: translate(-50%, -50%); z-index: 5;
                                        background: #10b981; color: white; 
                                        width: 24px; height: 24px; border-radius: 50%;
                                        display: flex; align-items: center; justify-content: center;
                                        font-size: 12px; cursor: pointer; box-shadow: 0 2px 8px rgba(16,185,129,0.4);"
                 onclick="showStopInfo('${stop.id}', '${stop.name}')" title="${stop.name}">
                🚏
            </div>
            <div style="position: absolute; left: ${stop.x}%; top: ${stop.y + 8}%; 
                        transform: translateX(-50%); font-size: 10px; font-weight: 500;
                        background: rgba(255,255,255,0.9); padding: 2px 4px; border-radius: 3px;
                        white-space: nowrap; pointer-events: none;">
                ${stop.name}
            </div>
        `).join('');
    }

    updateBuses(buses) {
        const container = document.getElementById('busesContainer');
        if (!container) return;

        const activeBuses = buses.filter(bus => bus.status === 'active');
        
        container.innerHTML = activeBuses.map(bus => {
            const position = this.convertGPSToMapPosition(bus.lat, bus.lon);
            return `
                <div class="bus-marker" id="bus-${bus.bus_id}" 
                     style="position: absolute; left: ${position.x}%; top: ${position.y}%;
                            transform: translate(-50%, -50%); z-index: 15;
                            background: #3b82f6; color: white; 
                            padding: 4px 8px; border-radius: 12px;
                            font-size: 10px; font-weight: bold; cursor: pointer;
                            animation: busMove 0.5s ease-in-out;
                            box-shadow: 0 2px 12px rgba(59,130,246,0.5);"
                     onclick="showBusInfo('${bus.bus_id}', ${bus.lat}, ${bus.lon})"
                     title="Bus ${bus.bus_id} - ${Math.round(bus.speed || 0)} km/h">
                    🚌 ${bus.bus_id}
                </div>
            `;
        }).join('');

        // Update status
        const statusEl = document.getElementById('mapStatus');
        if (statusEl) {
            statusEl.innerHTML = `🔴 LIVE • ${activeBuses.length} buses tracked`;
        }
    }

    convertGPSToMapPosition(lat, lon) {
        // Convert GPS coordinates to map percentage positions
        const latRange = { min: 30.7250, max: 30.7500 };
        const lonRange = { min: 76.7700, max: 76.7900 };
        
        const x = ((lon - lonRange.min) / (lonRange.max - lonRange.min)) * 80 + 10;
        const y = ((latRange.max - lat) / (latRange.max - latRange.min)) * 80 + 10;
        
        return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
    }
}

// Map interaction functions
function showStopInfo(stopId, stopName) {
    const popup = `
        <div id="stopInfoPopup" class="modal" style="display: block;">
            <div class="modal-content" style="max-width: 350px;">
                <span class="close" onclick="closeStopInfo()">&times;</span>
                <h3>🚏 ${stopName}</h3>
                
                <div style="background: #f0fdf4; padding: 12px; border-radius: 8px; margin: 15px 0;">
                    <strong>📍 Stop Information</strong><br>
                    <div style="margin-top: 8px; font-size: 14px;">
                        Stop ID: ${stopId}<br>
                        Status: Active<br>
                        Facilities: Shelter, Seating
                    </div>
                </div>
                
                <div style="background: #eff6ff; padding: 12px; border-radius: 8px; margin: 10px 0;">
                    <strong>🚌 Next Arrivals</strong><br>
                    <div style="margin-top: 8px; font-size: 13px;">
                        BUS-001: 3 minutes<br>
                        BUS-002: 8 minutes<br>
                        BUS-003: 12 minutes
                    </div>
                </div>
                
                <button class="btn btn-primary" onclick="setFavoriteStop('${stopId}')">⭐ Add to Favorites</button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', popup);
}

function closeStopInfo() {
    const popup = document.getElementById('stopInfoPopup');
    if (popup) popup.remove();
}

function setFavoriteStop(stopId) {
    alert(`⭐ Stop ${stopId} added to favorites!`);
    closeStopInfo();
}

function showBusInfo(busId, lat, lon) {
    showBusPopup(busId, lat, lon);
}

// Initialize city map
let cityMap;

function initializeCityMap() {
    cityMap = new CityMap('cityMapContainer');
    cityMap.createMap();
}

// CSS for animations
const mapStyles = `
    <style>
        @keyframes busMove {
            0% { transform: translate(-50%, -50%) scale(0.8); }
            100% { transform: translate(-50%, -50%) scale(1); }
        }
        
        .bus-marker:hover {
            transform: translate(-50%, -50%) scale(1.2) !important;
            z-index: 20 !important;
        }
        
        .bus-stop:hover {
            transform: translate(-50%, -50%) scale(1.3) !important;
            background: #059669 !important;
        }
    </style>
`;

document.head.insertAdjacentHTML('beforeend', mapStyles);
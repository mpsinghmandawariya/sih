// City Selection System

class CitySelector {
    constructor() {
        this.cities = {
            chandigarh: {
                name: 'Chandigarh',
                country: 'India',
                coordinates: { lat: 30.7333, lon: 76.7794 },
                stops: [
                    { id: 'stop1', name: 'City Center', x: 25, y: 30, lat: 30.7333, lon: 76.7794 },
                    { id: 'stop2', name: 'Railway Station', x: 60, y: 45, lat: 30.7400, lon: 76.7800 },
                    { id: 'stop3', name: 'Hospital', x: 40, y: 70, lat: 30.7300, lon: 76.7750 },
                    { id: 'stop4', name: 'Airport', x: 75, y: 25, lat: 30.7450, lon: 76.7850 }
                ],
                landmarks: [
                    { name: '🏛️ City Hall', x: 20, y: 20 },
                    { name: '🏪 Mall', x: 50, y: 35 },
                    { name: '🏥 Hospital', x: 35, y: 65 },
                    { name: '✈️ Airport', x: 70, y: 20 }
                ]
            },
            pune: {
                name: 'Pune',
                country: 'India',
                coordinates: { lat: 18.5204, lon: 73.8567 },
                stops: [
                    { id: 'stop1', name: 'Shivaji Nagar', x: 30, y: 25, lat: 18.5304, lon: 73.8467 },
                    { id: 'stop2', name: 'Pune Station', x: 50, y: 50, lat: 18.5204, lon: 73.8567 },
                    { id: 'stop3', name: 'Koregaon Park', x: 70, y: 35, lat: 18.5404, lon: 73.8667 },
                    { id: 'stop4', name: 'Hadapsar', x: 45, y: 75, lat: 18.5104, lon: 73.8767 }
                ],
                landmarks: [
                    { name: '🏛️ PMC', x: 25, y: 20 },
                    { name: '🏫 University', x: 65, y: 30 },
                    { name: '🏥 Sassoon', x: 40, y: 40 },
                    { name: '🏪 Phoenix Mall', x: 60, y: 60 }
                ]
            },
            jaipur: {
                name: 'Jaipur',
                country: 'India',
                coordinates: { lat: 26.9124, lon: 75.7873 },
                stops: [
                    { id: 'stop1', name: 'Pink City', x: 35, y: 40, lat: 26.9224, lon: 75.7773 },
                    { id: 'stop2', name: 'Railway Station', x: 55, y: 30, lat: 26.9124, lon: 75.7873 },
                    { id: 'stop3', name: 'Amber Fort', x: 20, y: 20, lat: 26.9324, lon: 75.7673 },
                    { id: 'stop4', name: 'Airport', x: 80, y: 60, lat: 26.9024, lon: 75.8073 }
                ],
                landmarks: [
                    { name: '🏰 City Palace', x: 30, y: 35 },
                    { name: '🕌 Hawa Mahal', x: 40, y: 45 },
                    { name: '🏛️ Amber Fort', x: 15, y: 15 },
                    { name: '✈️ Airport', x: 75, y: 55 }
                ]
            }
        };
        this.currentCity = 'chandigarh';
    }

    showCitySelector() {
        const modal = `
            <div id="citySelectorModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 500px;">
                    <span class="close" onclick="closeCitySelector()">&times;</span>
                    <h3>🌍 Select Your City</h3>
                    <p style="color: #666; margin-bottom: 20px;">Choose your city to view local transport information</p>
                    
                    <div class="city-grid" style="display: grid; grid-template-columns: 1fr; gap: 15px;">
                        ${Object.entries(this.cities).map(([key, city]) => `
                            <div class="city-option" onclick="selectCity('${key}')" 
                                 style="padding: 15px; border: 2px solid ${key === this.currentCity ? '#3b82f6' : '#e5e7eb'}; 
                                        border-radius: 12px; cursor: pointer; transition: all 0.3s ease;
                                        background: ${key === this.currentCity ? '#eff6ff' : 'white'};">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <div>
                                        <h4 style="margin: 0; color: #1e293b;">${city.name}</h4>
                                        <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px;">${city.country}</p>
                                    </div>
                                    <div style="font-size: 24px;">
                                        ${key === 'chandigarh' ? '🏛️' : key === 'pune' ? '🏫' : '🏰'}
                                    </div>
                                </div>
                                <div style="margin-top: 10px; font-size: 12px; color: #64748b;">
                                    ${city.stops.length} stops • ${city.landmarks.length} landmarks
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div style="margin-top: 20px; padding: 15px; background: #f8fafc; border-radius: 8px;">
                        <h4 style="margin: 0 0 10px 0; color: #1e293b;">Current Selection:</h4>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span style="font-size: 20px;">📍</span>
                            <span style="font-weight: 500;">${this.cities[this.currentCity].name}</span>
                        </div>
                    </div>
                    
                    <button class="btn btn-primary" onclick="applyCitySelection()" style="width: 100%; margin-top: 15px;">
                        Apply Selection
                    </button>
                </div>
            </div>
            
            <style>
                .city-option:hover {
                    border-color: #3b82f6 !important;
                    background: #eff6ff !important;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
                }
            </style>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    selectCity(cityKey) {
        this.currentCity = cityKey;
        
        // Update visual selection
        document.querySelectorAll('.city-option').forEach(option => {
            option.style.border = '2px solid #e5e7eb';
            option.style.background = 'white';
        });
        
        event.target.closest('.city-option').style.border = '2px solid #3b82f6';
        event.target.closest('.city-option').style.background = '#eff6ff';
        
        // Update current selection display
        const currentSelection = document.querySelector('#citySelectorModal .btn-primary').previousElementSibling;
        currentSelection.querySelector('span:last-child').textContent = this.cities[cityKey].name;
    }

    applyCitySelection() {
        // Update city data in maps and system
        this.updateCityData();
        
        // Close modal
        closeCitySelector();
        
        // Show success message
        this.showCityChangeNotification();
        
        // Update city display
        if (window.updateCityDisplay) {
            updateCityDisplay();
        }
        
        // Reload dashboard data for new city
        if (window.app) {
            app.loadDashboardData();
        }
    }

    updateCityData() {
        const cityData = this.cities[this.currentCity];
        
        // Update city maps if they exist
        if (window.cityMap) {
            window.cityMap.stops = cityData.stops;
            window.cityMap.landmarks = cityData.landmarks;
            window.cityMap.createMap();
        }
        
        if (window.travelerMap) {
            window.travelerMap.stops = cityData.stops;
            window.travelerMap.landmarks = cityData.landmarks;
            window.travelerMap.createMap();
        }
        
        // Store selection in localStorage
        localStorage.setItem('selectedCity', this.currentCity);
    }

    showCityChangeNotification() {
        const cityName = this.cities[this.currentCity].name;
        const notification = `
            <div id="cityNotification" style="position: fixed; top: 20px; right: 20px; z-index: 1000;
                                             background: #10b981; color: white; padding: 15px 20px;
                                             border-radius: 8px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
                                             animation: slideIn 0.3s ease-out;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 20px;">📍</span>
                    <div>
                        <div style="font-weight: 600;">City Updated!</div>
                        <div style="font-size: 14px; opacity: 0.9;">Now showing ${cityName} transport data</div>
                    </div>
                </div>
            </div>
            
            <style>
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            </style>
        `;
        
        document.body.insertAdjacentHTML('beforeend', notification);
        
        // Auto-remove notification after 3 seconds
        setTimeout(() => {
            const notif = document.getElementById('cityNotification');
            if (notif) notif.remove();
        }, 3000);
    }

    loadSavedCity() {
        const saved = localStorage.getItem('selectedCity');
        if (saved && this.cities[saved]) {
            this.currentCity = saved;
            this.updateCityData();
        }
    }

    getCurrentCityName() {
        return this.cities[this.currentCity].name;
    }
}

// Global functions
let citySelector = new CitySelector();

function showCitySelector() {
    citySelector.showCitySelector();
}

function closeCitySelector() {
    const modal = document.getElementById('citySelectorModal');
    if (modal) modal.remove();
}

function selectCity(cityKey) {
    citySelector.selectCity(cityKey);
}

function applyCitySelection() {
    citySelector.applyCitySelection();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    citySelector.loadSavedCity();
});
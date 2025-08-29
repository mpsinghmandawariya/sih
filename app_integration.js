// SmartTransit Frontend-Backend Integration
class SmartTransitApp {
    constructor() {
        this.apiBase = 'http://localhost:8080/api';
        this.currentUser = null;
        this.currentRole = null;
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.checkSession();
    }
    
    setupEventListeners() {
        // Login functionality
        document.addEventListener('DOMContentLoaded', () => {
            this.addLoginModal();
            this.loadDashboardData();
        });
    }
    
    addLoginModal() {
        const loginModal = `
            <div id="loginModal" class="modal" style="display: block;">
                <div class="modal-content">
                    <h3>🚌 SmartTransit Login</h3>
                    <div class="form-group">
                        <label>Username</label>
                        <input type="text" id="loginUsername" placeholder="Enter username">
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="loginPassword" placeholder="Enter password">
                    </div>
                    <button class="btn btn-primary" onclick="app.login()">Login</button>
                    <div style="margin-top: 15px; font-size: 12px; color: #666;">
                        <p><strong>Demo Credentials:</strong></p>
                        <p>Management: admin / admin123</p>
                        <p>Driver: driver1 / driver123</p>
                        <p>Traveler: user1 / user123</p>
                    </div>
                </div>
            </div>
        `;
        
        if (!document.getElementById('loginModal')) {
            document.body.insertAdjacentHTML('beforeend', loginModal);
        }
    }
    
    async login() {
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            const response = await fetch(`${this.apiBase}/login?username=${username}&password=${password}`);
            const result = await response.json();
            
            if (result.error) {
                alert('Login failed: ' + result.error);
                return;
            }
            
            this.currentUser = result;
            this.currentRole = result.role;
            
            document.getElementById('loginModal').style.display = 'none';
            this.switchRole(result.role);
            this.loadDashboardData();
            
        } catch (error) {
            alert('Login error: ' + error.message);
        }
    }
    
    async loadDashboardData() {
        if (!this.currentRole) return;
        
        try {
            const response = await fetch(`${this.apiBase}/dashboard?role=${this.currentRole}`);
            const data = await response.json();
            
            this.updateDashboard(data);
            
        } catch (error) {
            console.error('Dashboard load error:', error);
        }
    }
    
    updateDashboard(data) {
        if (this.currentRole === 'management') {
            this.updateManagementDashboard(data);
        } else if (this.currentRole === 'driver') {
            this.updateDriverDashboard(data);
        } else if (this.currentRole === 'traveler') {
            this.updateTravelerDashboard(data);
        }
    }
    
    updateManagementDashboard(data) {
        if (data.stats) {
            const stats = data.stats;
            document.querySelector('.card:nth-child(1) .stat-value').textContent = stats.active_buses;
            document.querySelector('.card:nth-child(2) .stat-value').textContent = stats.on_time_performance + '%';
            document.querySelector('.card:nth-child(3) .stat-value').textContent = stats.total_passengers;
            document.querySelector('.card:nth-child(4) .stat-value').textContent = stats.avg_fuel_level + '%';
        }
        if (data.buses) {
            displayBusesWithRatings(data.buses);
        }
    }
    
    updateDriverDashboard(data) {
        if (data.current_trip) {
            const trip = data.current_trip;
            document.querySelector('#driver .card:nth-child(2) .stat-value').textContent = trip.passengers;
            document.querySelector('#driver .card:nth-child(3) .stat-value').textContent = trip.fuel_level + '%';
            document.getElementById('passengerCount').value = trip.passengers;
            document.getElementById('fuelLevel').value = trip.fuel_level;
        }
    }
    
    updateTravelerDashboard(data) {
        if (data.nearby_buses) {
            const busList = document.querySelector('#traveler .bus-list');
            if (busList) {
                busList.innerHTML = data.nearby_buses.map(bus => `
                    <div class="bus-item">
                        <div>
                            <strong>${bus.bus_id}</strong><br>
                            <small>${bus.route}</small>
                        </div>
                        <div>
                            <span class="status-badge status-active">${bus.eta_minutes} min</span>
                        </div>
                    </div>
                `).join('');
            }
        }
    }
    
    async updateBusStatus() {
        const busId = 'BUS-001'; // Current bus for demo
        const passengerCount = document.getElementById('passengerCount').value;
        const fuelLevel = document.getElementById('fuelLevel').value;
        
        try {
            const response = await fetch(`${this.apiBase}/update_bus`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bus_id: busId,
                    passenger_count: parseInt(passengerCount),
                    fuel_level: parseFloat(fuelLevel)
                })
            });
            
            const result = await response.json();
            if (result.success) {
                alert('Bus status updated successfully!');
                this.loadDashboardData();
            }
            
        } catch (error) {
            alert('Update failed: ' + error.message);
        }
    }
    
    async triggerSOS() {
        try {
            const response = await fetch(`${this.apiBase}/sos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: this.currentUser?.name || 'anonymous',
                    location: { lat: 30.7333, lon: 76.7794 }
                })
            });
            
            const result = await response.json();
            alert(`🚨 SOS Alert Sent!\nAlert ID: ${result.alert_id}\n${result.message}`);
            
        } catch (error) {
            alert('SOS failed: ' + error.message);
        }
    }
    
    switchRole(role) {
        // Update role buttons
        document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[onclick="switchRole('${role}')"]`).classList.add('active');
        
        // Update dashboard
        document.querySelectorAll('.dashboard').forEach(dash => dash.classList.remove('active'));
        document.getElementById(role).classList.add('active');
        
        // Update header
        const roles = {
            management: { title: 'Management Dashboard', subtitle: 'Monitor and manage your transport fleet' },
            driver: { title: 'Driver Panel', subtitle: 'Manage your trips and update status' },
            traveler: { title: 'Traveler Dashboard', subtitle: 'Find buses and track your journey' }
        };
        
        document.getElementById('pageTitle').textContent = roles[role].title;
        document.getElementById('pageSubtitle').textContent = roles[role].subtitle;
    }
    
    checkSession() {
        // Check if user is already logged in (simple session check)
        const savedUser = localStorage.getItem('smarttransit_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.currentRole = this.currentUser.role;
            document.getElementById('loginModal').style.display = 'none';
        }
    }
    
    logout() {
        this.currentUser = null;
        this.currentRole = null;
        localStorage.removeItem('smarttransit_user');
        document.getElementById('loginModal').style.display = 'block';
    }
}

// Initialize app
const app = new SmartTransitApp();

// Global functions for HTML onclick events
function switchRole(role) {
    app.currentRole = role;
    app.switchRole(role);
    app.loadDashboardData();
}

function triggerSOS() {
    app.triggerSOS();
}

function openModal(modalType) {
    document.getElementById(modalType + 'Modal').style.display = 'block';
}

function closeModal(modalType) {
    document.getElementById(modalType + 'Modal').style.display = 'none';
}

// Auto-refresh data every 30 seconds
setInterval(() => {
    if (app.currentRole) {
        app.loadDashboardData();
    }
}, 30000);
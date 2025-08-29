// Dynamic Features for Bus Management and Rating System

class BusManager {
    constructor(apiBase) {
        this.apiBase = apiBase;
    }

    // Add new bus
    async addBus(busData) {
        try {
            const response = await fetch(`${this.apiBase}/add_bus`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(busData)
            });
            const result = await response.json();
            return result.success;
        } catch (error) {
            console.error('Add bus error:', error);
            return false;
        }
    }

    // Delete bus
    async deleteBus(busId) {
        try {
            const response = await fetch(`${this.apiBase}/delete_bus`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bus_id: busId })
            });
            const result = await response.json();
            return result.success;
        } catch (error) {
            console.error('Delete bus error:', error);
            return false;
        }
    }

    // Get bus details with ratings
    async getBusDetails(busId) {
        try {
            const response = await fetch(`${this.apiBase}/bus_details?id=${busId}`);
            return await response.json();
        } catch (error) {
            console.error('Get bus details error:', error);
            return null;
        }
    }

    // Add rating
    async addRating(ratingData) {
        try {
            const response = await fetch(`${this.apiBase}/add_rating`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ratingData)
            });
            const result = await response.json();
            return result.success;
        } catch (error) {
            console.error('Add rating error:', error);
            return false;
        }
    }
}

// Dynamic UI Functions
function showAddBusModal() {
    const modal = `
        <div id="addBusModal" class="modal" style="display: block;">
            <div class="modal-content">
                <span class="close" onclick="closeAddBusModal()">&times;</span>
                <h3>🚌 Add New Bus</h3>
                <div class="form-group">
                    <label>Bus ID</label>
                    <input type="text" id="newBusId" placeholder="e.g., BUS-006">
                </div>
                <div class="form-group">
                    <label>Route</label>
                    <select id="newBusRoute">
                        <option value="route1">City Center - Airport</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select id="newBusStatus">
                        <option value="inactive">Inactive</option>
                        <option value="active">Active</option>
                        <option value="maintenance">Maintenance</option>
                    </select>
                </div>
                <button class="btn btn-primary" onclick="addNewBus()">Add Bus</button>
            </div>
        </div>
    `;
    
    if (!document.getElementById('addBusModal')) {
        document.body.insertAdjacentHTML('beforeend', modal);
    }
}

function closeAddBusModal() {
    const modal = document.getElementById('addBusModal');
    if (modal) modal.remove();
}

async function addNewBus() {
    const busManager = new BusManager(app.apiBase);
    
    const busData = {
        bus_id: document.getElementById('newBusId').value,
        route_id: document.getElementById('newBusRoute').value,
        status: document.getElementById('newBusStatus').value
    };
    
    if (!busData.bus_id) {
        alert('Please enter a Bus ID');
        return;
    }
    
    const success = await busManager.addBus(busData);
    if (success) {
        alert('✅ Bus added successfully!');
        closeAddBusModal();
        app.loadDashboardData();
    } else {
        alert('❌ Failed to add bus. Bus ID might already exist.');
    }
}

function showBusDetails(busId) {
    const busManager = new BusManager(app.apiBase);
    
    busManager.getBusDetails(busId).then(data => {
        if (data && !data.error) {
            const modal = `
                <div id="busDetailsModal" class="modal" style="display: block;">
                    <div class="modal-content" style="max-width: 600px;">
                        <span class="close" onclick="closeBusDetailsModal()">&times;</span>
                        <h3>🚌 ${data.bus.bus_id} Details</h3>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0;">
                            <div>
                                <strong>Status:</strong> ${data.bus.status}<br>
                                <strong>Passengers:</strong> ${data.bus.passenger_count}<br>
                                <strong>Fuel:</strong> ${data.bus.fuel_level}%
                            </div>
                            <div>
                                <strong>Average Rating:</strong> 
                                <span style="color: #f59e0b;">${'⭐'.repeat(Math.round(data.average_rating))} ${data.average_rating}/5</span>
                            </div>
                        </div>
                        
                        <h4>Recent Reviews</h4>
                        <div style="max-height: 200px; overflow-y: auto; margin: 10px 0;">
                            ${data.ratings.length > 0 ? 
                                data.ratings.map(rating => `
                                    <div style="border: 1px solid #e5e7eb; padding: 10px; margin: 5px 0; border-radius: 5px;">
                                        <div style="display: flex; justify-content: space-between;">
                                            <strong>${rating.user_name}</strong>
                                            <span>${'⭐'.repeat(rating.rating)}</span>
                                        </div>
                                        <p style="margin: 5px 0; color: #666;">${rating.comment || 'No comment'}</p>
                                        <small style="color: #999;">${new Date(rating.created_at).toLocaleDateString()}</small>
                                    </div>
                                `).join('') : 
                                '<p style="color: #666; text-align: center;">No reviews yet</p>'
                            }
                        </div>
                        
                        <div style="display: flex; gap: 10px; margin-top: 20px;">
                            <button class="btn btn-primary" onclick="showRatingModal('${busId}')">Rate This Bus</button>
                            <button class="btn btn-warning" onclick="deleteBus('${busId}')">Delete Bus</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', modal);
        }
    });
}

function closeBusDetailsModal() {
    const modal = document.getElementById('busDetailsModal');
    if (modal) modal.remove();
}

function showRatingModal(busId) {
    const modal = `
        <div id="ratingModal" class="modal" style="display: block;">
            <div class="modal-content">
                <span class="close" onclick="closeRatingModal()">&times;</span>
                <h3>⭐ Rate Bus ${busId}</h3>
                
                <div class="form-group">
                    <label>Rating</label>
                    <div style="font-size: 24px; margin: 10px 0;">
                        <span class="star" data-rating="1" onclick="setRating(1)">☆</span>
                        <span class="star" data-rating="2" onclick="setRating(2)">☆</span>
                        <span class="star" data-rating="3" onclick="setRating(3)">☆</span>
                        <span class="star" data-rating="4" onclick="setRating(4)">☆</span>
                        <span class="star" data-rating="5" onclick="setRating(5)">☆</span>
                    </div>
                </div>
                
                <div class="form-group">
                    <label>Comment (Optional)</label>
                    <textarea id="ratingComment" placeholder="Share your experience..." rows="3" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;"></textarea>
                </div>
                
                <button class="btn btn-primary" onclick="submitRating('${busId}')">Submit Rating</button>
            </div>
        </div>
        
        <style>
            .star {
                cursor: pointer;
                color: #ddd;
                margin: 0 2px;
                transition: color 0.2s;
            }
            .star:hover, .star.active {
                color: #f59e0b;
            }
        </style>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modal);
}

function closeRatingModal() {
    const modal = document.getElementById('ratingModal');
    if (modal) modal.remove();
}

let selectedRating = 0;

function setRating(rating) {
    selectedRating = rating;
    document.querySelectorAll('.star').forEach((star, index) => {
        if (index < rating) {
            star.textContent = '⭐';
            star.classList.add('active');
        } else {
            star.textContent = '☆';
            star.classList.remove('active');
        }
    });
}

async function submitRating(busId) {
    if (selectedRating === 0) {
        alert('Please select a rating');
        return;
    }
    
    const busManager = new BusManager(app.apiBase);
    const comment = document.getElementById('ratingComment').value;
    
    const ratingData = {
        user_id: app.currentUser?.name || 'anonymous',
        bus_id: busId,
        rating: selectedRating,
        comment: comment
    };
    
    const success = await busManager.addRating(ratingData);
    if (success) {
        alert('✅ Rating submitted successfully!');
        closeRatingModal();
        closeBusDetailsModal();
    } else {
        alert('❌ Failed to submit rating');
    }
}

async function deleteBus(busId) {
    if (!confirm(`Are you sure you want to delete bus ${busId}?`)) {
        return;
    }
    
    const busManager = new BusManager(app.apiBase);
    const success = await busManager.deleteBus(busId);
    
    if (success) {
        alert('✅ Bus deleted successfully!');
        closeBusDetailsModal();
        app.loadDashboardData();
    } else {
        alert('❌ Failed to delete bus');
    }
}

// Enhanced bus list display with ratings
function displayBusesWithRatings(buses) {
    const busList = document.querySelector('#management .card:last-child');
    if (busList && buses) {
        const busListHTML = `
            <h3>🚌 Fleet Overview</h3>
            <div style="margin-top: 15px;">
                ${buses.map(bus => `
                    <div class="bus-item" style="cursor: pointer;" onclick="showBusDetails('${bus.bus_id}')">
                        <div>
                            <strong>${bus.bus_id}</strong><br>
                            <small>${bus.route}</small><br>
                            <span style="color: #f59e0b;">⭐ ${bus.avg_rating || 0}/5</span>
                        </div>
                        <div>
                            <span class="status-badge ${bus.status === 'active' ? 'status-active' : 'status-inactive'}">
                                ${bus.status}
                            </span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="margin-top: 15px;">
                <button class="btn btn-primary" onclick="showAddBusModal()">➕ Add New Bus</button>
            </div>
        `;
        busList.innerHTML = busListHTML;
    }
}
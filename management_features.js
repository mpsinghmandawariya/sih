// Management Features: Driver Assignment & Announcements

class ManagementSystem {
    constructor(apiBase) {
        this.apiBase = apiBase;
        this.drivers = [
            { id: 'driver1', name: 'John Smith', status: 'available', experience: '5 years' },
            { id: 'driver2', name: 'Mike Johnson', status: 'assigned', experience: '3 years' },
            { id: 'driver3', name: 'Sarah Wilson', status: 'available', experience: '7 years' },
            { id: 'driver4', name: 'David Brown', status: 'off-duty', experience: '2 years' }
        ];
        this.announcements = [];
    }

    // Driver Assignment Modal
    showDriverAssignment() {
        const modal = `
            <div id="driverAssignModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 600px;">
                    <span class="close" onclick="closeDriverAssignment()">&times;</span>
                    <h3>👨‍💼 Assign Driver to Bus</h3>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0;">
                        <div>
                            <div class="form-group">
                                <label>Select Bus</label>
                                <select id="assignBusSelect">
                                    <option value="">Choose a bus...</option>
                                    <option value="BUS-001">BUS-001 (Active)</option>
                                    <option value="BUS-002">BUS-002 (Active)</option>
                                    <option value="BUS-003">BUS-003 (Inactive)</option>
                                    <option value="BUS-004">BUS-004 (Inactive)</option>
                                    <option value="BUS-005">BUS-005 (Maintenance)</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label>Select Driver</label>
                                <select id="assignDriverSelect">
                                    <option value="">Choose a driver...</option>
                                    ${this.drivers.map(driver => `
                                        <option value="${driver.id}" ${driver.status !== 'available' ? 'disabled' : ''}>
                                            ${driver.name} - ${driver.status} (${driver.experience})
                                        </option>
                                    `).join('')}
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label>Shift Duration</label>
                                <select id="shiftDuration">
                                    <option value="4">4 Hours</option>
                                    <option value="8" selected>8 Hours</option>
                                    <option value="12">12 Hours</option>
                                </select>
                            </div>
                        </div>
                        
                        <div>
                            <h4 style="margin-bottom: 15px;">Driver Status Overview</h4>
                            <div style="max-height: 200px; overflow-y: auto;">
                                ${this.drivers.map(driver => `
                                    <div style="padding: 8px; margin: 5px 0; border-radius: 6px; 
                                                background: ${this.getDriverStatusColor(driver.status)};">
                                        <strong>${driver.name}</strong><br>
                                        <small>Status: ${driver.status} | Experience: ${driver.experience}</small>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <button class="btn btn-primary" onclick="assignDriver()">Assign Driver</button>
                        <button class="btn btn-warning" onclick="showDriverSchedule()">View Schedule</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    getDriverStatusColor(status) {
        switch(status) {
            case 'available': return '#dcfce7';
            case 'assigned': return '#fef3c7';
            case 'off-duty': return '#fef2f2';
            default: return '#f1f5f9';
        }
    }

    // Announcement System Modal
    showAnnouncementSystem() {
        const modal = `
            <div id="announcementModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 700px;">
                    <span class="close" onclick="closeAnnouncementSystem()">&times;</span>
                    <h3>📢 Send System Announcement</h3>
                    
                    <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin: 20px 0;">
                        <div>
                            <div class="form-group">
                                <label>Announcement Type</label>
                                <select id="announcementType" onchange="updateAnnouncementTemplate()">
                                    <option value="general">General Information</option>
                                    <option value="delay">Service Delay</option>
                                    <option value="route_change">Route Change</option>
                                    <option value="emergency">Emergency Alert</option>
                                    <option value="maintenance">Maintenance Notice</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label>Target Audience</label>
                                <select id="announcementTarget">
                                    <option value="all">All Users</option>
                                    <option value="drivers">Drivers Only</option>
                                    <option value="travelers">Travelers Only</option>
                                    <option value="route_specific">Specific Route</option>
                                </select>
                            </div>
                            
                            <div class="form-group" id="routeSelectGroup" style="display: none;">
                                <label>Select Route</label>
                                <select id="targetRoute">
                                    <option value="route1">City Center - Airport</option>
                                    <option value="route2">Railway - Hospital</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label>Message</label>
                                <textarea id="announcementMessage" rows="4" style="width: 100%; padding: 10px; border: 1px solid #d1d5db; border-radius: 6px;" placeholder="Enter your announcement message..."></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label>Priority Level</label>
                                <select id="announcementPriority">
                                    <option value="low">Low - Information</option>
                                    <option value="medium" selected>Medium - Important</option>
                                    <option value="high">High - Urgent</option>
                                    <option value="critical">Critical - Emergency</option>
                                </select>
                            </div>
                        </div>
                        
                        <div>
                            <h4 style="margin-bottom: 15px;">Recent Announcements</h4>
                            <div id="recentAnnouncements" style="max-height: 250px; overflow-y: auto; font-size: 12px;">
                                ${this.getRecentAnnouncements()}
                            </div>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <button class="btn btn-primary" onclick="sendAnnouncement()">📢 Send Announcement</button>
                        <button class="btn btn-warning" onclick="scheduleAnnouncement()">⏰ Schedule Later</button>
                        <button class="btn" onclick="previewAnnouncement()" style="background: #6b7280; color: white;">👁️ Preview</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    getRecentAnnouncements() {
        if (this.announcements.length === 0) {
            return '<p style="color: #666; text-align: center; padding: 20px;">No recent announcements</p>';
        }
        
        return this.announcements.slice(-5).map(ann => `
            <div style="padding: 8px; margin: 5px 0; border-left: 3px solid ${this.getPriorityColor(ann.priority)}; background: #f8fafc;">
                <div style="font-weight: 500;">${ann.type}</div>
                <div style="color: #666; margin: 2px 0;">${ann.message.substring(0, 50)}...</div>
                <div style="color: #999; font-size: 10px;">${ann.timestamp}</div>
            </div>
        `).join('');
    }

    getPriorityColor(priority) {
        switch(priority) {
            case 'low': return '#10b981';
            case 'medium': return '#f59e0b';
            case 'high': return '#ef4444';
            case 'critical': return '#dc2626';
            default: return '#6b7280';
        }
    }

    // Driver Schedule Modal
    showDriverSchedule() {
        const modal = `
            <div id="scheduleModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 800px;">
                    <span class="close" onclick="closeDriverSchedule()">&times;</span>
                    <h3>📅 Driver Schedule Management</h3>
                    
                    <div style="margin: 20px 0;">
                        <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                            <button class="btn btn-primary" onclick="showTodaySchedule()">Today</button>
                            <button class="btn" onclick="showWeekSchedule()">This Week</button>
                            <button class="btn" onclick="addNewShift()">+ Add Shift</button>
                        </div>
                        
                        <div id="scheduleContent">
                            ${this.getTodaySchedule()}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    getTodaySchedule() {
        const shifts = [
            { driver: 'John Smith', bus: 'BUS-001', time: '06:00 - 14:00', status: 'active' },
            { driver: 'Mike Johnson', bus: 'BUS-002', time: '14:00 - 22:00', status: 'scheduled' },
            { driver: 'Sarah Wilson', bus: 'BUS-003', time: '22:00 - 06:00', status: 'scheduled' }
        ];
        
        return `
            <div style="background: white; border-radius: 8px;">
                <h4 style="padding: 15px; border-bottom: 1px solid #e5e7eb;">Today's Schedule</h4>
                ${shifts.map(shift => `
                    <div style="padding: 15px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>${shift.driver}</strong><br>
                            <small>Bus: ${shift.bus} | Time: ${shift.time}</small>
                        </div>
                        <span class="status-badge ${shift.status === 'active' ? 'status-active' : 'status-inactive'}">
                            ${shift.status}
                        </span>
                    </div>
                `).join('')}
            </div>
        `;
    }
}

// Global functions
let managementSystem = new ManagementSystem(app?.apiBase || 'http://localhost:8080/api');

function showDriverAssignment() {
    managementSystem.showDriverAssignment();
}

function closeDriverAssignment() {
    const modal = document.getElementById('driverAssignModal');
    if (modal) modal.remove();
}

function showAnnouncementSystem() {
    managementSystem.showAnnouncementSystem();
}

function closeAnnouncementSystem() {
    const modal = document.getElementById('announcementModal');
    if (modal) modal.remove();
}

function showDriverSchedule() {
    managementSystem.showDriverSchedule();
}

function closeDriverSchedule() {
    const modal = document.getElementById('scheduleModal');
    if (modal) modal.remove();
}

function assignDriver() {
    const busId = document.getElementById('assignBusSelect').value;
    const driverId = document.getElementById('assignDriverSelect').value;
    const duration = document.getElementById('shiftDuration').value;
    
    if (!busId || !driverId) {
        alert('Please select both bus and driver');
        return;
    }
    
    // Update driver status
    const driver = managementSystem.drivers.find(d => d.id === driverId);
    if (driver) {
        driver.status = 'assigned';
    }
    
    alert(`✅ Driver assigned successfully!\n${driver.name} → ${busId}\nShift Duration: ${duration} hours`);
    closeDriverAssignment();
}

function updateAnnouncementTemplate() {
    const type = document.getElementById('announcementType').value;
    const messageField = document.getElementById('announcementMessage');
    const targetField = document.getElementById('announcementTarget');
    const routeGroup = document.getElementById('routeSelectGroup');
    
    const templates = {
        general: 'General service information for all passengers.',
        delay: 'Due to unexpected circumstances, there will be delays on selected routes. We apologize for the inconvenience.',
        route_change: 'Route modification notice: Please check updated schedules and stops.',
        emergency: 'EMERGENCY ALERT: Please follow safety instructions and contact authorities if needed.',
        maintenance: 'Scheduled maintenance will affect service. Alternative arrangements are in place.'
    };
    
    messageField.value = templates[type] || '';
    
    // Show route selection for route-specific announcements
    if (targetField.value === 'route_specific') {
        routeGroup.style.display = 'block';
    } else {
        routeGroup.style.display = 'none';
    }
}

function sendAnnouncement() {
    const type = document.getElementById('announcementType').value;
    const target = document.getElementById('announcementTarget').value;
    const message = document.getElementById('announcementMessage').value;
    const priority = document.getElementById('announcementPriority').value;
    
    if (!message.trim()) {
        alert('Please enter an announcement message');
        return;
    }
    
    // Add to announcements list
    const announcement = {
        type: type,
        target: target,
        message: message,
        priority: priority,
        timestamp: new Date().toLocaleString()
    };
    
    managementSystem.announcements.push(announcement);
    
    // Broadcast to notification system
    if (window.notificationSystem) {
        broadcastAnnouncement(announcement);
    }
    
    // Show success notification
    showAnnouncementNotification(announcement);
    closeAnnouncementSystem();
}

function showAnnouncementNotification(announcement) {
    const notification = `
        <div id="announcementNotification" style="position: fixed; top: 20px; right: 20px; z-index: 1001;
                                                 background: ${managementSystem.getPriorityColor(announcement.priority)}; 
                                                 color: white; padding: 15px 20px; border-radius: 8px;
                                                 box-shadow: 0 4px 12px rgba(0,0,0,0.3); max-width: 350px;
                                                 animation: slideIn 0.3s ease-out;">
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 20px;">📢</span>
                <div>
                    <div style="font-weight: 600;">Announcement Sent!</div>
                    <div style="font-size: 14px; opacity: 0.9;">${announcement.message.substring(0, 50)}...</div>
                    <div style="font-size: 12px; opacity: 0.8;">Target: ${announcement.target}</div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', notification);
    
    setTimeout(() => {
        const notif = document.getElementById('announcementNotification');
        if (notif) notif.remove();
    }, 4000);
}

// Update target change handler
document.addEventListener('change', function(e) {
    if (e.target.id === 'announcementTarget') {
        const routeGroup = document.getElementById('routeSelectGroup');
        if (e.target.value === 'route_specific') {
            routeGroup.style.display = 'block';
        } else {
            routeGroup.style.display = 'none';
        }
    }
});
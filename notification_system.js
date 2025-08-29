// Real-time Notification System for All Users

class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.subscribers = {
            drivers: [],
            travelers: [],
            management: []
        };
        this.init();
    }

    init() {
        this.createNotificationContainer();
        this.startNotificationPolling();
    }

    createNotificationContainer() {
        const container = `
            <div id="notificationContainer" style="position: fixed; top: 20px; right: 20px; z-index: 1002; max-width: 350px;">
                <!-- Notifications will appear here -->
            </div>
            
            <div id="notificationBell" onclick="toggleNotificationPanel()" 
                 style="position: fixed; top: 20px; right: 380px; z-index: 1003;
                        background: #3b82f6; color: white; width: 50px; height: 50px;
                        border-radius: 50%; display: flex; align-items: center; justify-content: center;
                        cursor: pointer; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
                        transition: all 0.3s ease;">
                <span style="font-size: 20px;">🔔</span>
                <span id="notificationCount" style="position: absolute; top: -5px; right: -5px;
                                                   background: #ef4444; color: white; border-radius: 50%;
                                                   width: 20px; height: 20px; font-size: 12px;
                                                   display: none; align-items: center; justify-content: center;">0</span>
            </div>
            
            <div id="notificationPanel" style="position: fixed; top: 80px; right: 20px; z-index: 1003;
                                              width: 350px; max-height: 400px; background: white;
                                              border-radius: 12px; box-shadow: 0 8px 25px rgba(0,0,0,0.15);
                                              display: none; overflow: hidden;">
                <div style="padding: 15px; border-bottom: 1px solid #e5e7eb; background: #f8fafc;">
                    <h4 style="margin: 0;">🔔 Notifications</h4>
                </div>
                <div id="notificationList" style="max-height: 300px; overflow-y: auto;">
                    <div style="padding: 20px; text-align: center; color: #666;">
                        No new notifications
                    </div>
                </div>
                <div style="padding: 10px; border-top: 1px solid #e5e7eb; text-align: center;">
                    <button onclick="clearAllNotifications()" style="background: none; border: none; color: #6b7280; cursor: pointer; font-size: 12px;">
                        Clear All
                    </button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', container);
    }

    addNotification(notification) {
        const id = Date.now().toString();
        const notif = {
            id: id,
            ...notification,
            timestamp: new Date(),
            read: false
        };
        
        this.notifications.unshift(notif);
        this.showNotificationPopup(notif);
        this.updateNotificationBell();
        this.updateNotificationPanel();
        
        // Auto-remove after 5 seconds if not important
        if (notif.priority !== 'high' && notif.priority !== 'critical') {
            setTimeout(() => this.removeNotification(id), 5000);
        }
    }

    showNotificationPopup(notification) {
        const popup = `
            <div id="notif-${notification.id}" class="notification-popup" 
                 style="background: white; border-radius: 8px; padding: 15px; margin-bottom: 10px;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.15); border-left: 4px solid ${this.getPriorityColor(notification.priority)};
                        animation: slideInRight 0.3s ease-out; cursor: pointer;"
                 onclick="markAsRead('${notification.id}')">
                
                <div style="display: flex; align-items: start; gap: 10px;">
                    <span style="font-size: 18px;">${this.getNotificationIcon(notification.type)}</span>
                    <div style="flex: 1;">
                        <div style="font-weight: 600; color: #1e293b; margin-bottom: 5px;">
                            ${notification.title}
                        </div>
                        <div style="color: #64748b; font-size: 14px; line-height: 1.4;">
                            ${notification.message}
                        </div>
                        <div style="color: #94a3b8; font-size: 12px; margin-top: 5px;">
                            ${this.formatTime(notification.timestamp)}
                        </div>
                    </div>
                    <button onclick="removeNotification('${notification.id}'); event.stopPropagation();" 
                            style="background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 16px;">×</button>
                </div>
            </div>
            
            <style>
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            </style>
        `;
        
        document.getElementById('notificationContainer').insertAdjacentHTML('afterbegin', popup);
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

    getNotificationIcon(type) {
        switch(type) {
            case 'announcement': return '📢';
            case 'delay': return '⏰';
            case 'route_change': return '🔄';
            case 'emergency': return '🚨';
            case 'assignment': return '👨💼';
            case 'arrival': return '🚌';
            default: return 'ℹ️';
        }
    }

    formatTime(timestamp) {
        const now = new Date();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
        return timestamp.toLocaleDateString();
    }

    updateNotificationBell() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        const countEl = document.getElementById('notificationCount');
        
        if (unreadCount > 0) {
            countEl.textContent = unreadCount;
            countEl.style.display = 'flex';
        } else {
            countEl.style.display = 'none';
        }
    }

    updateNotificationPanel() {
        const listEl = document.getElementById('notificationList');
        
        if (this.notifications.length === 0) {
            listEl.innerHTML = '<div style="padding: 20px; text-align: center; color: #666;">No new notifications</div>';
            return;
        }
        
        listEl.innerHTML = this.notifications.slice(0, 10).map(notif => `
            <div style="padding: 12px 15px; border-bottom: 1px solid #f1f5f9; cursor: pointer;
                        background: ${notif.read ? 'white' : '#f8fafc'};"
                 onclick="markAsRead('${notif.id}')">
                <div style="display: flex; align-items: start; gap: 10px;">
                    <span>${this.getNotificationIcon(notif.type)}</span>
                    <div style="flex: 1;">
                        <div style="font-weight: ${notif.read ? '400' : '600'}; font-size: 14px; margin-bottom: 3px;">
                            ${notif.title}
                        </div>
                        <div style="color: #64748b; font-size: 12px;">
                            ${notif.message.substring(0, 60)}${notif.message.length > 60 ? '...' : ''}
                        </div>
                        <div style="color: #94a3b8; font-size: 11px; margin-top: 3px;">
                            ${this.formatTime(notif.timestamp)}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    startNotificationPolling() {
        // Simulate receiving notifications
        setInterval(() => {
            if (Math.random() < 0.1) { // 10% chance every 30 seconds
                this.simulateNotification();
            }
        }, 30000);
    }

    simulateNotification() {
        const notifications = [
            { type: 'arrival', title: 'Bus Arriving', message: 'BUS-001 arriving at City Center in 2 minutes', priority: 'medium' },
            { type: 'delay', title: 'Service Delay', message: 'Route 1 experiencing 5-minute delays due to traffic', priority: 'medium' },
            { type: 'announcement', title: 'System Update', message: 'New features have been added to improve your experience', priority: 'low' }
        ];
        
        const randomNotif = notifications[Math.floor(Math.random() * notifications.length)];
        this.addNotification(randomNotif);
    }

    removeNotification(id) {
        const popup = document.getElementById(`notif-${id}`);
        if (popup) {
            popup.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => popup.remove(), 300);
        }
        
        this.notifications = this.notifications.filter(n => n.id !== id);
        this.updateNotificationBell();
        this.updateNotificationPanel();
    }

    markAsRead(id) {
        const notification = this.notifications.find(n => n.id === id);
        if (notification) {
            notification.read = true;
            this.updateNotificationBell();
            this.updateNotificationPanel();
        }
    }

    clearAllNotifications() {
        this.notifications = [];
        document.getElementById('notificationContainer').innerHTML = '';
        this.updateNotificationBell();
        this.updateNotificationPanel();
    }
}

// Global functions
let notificationSystem = new NotificationSystem();

function toggleNotificationPanel() {
    const panel = document.getElementById('notificationPanel');
    const isVisible = panel.style.display === 'block';
    panel.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
        // Mark all as read when panel is opened
        notificationSystem.notifications.forEach(n => n.read = true);
        notificationSystem.updateNotificationBell();
        notificationSystem.updateNotificationPanel();
    }
}

function markAsRead(id) {
    notificationSystem.markAsRead(id);
}

function removeNotification(id) {
    notificationSystem.removeNotification(id);
}

function clearAllNotifications() {
    notificationSystem.clearAllNotifications();
}

// Integration with announcement system
function broadcastAnnouncement(announcement) {
    notificationSystem.addNotification({
        type: 'announcement',
        title: `${announcement.type.replace('_', ' ').toUpperCase()} Alert`,
        message: announcement.message,
        priority: announcement.priority
    });
}

// CSS for animations
const notificationStyles = `
    <style>
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        #notificationBell:hover {
            transform: scale(1.1);
            background: #2563eb !important;
        }
        
        .notification-popup:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.2) !important;
        }
    </style>
`;

document.head.insertAdjacentHTML('beforeend', notificationStyles);
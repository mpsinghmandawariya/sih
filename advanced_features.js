// Advanced Features: QR Ticketing, Fare Calculator, Multi-language, Analytics

class AdvancedFeatures {
    constructor() {
        this.currentLanguage = 'en';
        this.languages = {
            en: { name: 'English', flag: '🇺🇸' },
            hi: { name: 'हिंदी', flag: '🇮🇳' },
            pa: { name: 'ਪੰਜਾਬੀ', flag: '🇮🇳' }
        };
        this.fareRates = { base: 10, perKm: 2 };
        this.ecoScore = { co2Saved: 0, treesEquivalent: 0 };
    }

    // QR Code Ticketing System
    showQRTicketing() {
        const modal = `
            <div id="qrTicketModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 400px;">
                    <span class="close" onclick="closeQRTicketing()">&times;</span>
                    <h3>🎫 QR Code Ticket</h3>
                    
                    <div style="text-align: center; margin: 20px 0;">
                        <div id="qrCode" style="width: 200px; height: 200px; margin: 0 auto; 
                                                background: linear-gradient(45deg, #000 25%, transparent 25%), 
                                                linear-gradient(-45deg, #000 25%, transparent 25%), 
                                                linear-gradient(45deg, transparent 75%, #000 75%), 
                                                linear-gradient(-45deg, transparent 75%, #000 75%);
                                                background-size: 20px 20px; background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
                                                border: 2px solid #333; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                            <div style="background: white; padding: 10px; border-radius: 4px; font-weight: bold;">
                                SCAN ME
                            </div>
                        </div>
                        <p style="margin-top: 10px; font-size: 14px; color: #666;">
                            Ticket ID: TKT-${Date.now().toString().slice(-6)}
                        </p>
                    </div>
                    
                    <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 15px 0;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
                            <div><strong>Route:</strong> City Center - Airport</div>
                            <div><strong>Fare:</strong> ₹25</div>
                            <div><strong>Valid:</strong> 2 hours</div>
                            <div><strong>Bus:</strong> Any on route</div>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 10px;">
                        <button class="btn btn-primary" onclick="downloadTicket()">📱 Save to Phone</button>
                        <button class="btn btn-success" onclick="shareTicket()">📤 Share</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    // Fare Calculator
    showFareCalculator() {
        const modal = `
            <div id="fareCalculatorModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 500px;">
                    <span class="close" onclick="closeFareCalculator()">&times;</span>
                    <h3>💰 Fare Calculator</h3>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0;">
                        <div>
                            <div class="form-group">
                                <label>From Stop</label>
                                <select id="fromStop">
                                    <option value="stop1">City Center</option>
                                    <option value="stop2">Railway Station</option>
                                    <option value="stop3">Hospital</option>
                                    <option value="stop4">Airport</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label>To Stop</label>
                                <select id="toStop">
                                    <option value="stop2">Railway Station</option>
                                    <option value="stop3">Hospital</option>
                                    <option value="stop4">Airport</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label>Passenger Type</label>
                                <select id="passengerType">
                                    <option value="adult">Adult</option>
                                    <option value="student">Student (50% off)</option>
                                    <option value="senior">Senior Citizen (30% off)</option>
                                </select>
                            </div>
                        </div>
                        
                        <div>
                            <div style="background: #f0fdf4; padding: 20px; border-radius: 12px; text-align: center;">
                                <h4 style="color: #166534; margin-bottom: 15px;">Fare Breakdown</h4>
                                <div style="font-size: 14px; margin-bottom: 10px;">
                                    <div>Base Fare: ₹${this.fareRates.base}</div>
                                    <div>Distance: <span id="calcDistance">5.2 km</span></div>
                                    <div>Distance Fare: ₹<span id="distanceFare">10</span></div>
                                </div>
                                <hr style="margin: 10px 0; border: none; border-top: 1px solid #d1fae5;">
                                <div style="font-size: 24px; font-weight: bold; color: #166534;">
                                    Total: ₹<span id="totalFare">20</span>
                                </div>
                            </div>
                            
                            <div style="margin-top: 15px; font-size: 12px; color: #666; text-align: center;">
                                🌱 Eco Impact: Save 2.3kg CO₂ vs private car
                            </div>
                        </div>
                    </div>
                    
                    <button class="btn btn-primary" onclick="bookTicket()" style="width: 100%;">
                        🎫 Book Ticket - ₹<span id="bookingFare">20</span>
                    </button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
        this.calculateFare();
    }

    calculateFare() {
        const distance = Math.random() * 10 + 2; // Mock distance
        const passengerType = document.getElementById('passengerType')?.value || 'adult';
        
        let baseFare = this.fareRates.base + (distance * this.fareRates.perKm);
        
        // Apply discounts
        if (passengerType === 'student') baseFare *= 0.5;
        if (passengerType === 'senior') baseFare *= 0.7;
        
        const finalFare = Math.round(baseFare);
        
        // Update UI
        if (document.getElementById('calcDistance')) {
            document.getElementById('calcDistance').textContent = distance.toFixed(1) + ' km';
            document.getElementById('distanceFare').textContent = Math.round(distance * this.fareRates.perKm);
            document.getElementById('totalFare').textContent = finalFare;
            document.getElementById('bookingFare').textContent = finalFare;
        }
    }

    // Language Selector
    showLanguageSelector() {
        const modal = `
            <div id="languageModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 400px;">
                    <span class="close" onclick="closeLanguageSelector()">&times;</span>
                    <h3>🌐 Select Language</h3>
                    
                    <div style="margin: 20px 0;">
                        ${Object.entries(this.languages).map(([code, lang]) => `
                            <div class="language-option" onclick="selectLanguage('${code}')" 
                                 style="padding: 15px; margin: 10px 0; border: 2px solid ${code === this.currentLanguage ? '#3b82f6' : '#e5e7eb'}; 
                                        border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 15px;
                                        background: ${code === this.currentLanguage ? '#eff6ff' : 'white'};">
                                <span style="font-size: 24px;">${lang.flag}</span>
                                <span style="font-weight: 500;">${lang.name}</span>
                                ${code === this.currentLanguage ? '<span style="margin-left: auto; color: #3b82f6;">✓</span>' : ''}
                            </div>
                        `).join('')}
                    </div>
                    
                    <button class="btn btn-primary" onclick="applyLanguage()" style="width: 100%;">
                        Apply Language
                    </button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    // Analytics Dashboard
    showAnalytics() {
        const modal = `
            <div id="analyticsModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 800px;">
                    <span class="close" onclick="closeAnalytics()">&times;</span>
                    <h3>📊 Analytics Dashboard</h3>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0;">
                        <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; text-align: center;">
                            <div style="font-size: 24px; font-weight: bold; color: #0369a1;">2,847</div>
                            <div style="font-size: 14px; color: #0369a1;">Total Passengers Today</div>
                        </div>
                        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; text-align: center;">
                            <div style="font-size: 24px; font-weight: bold; color: #166534;">₹28,470</div>
                            <div style="font-size: 14px; color: #166534;">Revenue Today</div>
                        </div>
                        <div style="background: #fef7cd; padding: 15px; border-radius: 8px; text-align: center;">
                            <div style="font-size: 24px; font-weight: bold; color: #a16207;">4.2 min</div>
                            <div style="font-size: 14px; color: #a16207;">Avg Delay</div>
                        </div>
                        <div style="background: #fdf2f8; padding: 15px; border-radius: 8px; text-align: center;">
                            <div style="font-size: 24px; font-weight: bold; color: #be185d;">73%</div>
                            <div style="font-size: 14px; color: #be185d;">Avg Occupancy</div>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0;">
                        <div>
                            <h4 style="margin-bottom: 15px;">🚌 Popular Routes</h4>
                            <div style="background: white; border-radius: 8px; padding: 15px;">
                                ${this.getPopularRoutes()}
                            </div>
                        </div>
                        <div>
                            <h4 style="margin-bottom: 15px;">🌱 Environmental Impact</h4>
                            <div style="background: white; border-radius: 8px; padding: 15px;">
                                <div style="margin-bottom: 10px;">
                                    <strong>CO₂ Saved Today:</strong> 1,247 kg
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <strong>Trees Equivalent:</strong> 56 trees
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <strong>Fuel Saved:</strong> 523 liters
                                </div>
                                <div style="color: #166534; font-weight: 500;">
                                    🏆 Great environmental impact!
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div style="margin-top: 20px;">
                        <h4 style="margin-bottom: 15px;">📈 Performance Trends</h4>
                        <div style="background: white; border-radius: 8px; padding: 20px; text-align: center;">
                            <div style="height: 100px; background: linear-gradient(45deg, #e5f3ff 0%, #b3d9ff 100%); 
                                        border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                📊 Performance Chart Placeholder
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    getPopularRoutes() {
        const routes = [
            { name: 'City Center - Airport', passengers: 847, percentage: 35 },
            { name: 'Railway - Hospital', passengers: 623, percentage: 26 },
            { name: 'University - Mall', passengers: 445, percentage: 18 }
        ];
        
        return routes.map(route => `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <div>
                    <div style="font-weight: 500;">${route.name}</div>
                    <div style="font-size: 12px; color: #666;">${route.passengers} passengers</div>
                </div>
                <div style="background: #3b82f6; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">
                    ${route.percentage}%
                </div>
            </div>
        `).join('');
    }

    // Accessibility Mode
    toggleAccessibilityMode() {
        const body = document.body;
        const isAccessible = body.classList.contains('accessibility-mode');
        
        if (isAccessible) {
            body.classList.remove('accessibility-mode');
            localStorage.setItem('accessibilityMode', 'false');
        } else {
            body.classList.add('accessibility-mode');
            localStorage.setItem('accessibilityMode', 'true');
            this.announceAccessibility('Accessibility mode enabled');
        }
    }

    announceAccessibility(text) {
        // Text-to-speech for accessibility
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            speechSynthesis.speak(utterance);
        }
    }
}

// Global functions
let advancedFeatures = new AdvancedFeatures();

function showQRTicketing() {
    advancedFeatures.showQRTicketing();
}

function closeQRTicketing() {
    const modal = document.getElementById('qrTicketModal');
    if (modal) modal.remove();
}

function showFareCalculator() {
    advancedFeatures.showFareCalculator();
}

function closeFareCalculator() {
    const modal = document.getElementById('fareCalculatorModal');
    if (modal) modal.remove();
}

function showLanguageSelector() {
    advancedFeatures.showLanguageSelector();
}

function closeLanguageSelector() {
    const modal = document.getElementById('languageModal');
    if (modal) modal.remove();
}

function showAnalytics() {
    advancedFeatures.showAnalytics();
}

function closeAnalytics() {
    const modal = document.getElementById('analyticsModal');
    if (modal) modal.remove();
}

function selectLanguage(code) {
    advancedFeatures.currentLanguage = code;
    
    // Update visual selection
    document.querySelectorAll('.language-option').forEach(option => {
        option.style.border = '2px solid #e5e7eb';
        option.style.background = 'white';
    });
    
    event.target.closest('.language-option').style.border = '2px solid #3b82f6';
    event.target.closest('.language-option').style.background = '#eff6ff';
}

function applyLanguage() {
    const langName = advancedFeatures.languages[advancedFeatures.currentLanguage].name;
    alert(`Language changed to ${langName}`);
    closeLanguageSelector();
}

function calculateFare() {
    advancedFeatures.calculateFare();
}

function bookTicket() {
    alert('🎫 Ticket booked successfully! QR code sent to your phone.');
    closeFareCalculator();
    showQRTicketing();
}

function downloadTicket() {
    alert('📱 Ticket saved to your device!');
}

function shareTicket() {
    if (navigator.share) {
        navigator.share({
            title: 'SmartTransit Ticket',
            text: 'My bus ticket for City Center - Airport route',
            url: window.location.href
        });
    } else {
        alert('📤 Ticket link copied to clipboard!');
    }
}

function toggleAccessibilityMode() {
    advancedFeatures.toggleAccessibilityMode();
}

// Event listeners for fare calculator
document.addEventListener('change', function(e) {
    if (e.target.id === 'fromStop' || e.target.id === 'toStop' || e.target.id === 'passengerType') {
        calculateFare();
    }
});

// Accessibility CSS
const accessibilityStyles = `
    <style>
        .accessibility-mode {
            font-size: 18px !important;
        }
        
        .accessibility-mode .btn {
            padding: 15px 25px !important;
            font-size: 16px !important;
        }
        
        .accessibility-mode .card {
            border: 3px solid #000 !important;
        }
        
        .accessibility-mode .modal-content {
            border: 3px solid #000 !important;
        }
    </style>
`;

document.head.insertAdjacentHTML('beforeend', accessibilityStyles);
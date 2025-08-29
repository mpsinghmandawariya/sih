// Gamification & Loyalty System

class GamificationSystem {
    constructor() {
        this.userProfile = {
            name: 'Jane Traveler',
            level: 3,
            points: 1250,
            badges: ['eco_warrior', 'frequent_rider'],
            streakDays: 7,
            totalTrips: 45,
            co2Saved: 23.5
        };
        
        this.badges = {
            eco_warrior: { name: 'Eco Warrior', icon: '🌱', desc: 'Saved 20kg+ CO₂' },
            frequent_rider: { name: 'Frequent Rider', icon: '🚌', desc: '30+ trips completed' },
            early_bird: { name: 'Early Bird', icon: '🌅', desc: 'Travel before 7 AM' },
            night_owl: { name: 'Night Owl', icon: '🦉', desc: 'Travel after 10 PM' },
            streak_master: { name: 'Streak Master', icon: '🔥', desc: '7 day streak' },
            route_explorer: { name: 'Route Explorer', icon: '🗺️', desc: 'Used 5+ different routes' }
        };
        
        this.challenges = [
            { id: 1, title: 'Take 5 trips this week', progress: 3, target: 5, reward: 100, type: 'weekly' },
            { id: 2, title: 'Try a new route', progress: 0, target: 1, reward: 50, type: 'exploration' },
            { id: 3, title: 'Travel during off-peak hours', progress: 2, target: 3, reward: 75, type: 'efficiency' }
        ];
    }

    showGamificationDashboard() {
        const modal = `
            <div id="gamificationModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 700px;">
                    <span class="close" onclick="closeGamification()">&times;</span>
                    <h3>🏆 Your Transit Profile</h3>
                    
                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 20px; margin: 20px 0;">
                        <!-- Profile Section -->
                        <div style="text-align: center;">
                            <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                                        border-radius: 50%; display: flex; align-items: center; justify-content: center; 
                                        margin: 0 auto 15px; font-size: 30px; color: white;">
                                👤
                            </div>
                            <h4>${this.userProfile.name}</h4>
                            <div style="background: #f59e0b; color: white; padding: 4px 12px; border-radius: 15px; 
                                        display: inline-block; margin: 10px 0; font-size: 12px; font-weight: 500;">
                                Level ${this.userProfile.level}
                            </div>
                            <div style="font-size: 24px; font-weight: bold; color: #3b82f6; margin: 10px 0;">
                                ${this.userProfile.points} Points
                            </div>
                            <div style="font-size: 12px; color: #666;">
                                ${this.getPointsToNextLevel()} points to Level ${this.userProfile.level + 1}
                            </div>
                        </div>
                        
                        <!-- Stats Section -->
                        <div>
                            <h4 style="margin-bottom: 15px;">📊 Your Stats</h4>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                <div style="background: #f0fdf4; padding: 12px; border-radius: 8px; text-align: center;">
                                    <div style="font-size: 20px; font-weight: bold; color: #166534;">${this.userProfile.totalTrips}</div>
                                    <div style="font-size: 12px; color: #166534;">Total Trips</div>
                                </div>
                                <div style="background: #f0f9ff; padding: 12px; border-radius: 8px; text-align: center;">
                                    <div style="font-size: 20px; font-weight: bold; color: #0369a1;">${this.userProfile.streakDays}</div>
                                    <div style="font-size: 12px; color: #0369a1;">Day Streak 🔥</div>
                                </div>
                                <div style="background: #fef7cd; padding: 12px; border-radius: 8px; text-align: center;">
                                    <div style="font-size: 20px; font-weight: bold; color: #a16207;">${this.userProfile.co2Saved}kg</div>
                                    <div style="font-size: 12px; color: #a16207;">CO₂ Saved 🌱</div>
                                </div>
                                <div style="background: #fdf2f8; padding: 12px; border-radius: 8px; text-align: center;">
                                    <div style="font-size: 20px; font-weight: bold; color: #be185d;">${this.userProfile.badges.length}</div>
                                    <div style="font-size: 12px; color: #be185d;">Badges Earned</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Badges Section -->
                    <div style="margin: 20px 0;">
                        <h4 style="margin-bottom: 15px;">🏅 Your Badges</h4>
                        <div style="display: flex; gap: 15px; flex-wrap: wrap;">
                            ${this.renderBadges()}
                        </div>
                    </div>
                    
                    <!-- Challenges Section -->
                    <div style="margin: 20px 0;">
                        <h4 style="margin-bottom: 15px;">🎯 Active Challenges</h4>
                        ${this.renderChallenges()}
                    </div>
                    
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <button class="btn btn-primary" onclick="showLeaderboard()">🏆 Leaderboard</button>
                        <button class="btn btn-success" onclick="claimRewards()">🎁 Claim Rewards</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    renderBadges() {
        return this.userProfile.badges.map(badgeId => {
            const badge = this.badges[badgeId];
            return `
                <div style="background: white; border: 2px solid #e5e7eb; border-radius: 12px; 
                            padding: 15px; text-align: center; min-width: 100px;">
                    <div style="font-size: 30px; margin-bottom: 8px;">${badge.icon}</div>
                    <div style="font-size: 12px; font-weight: 500; margin-bottom: 4px;">${badge.name}</div>
                    <div style="font-size: 10px; color: #666;">${badge.desc}</div>
                </div>
            `;
        }).join('');
    }

    renderChallenges() {
        return this.challenges.map(challenge => {
            const progressPercent = (challenge.progress / challenge.target) * 100;
            return `
                <div style="background: white; border: 1px solid #e5e7eb; border-radius: 8px; 
                            padding: 15px; margin-bottom: 10px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <div>
                            <div style="font-weight: 500;">${challenge.title}</div>
                            <div style="font-size: 12px; color: #666;">${challenge.progress}/${challenge.target} completed</div>
                        </div>
                        <div style="background: #f59e0b; color: white; padding: 4px 8px; border-radius: 12px; font-size: 12px;">
                            +${challenge.reward} pts
                        </div>
                    </div>
                    <div style="background: #f1f5f9; height: 8px; border-radius: 4px; overflow: hidden;">
                        <div style="background: #3b82f6; height: 100%; width: ${progressPercent}%; transition: width 0.3s ease;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    getPointsToNextLevel() {
        const pointsPerLevel = 500;
        const currentLevelPoints = this.userProfile.level * pointsPerLevel;
        const nextLevelPoints = (this.userProfile.level + 1) * pointsPerLevel;
        return nextLevelPoints - this.userProfile.points;
    }

    showLeaderboard() {
        const modal = `
            <div id="leaderboardModal" class="modal" style="display: block;">
                <div class="modal-content" style="max-width: 500px;">
                    <span class="close" onclick="closeLeaderboard()">&times;</span>
                    <h3>🏆 Weekly Leaderboard</h3>
                    
                    <div style="margin: 20px 0;">
                        ${this.getLeaderboardData().map((user, index) => `
                            <div style="display: flex; align-items: center; padding: 12px; margin: 8px 0; 
                                        background: ${index < 3 ? '#fef7cd' : '#f8fafc'}; border-radius: 8px;
                                        border-left: 4px solid ${this.getRankColor(index)};">
                                <div style="font-size: 20px; margin-right: 15px;">
                                    ${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                                </div>
                                <div style="flex: 1;">
                                    <div style="font-weight: 500;">${user.name}</div>
                                    <div style="font-size: 12px; color: #666;">${user.trips} trips • ${user.points} points</div>
                                </div>
                                <div style="text-align: right;">
                                    <div style="font-weight: bold; color: #3b82f6;">${user.points}</div>
                                    <div style="font-size: 10px; color: #666;">points</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div style="text-align: center; margin-top: 20px; padding: 15px; background: #f0fdf4; border-radius: 8px;">
                        <div style="font-size: 14px; color: #166534; margin-bottom: 5px;">🎉 Your Rank: #4</div>
                        <div style="font-size: 12px; color: #166534;">Keep riding to climb the leaderboard!</div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    }

    getLeaderboardData() {
        return [
            { name: 'Alex Kumar', trips: 52, points: 2650 },
            { name: 'Priya Singh', trips: 48, points: 2400 },
            { name: 'Raj Patel', trips: 41, points: 2050 },
            { name: 'Jane Traveler', trips: 45, points: 1250 },
            { name: 'Mike Johnson', trips: 38, points: 1900 }
        ].sort((a, b) => b.points - a.points);
    }

    getRankColor(index) {
        const colors = ['#f59e0b', '#94a3b8', '#cd7c2f', '#6b7280'];
        return colors[index] || '#6b7280';
    }

    claimRewards() {
        const availableRewards = this.challenges.filter(c => c.progress >= c.target);
        
        if (availableRewards.length === 0) {
            alert('🎁 No rewards available yet. Complete challenges to earn rewards!');
            return;
        }
        
        const totalPoints = availableRewards.reduce((sum, reward) => sum + reward.reward, 0);
        this.userProfile.points += totalPoints;
        
        // Mark challenges as completed
        availableRewards.forEach(reward => {
            const index = this.challenges.findIndex(c => c.id === reward.id);
            if (index !== -1) {
                this.challenges.splice(index, 1);
            }
        });
        
        alert(`🎉 Congratulations! You earned ${totalPoints} points!`);
        closeGamification();
    }
}

// Global functions
let gamificationSystem = new GamificationSystem();

function showGamificationDashboard() {
    gamificationSystem.showGamificationDashboard();
}

function closeGamification() {
    const modal = document.getElementById('gamificationModal');
    if (modal) modal.remove();
}

function showLeaderboard() {
    closeGamification();
    gamificationSystem.showLeaderboard();
}

function closeLeaderboard() {
    const modal = document.getElementById('leaderboardModal');
    if (modal) modal.remove();
}

function claimRewards() {
    gamificationSystem.claimRewards();
}

// Add gamification button to traveler panel
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const travelerPanel = document.querySelector('#traveler .card:last-child');
        if (travelerPanel) {
            const gamificationButton = `
                <div style="margin-top: 15px;">
                    <button class="btn btn-primary" onclick="showGamificationDashboard()" style="width: 100%;">
                        🏆 View Profile & Rewards
                    </button>
                </div>
            `;
            travelerPanel.insertAdjacentHTML('beforeend', gamificationButton);
        }
    }, 3000);
});
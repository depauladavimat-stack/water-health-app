// Water intake tracker
class WaterTracker {
    constructor() {
        this.dailyGoal = 8; // 8 glasses
        this.glassSize = 250; // ml per glass
        this.loadData();
    }

    // Load data from localStorage
    loadData() {
        const today = new Date().toDateString();
        const stored = localStorage.getItem('waterTrackerData');
        
        if (stored) {
            const data = JSON.parse(stored);
            if (data.date === today) {
                this.intakes = data.intakes;
            } else {
                this.resetDay();
            }
        } else {
            this.intakes = [];
        }
    }

    // Save data to localStorage
    saveData() {
        const today = new Date().toDateString();
        localStorage.setItem('waterTrackerData', JSON.stringify({
            date: today,
            intakes: this.intakes
        }));
    }

    // Add water intake
    addWater(glasses) {
        const now = new Date();
        const time = now.toLocaleTimeString('pt-BR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        this.intakes.push({
            glasses: glasses,
            time: time,
            timestamp: now.getTime()
        });
        
        this.saveData();
        this.updateUI();
        this.showNotification(glasses);
    }

    // Get total glasses today
    getTotalGlasses() {
        return this.intakes.reduce((sum, intake) => sum + intake.glasses, 0);
    }

    // Get progress percentage
    getProgress() {
        const total = this.getTotalGlasses();
        return Math.min((total / this.dailyGoal) * 100, 100);
    }

    // Reset the day
    reset() {
        this.intakes = [];
        this.saveData();
        this.updateUI();
        alert('Dia resetado! 🔄');
    }

    // Update UI
    updateUI() {
        const total = this.getTotalGlasses();
        const progress = this.getProgress();
        
        // Update stats
        document.getElementById('todayCount').textContent = total;
        document.getElementById('progressPercent').textContent = Math.round(progress);
        
        // Update progress bar
        document.getElementById('progressFill').style.width = progress + '%';
        
        // Update history
        this.updateHistory();
    }

    // Update history list
    updateHistory() {
        const historyList = document.getElementById('historyList');
        
        if (this.intakes.length === 0) {
            historyList.innerHTML = '<p class="empty-message">Nenhuma ingestão registrada ainda</p>';
            return;
        }

        const html = this.intakes.map((intake, index) => `
            <div class="history-item">
                <div>
                    <span class="history-time">${intake.time}</span>
                </div>
                <span class="history-amount">${intake.glasses} ${intake.glasses === 1 ? 'copo' : 'copos'}</span>
                <button onclick="tracker.removeIntake(${index})" style="
                    background: none;
                    border: none;
                    cursor: pointer;
                    font-size: 1.2em;
                    color: #ff6b6b;
                ">✕</button>
            </div>
        `).join('');
        
        historyList.innerHTML = html;
    }

    // Remove intake from history
    removeIntake(index) {
        this.intakes.splice(index, 1);
        this.saveData();
        this.updateUI();
    }

    // Show notification
    showNotification(glasses) {
        const total = this.getTotalGlasses();
        const percentage = Math.round((total / this.dailyGoal) * 100);
        
        let message = `${glasses} ${glasses === 1 ? 'copo' : 'copos'} adicionados! 💧`;
        
        if (total === this.dailyGoal) {
            message = 'Parabéns! 🎉 Você atingiu sua meta diária!';
        } else if (total > this.dailyGoal) {
            message = `Excelente! 🌟 Você bebeu ${total} copos (${percentage}% da meta)`;
        }
        
        // Create notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            animation: slideIn 0.3s ease;
            font-weight: bold;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize tracker
const tracker = new WaterTracker();

// Button functions
function addWater(glasses) {
    tracker.addWater(glasses);
}

function resetDay() {
    if (confirm('Tem certeza que quer resetar o dia? 🤔')) {
        tracker.reset();
    }
}

// Initialize UI on page load
window.addEventListener('DOMContentLoaded', () => {
    tracker.updateUI();
    
    // Set reminder every hour (optional)
    setInterval(() => {
        const hour = new Date().getHours();
        if (hour >= 7 && hour <= 22) {
            console.log('💡 Lembrete: Beba água!');
        }
    }, 3600000);
});

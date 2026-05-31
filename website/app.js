/* ========================================
   MALA JAP COUNTER - MAIN APPLICATION
   Production-Ready JavaScript
   ======================================== */

// Data Structure
const AppState = {
    today: { japCount: 0, malaCount: 0, date: new Date().toISOString().split('T')[0] },
    settings: { userName: 'भक्त', dailyGoal: 5, soundEnabled: true, vibrationEnabled: true, theme: 'auto' },
    history: [],
    streakCount: 0,
    lastActiveDate: null,
    profilePhoto: null
};

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    loadAppData();
    initializeApp();
    registerServiceWorker();
    setupEventListeners();
    updateUI();
    initTheme();
    checkAndCreateNewDayEntry();
});

// ========================================
// DATA PERSISTENCE
// ========================================

function saveAppData() {
    try {
        localStorage.setItem('malaJapAppState', JSON.stringify(AppState));
    } catch (error) {
        console.error('Error saving data:', error);
    }
}

function loadAppData() {
    try {
        const saved = localStorage.getItem('malaJapAppState');
        if (saved) {
            const loaded = JSON.parse(saved);
            AppState.today = loaded.today || AppState.today;
            AppState.settings = { ...AppState.settings, ...loaded.settings };
            AppState.history = loaded.history || [];
            AppState.streakCount = loaded.streakCount || 0;
            AppState.lastActiveDate = loaded.lastActiveDate;
            AppState.profilePhoto = loaded.profilePhoto;
        }
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

function checkAndCreateNewDayEntry() {
    const today = new Date().toISOString().split('T')[0];
    if (AppState.today.date !== today) {
        if (AppState.today.malaCount > 0 || AppState.today.japCount > 0) {
            AppState.history.unshift({
                date: AppState.today.date,
                malaCount: AppState.today.malaCount,
                japCount: AppState.today.japCount,
                totalJap: AppState.today.malaCount * 108 + AppState.today.japCount
            });
        }
        const lastDate = new Date(AppState.today.date);
        const currentDate = new Date(today);
        const diffTime = currentDate - lastDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1 && AppState.today.malaCount > 0) {
            AppState.streakCount++;
        } else if (diffDays > 1) {
            AppState.streakCount = 0;
        }
        AppState.today = { japCount: 0, malaCount: 0, date: today };
        AppState.lastActiveDate = today;
        saveAppData();
    }
}

// ========================================
// EVENT LISTENERS
// ========================================

function setupEventListeners() {
    document.getElementById('japButton').addEventListener('click', incrementJap);
    document.getElementById('undoButton').addEventListener('click', undoLastJap);
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', (e) => switchTab(e.currentTarget.dataset.tab));
    });
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('photoInput').addEventListener('change', handlePhotoUpload);
    document.getElementById('userName').addEventListener('blur', (e) => {
        AppState.settings.userName = e.target.value || 'भक्त';
        saveAppData();
    });
    document.getElementById('dailyGoal').addEventListener('change', (e) => {
        AppState.settings.dailyGoal = parseInt(e.target.value) || 5;
        saveAppData();
        updateGoalProgress();
    });
    document.getElementById('filterPeriod').addEventListener('change', renderHistory);
    document.getElementById('filterDate').addEventListener('change', renderHistory);
    document.getElementById('soundEnabled').addEventListener('change', (e) => {
        AppState.settings.soundEnabled = e.target.checked;
        saveAppData();
    });
    document.getElementById('vibrationEnabled').addEventListener('change', (e) => {
        AppState.settings.vibrationEnabled = e.target.checked;
        saveAppData();
    });
    document.getElementById('themeSelect').addEventListener('change', (e) => {
        AppState.settings.theme = e.target.value;
        saveAppData();
        initTheme();
    });
    document.getElementById('exportExcelBtn').addEventListener('click', exportToExcel);
    document.getElementById('exportCsvBtn').addEventListener('click', exportToCSV);
    document.getElementById('printReportBtn').addEventListener('click', printReport);
    document.getElementById('backupBtn').addEventListener('click', backupData);
    document.getElementById('restoreBtn').addEventListener('click', () => {
        document.getElementById('restoreFile').click();
    });
    document.getElementById('restoreFile').addEventListener('change', restoreData);
    document.getElementById('changePhotoBtn').addEventListener('click', () => {
        document.getElementById('photoInput').click();
    });
    document.getElementById('clearAllBtn').addEventListener('click', clearAllData);
}

// ========================================
// JAP COUNTER FUNCTIONALITY
// ========================================

function incrementJap() {
    if (AppState.settings.vibrationEnabled && navigator.vibrate) {
        navigator.vibrate(50);
    }
    AppState.today.japCount++;
    if (AppState.today.japCount === 108) {
        completeMala();
    }
    saveAppData();
    updateUI();
    playSound();
}

function completeMala() {
    AppState.today.malaCount++;
    AppState.today.japCount = 0;
    AppState.streakCount = Math.max(AppState.streakCount, 1);
    playBellSound();
    showCelebration();
    if (AppState.settings.vibrationEnabled && navigator.vibrate) {
        navigator.vibrate([100, 50, 100, 50, 100]);
    }
}

function undoLastJap() {
    if (AppState.today.japCount > 0) {
        AppState.today.japCount--;
        saveAppData();
        updateUI();
    }
}

// ========================================
// SOUNDS & HAPTICS
// ========================================

function playSound() {
    if (!AppState.settings.soundEnabled) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playBellSound() {
    if (!AppState.settings.soundEnabled) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const frequencies = [523.25, 659.25, 783.99];
    frequencies.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = freq;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        oscillator.start(audioContext.currentTime + index * 0.05);
        oscillator.stop(audioContext.currentTime + index * 0.05 + 0.5);
    });
}

// ========================================
// UI UPDATES
// ========================================

function updateUI() {
    updateCounter();
    updateProfile();
    updateDate();
    updateStats();
    updateGoalProgress();
    updateStreakDisplay();
    updateProgressRing();
    renderHistory();
    updateAchievements();
    updateWeeklySummary();
    updateMonthlySummary();
}

function updateCounter() {
    document.getElementById('japCount').textContent = AppState.today.japCount;
    document.getElementById('malaCount').textContent = AppState.today.malaCount;
    const totalJapToday = AppState.today.malaCount * 108 + AppState.today.japCount;
    document.getElementById('totalJapToday').textContent = totalJapToday;
    document.getElementById('japButtonCount').textContent = AppState.today.japCount;
    document.getElementById('undoButton').disabled = AppState.today.japCount === 0;
}

function updateProfile() {
    document.getElementById('userName').value = AppState.settings.userName;
    document.getElementById('settingsName').value = AppState.settings.userName;
    document.getElementById('dailyGoal').value = AppState.settings.dailyGoal;
    if (AppState.profilePhoto) {
        document.getElementById('profilePhoto').src = AppState.profilePhoto;
    }
    document.getElementById('soundEnabled').checked = AppState.settings.soundEnabled;
    document.getElementById('vibrationEnabled').checked = AppState.settings.vibrationEnabled;
    document.getElementById('themeSelect').value = AppState.settings.theme;
}

function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    const dateStr = today.toLocaleDateString('hi-IN', options);
    document.getElementById('dateDisplay').textContent = dateStr;
}

function updateStats() {
    const totalJapToday = AppState.today.malaCount * 108 + AppState.today.japCount;
    document.getElementById('statsTodayMala').textContent = AppState.today.malaCount;
    document.getElementById('statsTodayJap').textContent = AppState.today.japCount;
    let lifetimeMala = AppState.today.malaCount;
    let lifetimeJap = totalJapToday;
    AppState.history.forEach(day => {
        lifetimeMala += day.malaCount;
        lifetimeJap += day.totalJap;
    });
    document.getElementById('statsLifetimeMala').textContent = lifetimeMala;
    document.getElementById('statsLifetimeJap').textContent = lifetimeJap;
}

function updateProgressRing() {
    const progress = AppState.today.japCount / 108;
    const circle = document.getElementById('progressRing');
    const circumference = 2 * Math.PI * 90;
    const offset = circumference * (1 - progress);
    circle.style.strokeDashoffset = offset;
}

function updateGoalProgress() {
    const goal = AppState.settings.dailyGoal;
    const current = AppState.today.malaCount;
    const percentage = Math.min((current / goal) * 100, 100);
    document.getElementById('goalProgressBar').style.width = percentage + '%';
    document.getElementById('goalText').textContent = `${current} / ${goal}`;
}

function updateStreakDisplay() {
    document.getElementById('streakCount').textContent = AppState.streakCount;
}

function updateAchievements() {
    const lifetimeMala = calculateLifetimeMala();
    const achievements = [
        { name: 'पहली माला', icon: '🌱', threshold: 1, unlocked: lifetimeMala >= 1 },
        { name: '10 माला', icon: '🌿', threshold: 10, unlocked: lifetimeMala >= 10 },
        { name: '50 माला', icon: '🌳', threshold: 50, unlocked: lifetimeMala >= 50 },
        { name: '100 माला', icon: '🏔️', threshold: 100, unlocked: lifetimeMala >= 100 },
        { name: '500 माला', icon: '👑', threshold: 500, unlocked: lifetimeMala >= 500 },
    ];
    const grid = document.getElementById('achievementsGrid');
    grid.innerHTML = achievements.map(badge => `
        <div class="achievement-badge ${badge.unlocked ? 'unlocked' : 'locked'}">
            <div class="achievement-icon">${badge.icon}</div>
            <div class="achievement-name">${badge.name}</div>
            <div class="achievement-progress">${badge.threshold}</div>
        </div>
    `).join('');
}

function updateWeeklySummary() {
    const weekData = getWeeklyData();
    const container = document.getElementById('weeklyChart');
    const days = ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'];
    const maxMala = Math.max(...Object.values(weekData), 1);
    container.innerHTML = Object.entries(weekData).map(([day, mala], index) => {
        const percentage = (mala / maxMala) * 100;
        return `
            <div class="day-bar">
                <div class="bar-chart">
                    <div class="bar-fill" style="height: ${percentage}%"></div>
                </div>
                <div class="day-count">${mala}</div>
                <div class="day-label">${days[index]}</div>
            </div>
        `;
    }).join('');
}

function updateMonthlySummary() {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    let monthlyMala = AppState.today.malaCount;
    let monthlyJap = AppState.today.malaCount * 108 + AppState.today.japCount;
    AppState.history.forEach(day => {
        const entryDate = new Date(day.date);
        if (entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear) {
            monthlyMala += day.malaCount;
            monthlyJap += day.totalJap;
        }
    });
    const container = document.getElementById('monthlySummary');
    container.innerHTML = `
        <div class="month-stat">
            <span class="month-stat-label">📅 कुल दिन (सक्रिय)</span>
            <span class="month-stat-value">${countActiveDaysThisMonth()}</span>
        </div>
        <div class="month-stat">
            <span class="month-stat-label">📿 कुल माला</span>
            <span class="month-stat-value">${monthlyMala}</span>
        </div>
        <div class="month-stat">
            <span class="month-stat-label">✨ कुल जाप</span>
            <span class="month-stat-value">${monthlyJap}</span>
        </div>
        <div class="month-stat">
            <span class="month-stat-label">📊 औसत (प्रति दिन)</span>
            <span class="month-stat-value">${(monthlyMala / Math.max(countActiveDaysThisMonth(), 1)).toFixed(1)}</span>
        </div>
    `;
}

function renderHistory() {
    const filterPeriod = document.getElementById('filterPeriod').value;
    const filterDate = document.getElementById('filterDate').value;
    let filtered = [...AppState.history];
    const todayEntry = {
        date: AppState.today.date,
        malaCount: AppState.today.malaCount,
        japCount: AppState.today.japCount,
        totalJap: AppState.today.malaCount * 108 + AppState.today.japCount
    };
    filtered.unshift(todayEntry);
    if (filterPeriod !== 'all') {
        const today = new Date();
        const startDate = new Date(today);
        if (filterPeriod === 'week') {
            startDate.setDate(today.getDate() - today.getDay());
        } else if (filterPeriod === 'month') {
            startDate.setDate(1);
        } else if (filterPeriod === 'year') {
            startDate.setMonth(0, 1);
        }
        filtered = filtered.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= startDate;
        });
    }
    if (filterDate) {
        filtered = filtered.filter(entry => entry.date === filterDate);
    }
    const tbody = document.getElementById('historyTableBody');
    tbody.innerHTML = filtered.map(entry => `
        <tr>
            <td>${formatDate(entry.date)}</td>
            <td>${entry.malaCount}</td>
            <td>${entry.japCount}</td>
            <td>${entry.totalJap}</td>
        </tr>
    `).join('');
    const cardsContainer = document.getElementById('historyCards');
    cardsContainer.innerHTML = filtered.map(entry => `
        <div class="history-card">
            <div class="history-card-header">
                <div class="history-card-date">${formatDate(entry.date)}</div>
            </div>
            <div class="history-card-row">
                <span class="history-card-label">📿 माला:</span>
                <span class="history-card-value">${entry.malaCount}</span>
            </div>
            <div class="history-card-row">
                <span class="history-card-label">✨ जाप:</span>
                <span class="history-card-value">${entry.japCount}</span>
            </div>
            <div class="history-card-row">
                <span class="history-card-label">💯 कुल:</span>
                <span class="history-card-value">${entry.totalJap}</span>
            </div>
        </div>
    `).join('');
}

// ========================================
// TAB NAVIGATION
// ========================================

function switchTab(tabName) {
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
}

// ========================================
// THEME MANAGEMENT
// ========================================

function initTheme() {
    const theme = AppState.settings.theme;
    if (theme === 'auto') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
        document.documentElement.setAttribute('data-theme', theme);
    }
    updateThemeIcon();
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    AppState.settings.theme = newTheme;
    document.documentElement.setAttribute('data-theme', newTheme);
    saveAppData();
    updateThemeIcon();
}

function updateThemeIcon() {
    const theme = document.documentElement.getAttribute('data-theme');
    const icon = document.querySelector('.theme-icon');
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ========================================
// PHOTO UPLOAD
// ========================================

function handlePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        AppState.profilePhoto = e.target.result;
        document.getElementById('profilePhoto').src = AppState.profilePhoto;
        saveAppData();
    };
    reader.readAsDataURL(file);
}

// ========================================
// CELEBRATION
// ========================================

function showCelebration() {
    const modal = document.getElementById('celebrationModal');
    document.getElementById('celebrationCount').textContent = `कुल: ${AppState.today.malaCount} माला`;
    modal.classList.add('active');
    setTimeout(() => {
        modal.classList.remove('active');
    }, 3000);
}

// ========================================
// EXPORT & BACKUP
// ========================================

function exportToExcel() {
    const data = prepareExportData();
    let csv = 'तारीख,माला,जाप,कुल\n';
    data.forEach(row => {
        csv += `${row.date},${row.malaCount},${row.japCount},${row.totalJap}\n`;
    });
    const bom = '\uFEFF';
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `माला_जाप_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

function exportToCSV() {
    exportToExcel();
}

function printReport() {
    const data = prepareExportData();
    let html = `
        <html>
        <head>
            <meta charset="UTF-8">
            <title>माला जाप रिपोर्ट</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { text-align: center; color: #D4AF37; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                th { background-color: #D4AF37; color: white; }
                tr:nth-child(even) { background-color: #f9f9f9; }
            </style>
        </head>
        <body>
            <h1>माला जाप ट्रैकर रिपोर्ट</h1>
            <p>तारीख: ${new Date().toLocaleDateString('hi-IN')}</p>
            <table>
                <thead>
                    <tr>
                        <th>तारीख</th>
                        <th>माला</th>
                        <th>जाप</th>
                        <th>कुल</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(row => `
                        <tr>
                            <td>${row.date}</td>
                            <td>${row.malaCount}</td>
                            <td>${row.japCount}</td>
                            <td>${row.totalJap}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </body>
        </html>
    `;
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
}

function prepareExportData() {
    let data = [...AppState.history];
    if (AppState.today.malaCount > 0 || AppState.today.japCount > 0) {
        data.unshift({
            date: AppState.today.date,
            malaCount: AppState.today.malaCount,
            japCount: AppState.today.japCount,
            totalJap: AppState.today.malaCount * 108 + AppState.today.japCount
        });
    }
    return data.reverse();
}

function backupData() {
    const backup = {
        timestamp: new Date().toISOString(),
        appState: AppState
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `माला_जाप_बैकअप_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

function restoreData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const backup = JSON.parse(e.target.result);
            Object.assign(AppState, backup.appState);
            saveAppData();
            updateUI();
            alert('डेटा सफलतापूर्वक पुनः स्थापित किया गया!');
        } catch (error) {
            alert('बैकअप फ़ाइल को पढ़ने में त्रुटि');
            console.error(error);
        }
    };
    reader.readAsText(file);
}

function clearAllData() {
    if (confirm('क्या आप सुनिश्चित हैं कि आप सभी डेटा हटाना चाहते हैं? यह क्रिया अपरिवर्तनीय है।')) {
        AppState.today = { japCount: 0, malaCount: 0, date: new Date().toISOString().split('T')[0] };
        AppState.history = [];
        AppState.streakCount = 0;
        AppState.settings = {
            userName: 'भक्त',
            dailyGoal: 5,
            soundEnabled: true,
            vibrationEnabled: true,
            theme: 'auto'
        };
        AppState.profilePhoto = null;
        localStorage.clear();
        location.reload();
    }
}

// ========================================
// HELPER FUNCTIONS
// ========================================

function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('hi-IN', options);
}

function calculateLifetimeMala() {
    let total = AppState.today.malaCount;
    AppState.history.forEach(day => {
        total += day.malaCount;
    });
    return total;
}

function getWeeklyData() {
    const data = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const todayDay = today.getDay();
    data[todayDay] = AppState.today.malaCount;
    AppState.history.forEach(entry => {
        const entryDate = new Date(entry.date + 'T00:00:00');
        if (entryDate >= weekStart) {
            const day = entryDate.getDay();
            data[day] += entry.malaCount;
        }
    });
    return data;
}

function countActiveDaysThisMonth() {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    let count = 0;
    if (AppState.today.malaCount > 0 || AppState.today.japCount > 0) {
        const todayDate = new Date(AppState.today.date);
        if (todayDate.getMonth() === currentMonth && todayDate.getFullYear() === currentYear) {
            count++;
        }
    }
    AppState.history.forEach(day => {
        const entryDate = new Date(day.date);
        if (entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear) {
            count++;
        }
    });
    return count;
}

function initializeApp() {
    document.getElementById('userName').value = AppState.settings.userName;
    document.getElementById('dailyGoal').value = AppState.settings.dailyGoal;
    document.getElementById('soundEnabled').checked = AppState.settings.soundEnabled;
    document.getElementById('vibrationEnabled').checked = AppState.settings.vibrationEnabled;
    document.getElementById('themeSelect').value = AppState.settings.theme;
}

// ========================================
// SERVICE WORKER REGISTRATION
// ========================================

function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(registration => {
                console.log('Service Worker registered:', registration);
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    }
}

// ========================================
// KEYBOARD SHORTCUTS
// ========================================

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        incrementJap();
    }
    if (e.ctrlKey && e.code === 'KeyZ') {
        e.preventDefault();
        undoLastJap();
    }
});

// ========================================
// MESSAGE GREETING
// ========================================

function updateSpiritualGreeting() {
    const hour = new Date().getHours();
    let greeting = '🙏 नमस्ते!';
    if (hour < 6) {
        greeting = '🌙 रात की शांति वापस जाएं';
    } else if (hour < 12) {
        greeting = '🌅 सुबह की शांति! आपका आध्यात्मिक यात्रा शुभारंभ हो';
    } else if (hour < 18) {
        greeting = '☀️ दोपहर की भक्ति! आपकी साधना जारी रहे';
    } else {
        greeting = '🌆 संध्या की पूजा! शांति और ज्ञान का आशीर्वाद हो';
    }
    document.getElementById('spiritualGreeting').textContent = greeting;
}

updateSpiritualGreeting();
setInterval(updateSpiritualGreeting, 60000);

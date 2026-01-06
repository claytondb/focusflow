/**
 * FocusFlow - Pomodoro Timer Application
 * Handles timer logic, stats tracking, and monetization events
 */

// Timer state
let timeLeft = 25 * 60; // 25 minutes in seconds
let timerId = null;
let isRunning = false;
let currentMode = 'focus';

// Timer durations (in seconds)
const DURATIONS = {
    focus: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
};

// Stats (persisted to localStorage)
const STATS_KEY = 'focusflow_stats';

function loadStats() {
    const stored = localStorage.getItem(STATS_KEY);
    if (stored) {
        const stats = JSON.parse(stored);
        // Reset if it's a new day
        const today = new Date().toDateString();
        if (stats.date !== today) {
            stats.date = today;
            stats.pomodorosToday = 0;
            stats.focusMinutesToday = 0;
            if (stats.lastActiveDate === new Date(Date.now() - 86400000).toDateString()) {
                stats.streak++;
            } else if (stats.date !== stats.lastActiveDate) {
                stats.streak = 1;
            }
            saveStats(stats);
        }
        return stats;
    }
    return {
        date: new Date().toDateString(),
        pomodorosToday: 0,
        focusMinutesToday: 0,
        totalPomodoros: 0,
        totalFocusMinutes: 0,
        streak: 1,
        lastActiveDate: new Date().toDateString()
    };
}

function saveStats(stats) {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    updateStatsDisplay(stats);
}

function updateStatsDisplay(stats) {
    document.getElementById('pomodoros-today').textContent = stats.pomodorosToday;
    document.getElementById('focus-time').textContent = stats.focusMinutesToday + 'm';
    document.getElementById('streak').textContent = stats.streak;
}

// Timer functions
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay() {
    document.getElementById('timer').textContent = formatTime(timeLeft);
}

function startTimer() {
    if (isRunning) return;

    isRunning = true;
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('pause-btn').style.display = 'inline-block';
    document.getElementById('timer').classList.add('running');

    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            completeTimer();
        }
    }, 1000);
}

function pauseTimer() {
    if (!isRunning) return;

    isRunning = false;
    clearInterval(timerId);
    document.getElementById('start-btn').style.display = 'inline-block';
    document.getElementById('pause-btn').style.display = 'none';
    document.getElementById('timer').classList.remove('running');
}

function resetTimer() {
    pauseTimer();
    timeLeft = DURATIONS[currentMode];
    updateDisplay();
}

function completeTimer() {
    pauseTimer();

    // Play notification sound
    playNotificationSound();

    // Show notification
    showNotification(`${currentMode === 'focus' ? 'Focus session' : 'Break'} complete!`);

    if (currentMode === 'focus') {
        // Track completed pomodoro
        trackPomodoro();

        // Update local stats
        const stats = loadStats();
        stats.pomodorosToday++;
        stats.totalPomodoros++;
        stats.focusMinutesToday += 25;
        stats.totalFocusMinutes += 25;
        stats.lastActiveDate = new Date().toDateString();
        saveStats(stats);

        // Auto-switch to short break
        setMode('short');
    } else {
        // After break, switch back to focus
        setMode('focus');
    }
}

function setMode(mode) {
    currentMode = mode;
    timeLeft = DURATIONS[mode];
    updateDisplay();

    // Update UI
    const labels = {
        focus: 'Focus Time',
        short: 'Short Break',
        long: 'Long Break'
    };
    document.getElementById('timer-label').textContent = labels[mode];

    // Update mode buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    // Reset timer if running
    if (isRunning) {
        pauseTimer();
    }
}

// Notification functions
function playNotificationSound() {
    // Create a simple beep using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        console.log('Audio notification not available');
    }
}

function showNotification(message) {
    // In-app notification
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);

    // Browser notification (if permitted)
    if (Notification.permission === 'granted') {
        new Notification('FocusFlow', { body: message });
    }
}

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Tracking functions for monetization
async function trackPomodoro() {
    try {
        await fetch('/track/pomodoro');
    } catch (e) {
        console.log('Tracking offline');
    }
}

async function trackAffiliate(linkId) {
    try {
        const response = await fetch(`/track/affiliate/${linkId}`);
        const data = await response.json();
        if (data.redirect) {
            window.open(data.redirect, '_blank');
        }
    } catch (e) {
        // Fallback direct links
        const fallbackLinks = {
            book1: 'https://www.amazon.com/dp/B00X47ZVXM',
            book2: 'https://www.amazon.com/dp/B01HSMRWNU',
            book3: 'https://www.amazon.com/dp/B004LRPQIO',
            timer: 'https://www.amazon.com/dp/B08P3SLWPF',
            headphones: 'https://www.amazon.com/dp/B0C8PSMPTH'
        };
        window.open(fallbackLinks[linkId] || 'https://www.amazon.com', '_blank');
    }
}

async function trackDonation() {
    try {
        const response = await fetch('/track/donation');
        const data = await response.json();
        if (data.redirect) {
            window.open(data.redirect, '_blank');
        }
    } catch (e) {
        window.open('https://ko-fi.com/focusflow', '_blank');
    }
}

async function trackAdClick() {
    try {
        await fetch('/track/ad-click');
    } catch (e) {
        console.log('Tracking offline');
    }
}

// Premium modal
function showPremiumModal() {
    document.getElementById('premium-modal').style.display = 'flex';
}

function closePremiumModal() {
    document.getElementById('premium-modal').style.display = 'none';
}

// Close modal on outside click
window.addEventListener('click', (e) => {
    const modal = document.getElementById('premium-modal');
    if (e.target === modal) {
        closePremiumModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        if (isRunning) {
            pauseTimer();
        } else {
            startTimer();
        }
    }
    if (e.code === 'KeyR' && e.target === document.body) {
        resetTimer();
    }
    if (e.code === 'Escape') {
        closePremiumModal();
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDisplay();
    updateStatsDisplay(loadStats());
    requestNotificationPermission();

    console.log('FocusFlow initialized');
    console.log('Press SPACE to start/pause, R to reset');
});

// Service worker for offline support (PWA-ready)
if ('serviceWorker' in navigator) {
    // Service worker registration would go here for full PWA support
    console.log('PWA support available');
}

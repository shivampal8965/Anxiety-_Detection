// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize dashboard
    updateDashboard();
    
    // Auto-update every 5 seconds for real-time feel
    setInterval(updateDashboard, 5000);

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            const isLight = document.body.classList.contains('light-theme');
            themeToggle.textContent = isLight ? '🌙' : '☀️';
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
        });
    }

    // Load saved theme
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-theme');
        if (themeToggle) themeToggle.textContent = '🌙';
    } else {
        if (themeToggle) themeToggle.textContent = '☀️';
    }
});

async function updateDashboard() {
    try {
        const latestPredictionStr = localStorage.getItem('latestPrediction');
        const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
        
        // Update total predictions
        const totalPredsElem = document.getElementById('total-predictions');
        if (totalPredsElem) totalPredsElem.textContent = predictions.length;

        // Update latest prediction card
        const latestCard = document.getElementById('latestResultCard');
        if (latestPredictionStr && latestCard) {
            const prediction = JSON.parse(latestPredictionStr);
            const anxiety = parseFloat(prediction.anxiety_level || 0);
            const type = prediction.type || 'Unknown';
            const confidence = (prediction.confidence || 0) * 100;
            const time = new Date(prediction.timestamp).toLocaleTimeString();

            // Update current anxiety stat
            const currentAnxietyElem = document.getElementById('current-anxiety');
            if (currentAnxietyElem) {
                currentAnxietyElem.textContent = anxiety.toFixed(1) + '%';
                currentAnxietyElem.style.color = anxiety > 60 ? '#f87171' : (anxiety > 30 ? '#fbbf24' : '#4ade80');
            }

            latestCard.innerHTML = `
                <div class="result-display">
                    <div class="result-header">
                        <span class="type-badge">${type.toUpperCase()}</span>
                        <span class="time-stamp">${time}</span>
                    </div>
                    <div class="anxiety-value" style="color: ${anxiety > 60 ? '#f87171' : (anxiety > 30 ? '#fbbf24' : '#4ade80')}">
                        ${anxiety.toFixed(1)}%
                    </div>
                    <div class="result-footer">
                        <span>Confidence: ${confidence.toFixed(1)}%</span>
                        <span>Status: ${anxiety > 60 ? '⚠️ High' : (anxiety > 30 ? '⚡ Elevated' : '✓ Normal')}</span>
                    </div>
                </div>
            `;
        }

        // Update average anxiety
        if (predictions.length > 0) {
            const avgAnxiety = predictions.reduce((acc, curr) => acc + parseFloat(curr.anxiety), 0) / predictions.length;
            const avgAnxietyElem = document.getElementById('avg-anxiety');
            if (avgAnxietyElem) avgAnxietyElem.textContent = avgAnxiety.toFixed(1) + '%';
        }

        // Update activity log
        const activityList = document.getElementById('activityList');
        if (activityList && predictions.length > 0) {
            const recentActivity = predictions.slice(-5).reverse();
            activityList.innerHTML = recentActivity.map(p => `
                <div class="activity-item">
                    <div class="activity-info">
                        <strong>${p.type} Detection</strong>
                        <small>${new Date(p.timestamp).toLocaleTimeString()}</small>
                    </div>
                    <div class="activity-value" style="color: ${p.anxiety > 60 ? '#f87171' : (p.anxiety > 30 ? '#fbbf24' : '#4ade80')}">
                        ${p.anxiety}%
                    </div>
                </div>
            `).join('');
        }

        // System status
        const statusIndicator = document.getElementById('status-indicator');
        if (statusIndicator) {
            statusIndicator.style.color = '#4ade80'; // Online
        }

    } catch (error) {
        console.error('Dashboard update error:', error);
    }
}

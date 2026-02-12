// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize dashboard
    updateDashboard();
    
    // Auto-update every 10 seconds
    setInterval(updateDashboard, 10000);
});

async function updateDashboard() {
    try {
        // Get latest prediction from localStorage (would be from API in production)
        const latestPrediction = localStorage.getItem('latestPrediction');
        
        // Update prediction display
        const latestElement = document.getElementById('latest');
        if (latestPrediction) {
            const prediction = JSON.parse(latestPrediction);
            latestElement.innerHTML = `
                <strong>Anxiety Level:</strong> ${prediction.anxiety_level || 'N/A'}<br>
                <strong>Confidence:</strong> ${(prediction.confidence * 100).toFixed(2)}%<br>
                <strong>Status:</strong> <span style="color: ${prediction.anxiety_level > 50 ? '#ef4444' : '#10b981'}">
                    ${prediction.anxiety_level > 50 ? '⚠️ High' : '✓ Normal'}
                </span>
            `;
        } else {
            latestElement.innerHTML = 'No predictions yet. Start by uploading EEG data or using face/voice detection.';
        }
        
        // Update last update time
        const lastUpdateElement = document.getElementById('last-update');
        if (latestPrediction) {
            const prediction = JSON.parse(latestPrediction);
            const updateTime = new Date(prediction.timestamp || Date.now());
            lastUpdateElement.textContent = updateTime.toLocaleTimeString();
        }
        
        // Update prediction count
        const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
        document.getElementById('prediction-count').textContent = predictions.length;
        
        // Calculate and display accuracy (placeholder)
        const accuracy = calculateAccuracy(predictions);
        document.getElementById('accuracy').textContent = accuracy + '%';
        
    } catch (error) {
        console.error('Dashboard update error:', error);
    }
}

function calculateAccuracy(predictions) {
    if (predictions.length === 0) return 0;
    
    // Placeholder calculation
    const correct = predictions.filter(p => p.correct === true).length;
    return Math.round((correct / predictions.length) * 100) || 0;
}

// Handle navigation
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('nav-link')) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        e.target.classList.add('active');
    }
});

// Smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

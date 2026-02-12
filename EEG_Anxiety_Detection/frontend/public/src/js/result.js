document.addEventListener('DOMContentLoaded', function() {
  // Apply saved theme
  if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-theme');
  }

  loadLatestResults();
  loadHistory();
  setupEventListeners();
});

function loadLatestResults() {
  const container = document.getElementById('latest-results');
  const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
  
  if (predictions.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="width: 100%; max-width: 1000px;">
        <div class="empty-icon">📭</div>
        <p>No predictions yet. Start by using face detection, voice detection, or uploading CSV data.</p>
      </div>
    `;
    return;
  }

  const latest = predictions[predictions.length - 1];
  const anxiety = parseFloat(latest.anxiety) || 0;
  const getStatus = (val) => {
    if (val > 70) return { text: 'HIGH ANXIETY', class: 'status-high' };
    if (val > 40) return { text: 'MODERATE ANXIETY', class: 'status-medium' };
    return { text: 'LOW ANXIETY', class: 'status-low' };
  };
  const status = getStatus(anxiety);
  const timestamp = new Date(latest.timestamp).toLocaleString();

  const resultsHTML = `
    <div class="results-container" style="width: 100%; max-width: 1000px; margin: 0 auto;">
      <div class="result-card">
        <div class="result-header">
          <div class="result-icon">😰</div>
          <div>
            <div class="result-title">Anxiety Level</div>
            <div class="result-subtitle">Overall score</div>
          </div>
        </div>
        <div class="result-value">${anxiety.toFixed(1)}%</div>
        <div class="anxiety-bar">
          <div class="anxiety-fill" style="width: ${anxiety}%;"></div>
        </div>
        <span class="status-badge ${status.class}">${status.text}</span>
      </div>

      <div class="result-card">
        <div class="result-header">
          <div class="result-icon">🔍</div>
          <div>
            <div class="result-title">Detection Type</div>
            <div class="result-subtitle">Data source</div>
          </div>
        </div>
        <div class="result-value" style="font-size: 1.2rem;">${latest.type}</div>
        <p style="color: var(--text-secondary); margin-top: 1rem;">
          ${latest.type === 'Face' ? '👤 Facial Expression Analysis' : 
            latest.type === 'Voice' ? '🎤 Voice Stress Analysis' : 
            '📊 EEG Data Analysis'}
        </p>
      </div>

      <div class="result-card">
        <div class="result-header">
          <div class="result-icon">⏰</div>
          <div>
            <div class="result-title">Timestamp</div>
            <div class="result-subtitle">When analyzed</div>
          </div>
        </div>
        <p style="color: var(--text-primary); font-weight: 600; margin-top: 1rem;">${timestamp}</p>
        <p style="color: var(--text-secondary); font-size: 0.85rem;">Confidence: ${(latest.confidence * 100 || 85).toFixed(1)}%</p>
      </div>
    </div>
  `;
  
  container.innerHTML = resultsHTML;
}

function loadHistory() {
  const list = document.getElementById('history-list');
  const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
  
  if (predictions.length === 0) {
    list.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">No history yet</p>';
    return;
  }

  const historyHTML = predictions.reverse().slice(0, 10).map((pred, idx) => {
    const date = new Date(pred.timestamp).toLocaleString();
    const anxiety = parseFloat(pred.anxiety) || 0;
    return `
      <div class="history-item">
        <div class="history-info">
          <div class="history-type">#${predictions.length - idx} ${pred.type} Detection</div>
          <div class="history-time">${date}</div>
        </div>
        <div class="history-score">${anxiety.toFixed(1)}%</div>
      </div>
    `;
  }).join('');
  
  list.innerHTML = historyHTML;
}

function setupEventListeners() {
  const clearBtn = document.getElementById('clear-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', function() {
      if (confirm('Are you sure you want to clear all prediction history?')) {
        localStorage.removeItem('predictions');
        loadHistory();
        loadLatestResults();
      }
    });
  }
}

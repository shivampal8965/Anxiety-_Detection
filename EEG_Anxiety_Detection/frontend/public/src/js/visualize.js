document.addEventListener('DOMContentLoaded', function() {
  // Apply saved theme
  if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-theme');
  }

  loadVisualization();
  loadStatistics();
  setupControls();
});

function loadVisualization() {
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');
  const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
  
  // Resize canvas
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width - 40; // Account for padding
  canvas.height = 300;
  
  if (predictions.length === 0) {
    ctx.fillStyle = '#999';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No data available. Start by running some analyses.', canvas.width / 2, canvas.height / 2);
    return;
  }

  const chartType = document.getElementById('chart-type')?.value || 'line';
  
  if (chartType === 'line') {
    drawLineChart(ctx, canvas, predictions);
  } else if (chartType === 'bar') {
    drawBarChart(ctx, canvas, predictions);
  } else if (chartType === 'area') {
    drawAreaChart(ctx, canvas, predictions);
  }
}

function drawLineChart(ctx, canvas, predictions) {
  const anxietyValues = predictions.map(p => parseFloat(p.anxiety) || 0);
  const width = canvas.width;
  const height = canvas.height;
  const padding = 40;
  const graphWidth = width - 2 * padding;
  const graphHeight = height - 2 * padding;
  
  // Clear canvas
  ctx.fillStyle = 'rgba(15, 15, 30, 0.5)';
  ctx.fillRect(0, 0, width, height);
  
  // Draw grid
  ctx.strokeStyle = 'rgba(102, 126, 234, 0.1)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const y = padding + (i * graphHeight / 5);
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
  }
  
  // Draw line chart
  ctx.strokeStyle = '#667eea';
  ctx.lineWidth = 3;
  ctx.beginPath();
  
  anxietyValues.forEach((val, i) => {
    const x = padding + (i / Math.max(1, anxietyValues.length - 1)) * graphWidth;
    const y = height - padding - (val / 100) * graphHeight;
    
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  
  // Draw points
  ctx.fillStyle = '#f093fb';
  anxietyValues.forEach((val, i) => {
    const x = padding + (i / Math.max(1, anxietyValues.length - 1)) * graphWidth;
    const y = height - padding - (val / 100) * graphHeight;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  
  // Draw axes
  ctx.strokeStyle = '#667eea';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, height - padding);
  ctx.lineTo(width - padding, height - padding);
  ctx.stroke();
  
  // Labels
  ctx.fillStyle = '#999';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 5; i++) {
    const val = (i * 20);
    const y = height - padding - (i * graphHeight / 5);
    ctx.fillText(val + '%', padding - 10, y + 4);
  }
}

function drawBarChart(ctx, canvas, predictions) {
  const types = { Face: 0, Voice: 0, Upload: 0 };
  predictions.forEach(p => {
    if (types.hasOwnProperty(p.type)) types[p.type]++;
  });
  
  const width = canvas.width;
  const height = canvas.height;
  const padding = 40;
  const barWidth = (width - 2 * padding) / 3 - 20;
  
  ctx.fillStyle = 'rgba(15, 15, 30, 0.5)';
  ctx.fillRect(0, 0, width, height);
  
  const colors = ['#667eea', '#764ba2', '#f093fb'];
  const typeNames = Object.keys(types);
  const values = Object.values(types);
  const maxVal = Math.max(...values, 1);
  
  typeNames.forEach((type, i) => {
    const x = padding + i * (barWidth + 20);
    const barHeight = (values[i] / maxVal) * (height - 2 * padding);
    const y = height - padding - barHeight;
    
    ctx.fillStyle = colors[i];
    ctx.fillRect(x, y, barWidth, barHeight);
    
    // Label
    ctx.fillStyle = '#fff';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(type, x + barWidth / 2, height - 20);
    ctx.fillText(values[i], x + barWidth / 2, y - 10);
  });
}

function drawAreaChart(ctx, canvas, predictions) {
  const anxietyValues = predictions.map(p => parseFloat(p.anxiety) || 0);
  const width = canvas.width;
  const height = canvas.height;
  const padding = 40;
  const graphWidth = width - 2 * padding;
  const graphHeight = height - 2 * padding;
  
  ctx.fillStyle = 'rgba(15, 15, 30, 0.5)';
  ctx.fillRect(0, 0, width, height);
  
  // Draw area
  ctx.fillStyle = 'rgba(102, 126, 234, 0.3)';
  ctx.beginPath();
  ctx.moveTo(padding, height - padding);
  
  anxietyValues.forEach((val, i) => {
    const x = padding + (i / Math.max(1, anxietyValues.length - 1)) * graphWidth;
    const y = height - padding - (val / 100) * graphHeight;
    ctx.lineTo(x, y);
  });
  
  ctx.lineTo(width - padding, height - padding);
  ctx.closePath();
  ctx.fill();
  
  // Draw line
  ctx.strokeStyle = '#667eea';
  ctx.lineWidth = 2;
  ctx.beginPath();
  anxietyValues.forEach((val, i) => {
    const x = padding + (i / Math.max(1, anxietyValues.length - 1)) * graphWidth;
    const y = height - padding - (val / 100) * graphHeight;
    
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function loadStatistics() {
  const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
  
  if (predictions.length === 0) {
    document.getElementById('total-analyses').textContent = '0';
    document.getElementById('avg-anxiety').textContent = '0%';
    document.getElementById('peak-anxiety').textContent = '0%';
    document.getElementById('min-anxiety').textContent = '0%';
    return;
  }
  
  const anxietyValues = predictions.map(p => parseFloat(p.anxiety) || 0);
  const avg = (anxietyValues.reduce((a, b) => a + b, 0) / anxietyValues.length).toFixed(1);
  const peak = Math.max(...anxietyValues).toFixed(1);
  const min = Math.min(...anxietyValues).toFixed(1);
  
  document.getElementById('total-analyses').textContent = predictions.length;
  document.getElementById('avg-anxiety').textContent = avg + '%';
  document.getElementById('peak-anxiety').textContent = peak + '%';
  document.getElementById('min-anxiety').textContent = min + '%';
}

function setupControls() {
  const chartType = document.getElementById('chart-type');
  if (chartType) {
    chartType.addEventListener('change', loadVisualization);
  }
  
  const refreshBtn = document.getElementById('refresh-btn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      loadVisualization();
      loadStatistics();
    });
  }
  
  const exportBtn = document.getElementById('export-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', exportData);
  }
}

function exportData() {
  const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
  if (predictions.length === 0) {
    alert('No data to export');
    return;
  }
  
  let csv = 'Type,Anxiety,Confidence,Timestamp\n';
  predictions.forEach(p => {
    csv += `${p.type},${p.anxiety},${p.confidence || 0.85},${p.timestamp}\n`;
  });
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'predictions_' + new Date().getTime() + '.csv';
  a.click();
  window.URL.revokeObjectURL(url);
}

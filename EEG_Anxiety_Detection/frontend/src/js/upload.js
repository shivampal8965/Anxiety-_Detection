document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('upload-form');
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file');
  const fileInfo = document.getElementById('file-info');
  
  if (!form) return;

  // Drag and drop functionality
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      fileInput.files = files;
      handleFileSelect();
    }
  });

  // File selection
  uploadArea.addEventListener('click', () => {
    fileInput.click();
  });

  const browseBtn = document.getElementById('browse-btn');
  if (browseBtn) {
    browseBtn.addEventListener('click', (e) => {
      e.preventDefault();
      fileInput.click();
    });
  }

  fileInput.addEventListener('change', handleFileSelect);

  function handleFileSelect() {
    const file = fileInput.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      alert('Only CSV files are allowed');
      fileInput.value = '';
      return;
    }

    // Show file info
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-size').textContent = formatFileSize(file.size);
    const fileInfoEl = document.getElementById('file-info');
    if (fileInfoEl) fileInfoEl.classList.add('show');

    // Show submit button
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) submitBtn.style.display = 'block';
  }

  function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  // Form submission
  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const file = fileInput.files[0];
    
    if (!file) {
      alert('Please select a file');
      return;
    }

    if (!file.name.endsWith('.csv')) {
      alert('Only CSV files are allowed');
      return;
    }

    try {
      // Show progress bar
      const progressContainer = document.getElementById('progress-container');
      const progressFill = document.getElementById('progress-fill');
      const progressText = document.getElementById('progress-text');
      progressContainer.classList.add('show');
      progressFill.style.width = '0%';
      if (progressText) progressText.textContent = '0%';

      const formData = new FormData();
      formData.append('file', file);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        const current = parseFloat(progressFill.style.width);
        if (current < 90) {
          const newWidth = current + Math.random() * 30;
          progressFill.style.width = newWidth + '%';
          if (progressText) progressText.textContent = Math.floor(newWidth) + '%';
        }
      }, 200);

      const API_URL = window.location.origin + '/api/predict/upload';
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      progressFill.style.width = '100%';
      if (progressText) progressText.textContent = '100%';

      const result = await response.json();

      if (response.ok && result.prediction !== undefined) {
        const prediction = parseFloat(result.prediction);
        const anxietyLevel = (prediction * 100).toFixed(1);

        // Save to localStorage
        localStorage.setItem('latestPrediction', JSON.stringify({
          anxiety_level: anxietyLevel,
          confidence: 0.95,
          type: 'csv_upload',
          timestamp: new Date().toISOString()
        }));

        const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
        predictions.push({
          type: 'Upload',
          anxiety: anxietyLevel,
          confidence: 0.95,
          timestamp: new Date().toISOString()
        });
        localStorage.setItem('predictions', JSON.stringify(predictions));

        // Show success message
        setTimeout(() => {
          alert(`✓ File processed successfully!\nAnxiety Level: ${anxietyLevel}%`);
          window.location.href = '/result.html';
        }, 500);
      } else {
        alert('Upload failed: ' + (result.error || 'Unknown error'));
        document.getElementById('progress-container').classList.remove('show');
      }
    } catch (err) {
      alert('Network error: ' + err.message);
      document.getElementById('progress-container').classList.remove('show');
    }
  });
});

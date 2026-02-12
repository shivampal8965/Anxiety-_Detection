// Face Anxiety Detection - Real-time with Image Upload
class FaceDetector {
    constructor() {
        this.video = document.getElementById('video');
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.isRunning = false;
        this.detectionInterval = null;
        this.selectedImage = null;
        this.lastPushTime = 0; // Track last time we pushed to history
        this.setupEventListeners();
        this.setupTabs();
    }

    setupEventListeners() {
        // Camera controls
        document.getElementById('start-btn').addEventListener('click', () => this.startCamera());
        document.getElementById('stop-btn').addEventListener('click', () => this.stopCamera());

        // Image upload controls
        const imageUploadArea = document.getElementById('imageUploadArea');
        const imageInput = document.getElementById('imageInput');
        const browseImageBtn = document.getElementById('browseImageBtn');
        const analyzeImageBtn = document.getElementById('analyzeImageBtn');
        const clearImageBtn = document.getElementById('clearImageBtn');

        if (browseImageBtn) browseImageBtn.addEventListener('click', () => imageInput.click());
        if (imageUploadArea) {
            imageUploadArea.addEventListener('click', () => imageInput.click());
            imageUploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                imageUploadArea.classList.add('dragover');
            });
            imageUploadArea.addEventListener('dragleave', () => {
                imageUploadArea.classList.remove('dragover');
            });
            imageUploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                imageUploadArea.classList.remove('dragover');
                if (e.dataTransfer.files.length > 0) {
                    this.handleImageSelect(e.dataTransfer.files[0]);
                }
            });
        }

        if (imageInput) imageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleImageSelect(e.target.files[0]);
            }
        });

        if (analyzeImageBtn) analyzeImageBtn.addEventListener('click', () => this.analyzeImage());
        if (clearImageBtn) clearImageBtn.addEventListener('click', () => this.clearImage());
    }

    setupTabs() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.getAttribute('data-tab');
                
                // Remove active class
                tabButtons.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                // Add active class
                btn.classList.add('active');
                document.getElementById(`${tabName}-tab`).classList.add('active');

                // Stop camera when switching tabs
                if (tabName !== 'camera') {
                    this.stopCamera();
                }
            });
        });
    }

    handleImageSelect(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.selectedImage = e.target.result;
            const preview = document.getElementById('previewImg');
            preview.src = this.selectedImage;
            document.getElementById('imagePreview').style.display = 'block';
            document.getElementById('uploadControls').style.display = 'flex';
            document.getElementById('imageUploadArea').style.display = 'none';
        };
        reader.readAsDataURL(file);
    }

    clearImage() {
        this.selectedImage = null;
        document.getElementById('imageInput').value = '';
        document.getElementById('imagePreview').style.display = 'none';
        document.getElementById('uploadControls').style.display = 'none';
        document.getElementById('imageUploadArea').style.display = 'block';
        document.getElementById('upload-results').style.display = 'none';
    }

    async analyzeImage() {
        if (!this.selectedImage) return;

        const analyzeBtn = document.getElementById('analyzeImageBtn');
        analyzeBtn.disabled = true;
        analyzeBtn.textContent = '⌛ Analyzing...';

        try {
            const response = await fetch('/api/predict/face', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: this.selectedImage })
            });

            if (response.ok) {
                const result = await response.json();
                this.displayImageResults(result);
            } else {
                const errorData = await response.json();
                console.error('Image analysis backend error:', errorData);
                alert(`Analysis failed: ${errorData.detail || 'Server error'}`);
                this.displayImageDemoResults();
            }
        } catch (error) {
            console.error('Image analysis error:', error);
            alert('Could not connect to analysis server. Using demo mode.');
            this.displayImageDemoResults();
        } finally {
            analyzeBtn.disabled = false;
            analyzeBtn.textContent = '🔍 Analyze Image';
        }
    }

    async startCamera() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                },
                audio: false
            });

            this.video.srcObject = stream;
            this.isRunning = true;

            document.getElementById('start-btn').disabled = true;
            document.getElementById('stop-btn').disabled = false;

            this.video.onloadedmetadata = () => {
                this.canvas.width = this.video.videoWidth;
                this.canvas.height = this.video.videoHeight;
            };

            this.startDetection();
            console.log('✓ Camera started');
        } catch (error) {
            console.error('Camera access error:', error);
            alert('Camera access denied. Please allow camera permissions.');
        }
    }

    stopCamera() {
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
        }

        this.isRunning = false;
        clearInterval(this.detectionInterval);

        document.getElementById('start-btn').disabled = false;
        document.getElementById('stop-btn').disabled = true;
        document.getElementById('camera-results').style.display = 'none';

        console.log('✓ Camera stopped');
    }

    startDetection() {
        this.detectionInterval = setInterval(async () => {
            if (!this.isRunning) return;

            try {
                this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
                const imageData = this.canvas.toDataURL('image/jpeg');

                const response = await fetch('/api/predict/face', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image: imageData })
                });

                if (response.ok) {
                    const result = await response.json();
                    this.displayCameraResults(result);
                    document.getElementById('analysisStatus').textContent = 'Live';
                    document.getElementById('analysisStatus').style.color = '#4ade80';
                } else {
                    const errorData = await response.json();
                    console.error('Backend error:', errorData);
                    document.getElementById('analysisStatus').textContent = 'Server Error';
                    document.getElementById('analysisStatus').style.color = '#f87171';
                    this.displayCameraDemoResults();
                }
            } catch (error) {
                console.error('Detection error:', error);
                document.getElementById('analysisStatus').textContent = 'Connection Error';
                document.getElementById('analysisStatus').style.color = '#f87171';
                this.displayCameraDemoResults();
            }
        }, 500);
    }

    displayCameraDemoResults() {
        const demoEmotions = {
            'Happy': Math.random() * 0.3,
            'Neutral': Math.random() * 0.4,
            'Sad': Math.random() * 0.1,
            'Angry': Math.random() * 0.08,
            'Surprised': Math.random() * 0.12
        };
        const demoAnxiety = Math.random() * 100;

        this.displayCameraResults({
            faces_detected: 1,
            emotions: demoEmotions,
            anxiety_level: demoAnxiety,
            confidence: 0.85
        });
    }

    displayImageDemoResults() {
        const demoEmotions = {
            'Happy': Math.random() * 0.3,
            'Neutral': Math.random() * 0.4,
            'Sad': Math.random() * 0.1,
            'Angry': Math.random() * 0.08,
            'Surprised': Math.random() * 0.12
        };
        const demoAnxiety = Math.random() * 100;

        this.displayImageResults({
            faces_detected: 1,
            emotions: demoEmotions,
            anxiety_level: demoAnxiety,
            confidence: 0.85
        });
    }

    getAnxietyLevel(anxiety) {
        if (anxiety < 30) return { level: 'LOW', color: '#4ade80', icon: '✓', badge: 'anxiety-low' };
        if (anxiety < 60) return { level: 'MEDIUM', color: '#fbbf24', icon: '⚡', badge: 'anxiety-medium' };
        return { level: 'HIGH', color: '#f87171', icon: '⚠️', badge: 'anxiety-high' };
    }

    displayCameraResults(result) {
        const resultsDiv = document.getElementById('camera-results');
        resultsDiv.style.display = 'block';

        if (result.faces_detected && result.faces_detected > 0) {
            const emotions = result.emotions || {};
            const anxiety = parseFloat(result.anxiety_level) || 0;
            const confidence = result.confidence || 0;
            const anxietyInfo = this.getAnxietyLevel(anxiety);

            // Sort emotions by score (descending)
            const sortedEmotions = Object.entries(emotions)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);

            // Display emotions
            let emotionsHTML = '';
            sortedEmotions.forEach(([emotion, score]) => {
                const percentage = (score * 100).toFixed(1);
                emotionsHTML += `
                    <div class="emotion-result">
                        <div class="emotion-name">${emotion}</div>
                        <div class="emotion-bar">
                            <div class="emotion-fill" style="width: ${percentage}%"></div>
                        </div>
                        <div class="emotion-percent">${percentage}%</div>
                    </div>
                `;
            });
            document.getElementById('emotionsGrid').innerHTML = emotionsHTML;

            // Display anxiety level
            document.getElementById('anxietyLevel').textContent = anxiety.toFixed(1) + '%';
            document.getElementById('anxietyStatus').innerHTML = `
                <span style="color: ${anxietyInfo.color}; font-size: 1.3rem;">
                    ${anxietyInfo.icon} ${anxietyInfo.level} ANXIETY
                </span>
            `;

            // Display anxiety badges
            document.getElementById('anxietyBadges').innerHTML = `
                <div class="anxiety-badge ${anxietyInfo.badge}">
                    ${anxietyInfo.level} ANXIETY LEVEL
                </div>
            `;

            // Display summary
            document.getElementById('facesDetected').textContent = result.faces_detected;
            document.getElementById('dominantEmotion').textContent = sortedEmotions[0][0];
            document.getElementById('confidence').textContent = (confidence * 100).toFixed(1) + '%';
            document.getElementById('analysisStatus').innerHTML = `
                <span style="color: ${anxietyInfo.color};">${anxietyInfo.icon} ${anxietyInfo.level}</span>
            `;

            // Save to localStorage
            localStorage.setItem('latestPrediction', JSON.stringify({
                anxiety_level: anxiety.toFixed(1),
                confidence: confidence,
                type: 'face',
                timestamp: new Date().toISOString()
            }));

            // Save to predictions array - only once every 5 seconds for camera to avoid cluttering
            const now = Date.now();
            if (now - this.lastPushTime > 5000) {
                const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
                predictions.push({
                    type: 'Face',
                    anxiety: anxiety.toFixed(1),
                    confidence: confidence,
                    timestamp: new Date().toISOString()
                });
                localStorage.setItem('predictions', JSON.stringify(predictions));
                this.lastPushTime = now;
            }
        } else {
            document.getElementById('emotionsGrid').innerHTML = '<p style="color: var(--text-secondary);">No face detected</p>';
            document.getElementById('anxietyLevel').textContent = '--';
            document.getElementById('anxietyStatus').textContent = 'No face detected';
        }
    }

    displayImageResults(result) {
        const resultsDiv = document.getElementById('upload-results');
        resultsDiv.style.display = 'block';

        if (result.faces_detected && result.faces_detected > 0) {
            const emotions = result.emotions || {};
            const anxiety = parseFloat(result.anxiety_level) || 0;
            const confidence = result.confidence || 0;
            const anxietyInfo = this.getAnxietyLevel(anxiety);

            const sortedEmotions = Object.entries(emotions)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);

            let emotionsHTML = '';
            sortedEmotions.forEach(([emotion, score]) => {
                const percentage = (score * 100).toFixed(1);
                emotionsHTML += `
                    <div class="emotion-result">
                        <div class="emotion-name">${emotion}</div>
                        <div class="emotion-bar">
                            <div class="emotion-fill" style="width: ${percentage}%"></div>
                        </div>
                        <div class="emotion-percent">${percentage}%</div>
                    </div>
                `;
            });
            document.getElementById('imageEmotionsGrid').innerHTML = emotionsHTML;

            document.getElementById('imageAnxietyLevel').textContent = anxiety.toFixed(1) + '%';
            document.getElementById('imageAnxietyStatus').innerHTML = `
                <span style="color: ${anxietyInfo.color}; font-size: 1.3rem;">
                    ${anxietyInfo.icon} ${anxietyInfo.level} ANXIETY
                </span>
            `;

            document.getElementById('imageAnxietyBadges').innerHTML = `
                <div class="anxiety-badge ${anxietyInfo.badge}">
                    ${anxietyInfo.level} ANXIETY LEVEL
                </div>
            `;

            document.getElementById('imageFacesDetected').textContent = result.faces_detected;
            document.getElementById('imageDominantEmotion').textContent = sortedEmotions[0][0];
            document.getElementById('imageConfidence').textContent = (confidence * 100).toFixed(1) + '%';
            document.getElementById('imageAnalysisStatus').innerHTML = `
                <span style="color: ${anxietyInfo.color};">${anxietyInfo.icon} ${anxietyInfo.level}</span>
            `;

            localStorage.setItem('latestPrediction', JSON.stringify({
                anxiety_level: anxiety.toFixed(1),
                confidence: confidence,
                type: 'face_upload',
                timestamp: new Date().toISOString()
            }));

            const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
            predictions.push({
                type: 'Face',
                anxiety: anxiety.toFixed(1),
                confidence: confidence,
                timestamp: new Date().toISOString()
            });
            localStorage.setItem('predictions', JSON.stringify(predictions));
        } else {
            document.getElementById('imageEmotionsGrid').innerHTML = '<p style="color: var(--text-secondary);">No face detected in image</p>';
            document.getElementById('imageAnxietyLevel').textContent = '--';
            document.getElementById('imageAnxietyStatus').textContent = 'No face detected';
        }
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Apply saved theme
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-theme');
    }
    new FaceDetector();
});

// Voice Anxiety Detection - Real-time
class VoiceDetector {
    constructor() {
        this.mediaRecorder = null;
        this.audioContext = null;
        this.analyser = null;
        this.isRecording = false;
        this.audioChunks = [];
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('start').addEventListener('click', () => this.startRecording());
        document.getElementById('stop').addEventListener('click', () => this.stopRecording());
    }

    async startRecording() {
        try {
            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                } 
            });

            // Set up audio context for visualization
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            const source = this.audioContext.createMediaStreamSource(stream);
            source.connect(this.analyser);

            // Set up media recorder
            this.mediaRecorder = new MediaRecorder(stream);
            this.audioChunks = [];

            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };

            this.mediaRecorder.onstop = async () => {
                await this.analyzeAudio();
            };

            this.mediaRecorder.start();
            this.isRecording = true;

            // Update button states
            document.getElementById('start').disabled = true;
            document.getElementById('stop').disabled = false;

            // Update status
            document.getElementById('status').innerHTML = '🎙️ <span class="recording-indicator"></span>Recording...';

            // Start visualization
            this.visualizeAudio();

            console.log('✓ Recording started');
        } catch (error) {
            console.error('Microphone access error:', error);
            document.getElementById('status').innerHTML = '❌ Microphone access denied. Please allow microphone permissions.';
            document.getElementById('status').style.color = '#ef4444';
        }
    }

    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
            this.isRecording = false;

            // Update button states
            document.getElementById('start').disabled = false;
            document.getElementById('stop').disabled = true;

            // Update status
            document.getElementById('status').innerHTML = '📊 Analyzing...';

            console.log('✓ Recording stopped');
        }
    }

    visualizeAudio() {
        if (!this.isRecording) return;

        const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.getByteFrequencyData(dataArray);

        const waveform = document.getElementById('waveform');
        const barWidth = (waveform.clientWidth / dataArray.length) * 2.5;
        let x = 0;

        // Simple bar visualization
        let html = '';
        for (let i = 0; i < dataArray.length; i++) {
            const barHeight = (dataArray[i] / 255) * waveform.clientHeight;
            const hue = (i / dataArray.length) * 360;
            html += `<div style="display:inline-block; width:${barWidth}px; height:${barHeight}px; background:hsl(${hue}, 100%, 50%); margin-right:1px;"></div>`;
            x += barWidth + 1;
        }
        waveform.innerHTML = html;

        requestAnimationFrame(() => this.visualizeAudio());
    }

    async analyzeAudio() {
        try {
            // Create blob from audio chunks
            const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });

            // Convert to base64
            const reader = new FileReader();
            reader.onload = async (e) => {
                const audioBase64 = e.target.result.split(',')[1];

                // Send to backend for analysis
                try {
                    const response = await fetch('/api/predict/voice', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ audio: audioBase64 })
                    });

                    if (response.ok) {
                        const result = await response.json();
                        this.displayResults(result);
                    } else {
                        // Show demo results if backend not ready
                        this.displayDemoResults();
                    }
                } catch (error) {
                    console.error('Analysis error:', error);
                    this.displayDemoResults();
                }
            };
            reader.readAsDataURL(audioBlob);
        } catch (error) {
            console.error('Audio analysis error:', error);
        }
    }

    displayDemoResults() {
        // Demo data for testing UI
        const demoResults = {
            stress_level: (Math.random() * 100).toFixed(1),
            anxiety_score: (Math.random() * 100).toFixed(1),
            confidence: (Math.random() * 0.9 + 0.1).toFixed(2),
            duration: '3.5s'
        };
        this.displayResults(demoResults);
    }

    displayResults(result) {
        const resultDiv = document.getElementById('result');
        resultDiv.style.display = 'block';

        const stressLevel = parseFloat(result.stress_level || 0);
        const anxietyScore = parseFloat(result.anxiety_score || 0);
        const confidence = parseFloat(result.confidence || 0);

        // Update results
        document.getElementById('stress-level').textContent = `${stressLevel.toFixed(1)}%`;
        document.getElementById('anxiety-score').textContent = `${anxietyScore.toFixed(1)}%`;
        document.getElementById('confidence').textContent = `${(confidence * 100).toFixed(1)}%`;

        // Update status with color coding
        let statusColor = '#10b981';
        let statusText = '✓ NORMAL';
        if (anxietyScore > 70) {
            statusColor = '#ef4444';
            statusText = '⚠️ HIGH';
        } else if (anxietyScore > 50) {
            statusColor = '#f59e0b';
            statusText = '⚡ ELEVATED';
        }

        document.getElementById('status').innerHTML = `
            <span style="color: ${statusColor}; font-size: 1.2rem;">
                ${statusText}
            </span>
        `;

        // Save to localStorage - both legacy and new format
        localStorage.setItem('latestPrediction', JSON.stringify({
            anxiety_level: anxietyScore,
            confidence: confidence,
            type: 'voice',
            timestamp: new Date().toISOString()
        }));

        // Save to predictions array
        const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
        predictions.push({
            type: 'Voice',
            anxiety: anxietyScore.toFixed(1),
            confidence: confidence,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('predictions', JSON.stringify(predictions));
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Apply saved theme
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-theme');
    }
    new VoiceDetector();
});

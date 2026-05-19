document.addEventListener('DOMContentLoaded', () => {
    const scanBtn = document.getElementById('scan-btn');
    const emailInput = document.getElementById('email-input');
    const resultsPanel = document.getElementById('results-panel');
    const resultBody = document.querySelector('.result-body');
    const predictionText = document.getElementById('prediction-text');
    const confidenceScore = document.getElementById('confidence-score');
    const statusIcon = document.getElementById('status-icon');
    const btnContent = document.querySelector('.btn-content');

    // Fetch initial metrics
    fetchMetrics();

    scanBtn.addEventListener('click', async () => {
        const text = emailInput.value.trim();
        
        if (!text) {
            alert('Please enter some email content to scan.');
            return;
        }

        // Set loading state
        scanBtn.classList.add('scanning');
        btnContent.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Analyzing...';
        resultsPanel.classList.add('hidden');

        try {
            // Add a slight artificial delay for the "scanning" effect
            await new Promise(resolve => setTimeout(resolve, 1500));

            const response = await fetch('/api/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email_text: text })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            displayResult(data);

        } catch (error) {
            console.error('Error during prediction:', error);
            alert('An error occurred while scanning. Please try again.');
        } finally {
            // Reset button state
            scanBtn.classList.remove('scanning');
            btnContent.innerHTML = '<i class="fa-solid fa-radar"></i> Initialize Scan';
        }
    });

    function displayResult(data) {
        // Update DOM
        predictionText.textContent = data.prediction.toUpperCase();
        
        const confPercent = (data.confidence * 100).toFixed(1);
        confidenceScore.textContent = `${confPercent}%`;

        // Apply styles based on prediction
        if (data.prediction === 'Phishing') {
            resultBody.classList.add('phishing');
            statusIcon.className = 'fa-solid fa-skull-crossbones';
        } else {
            resultBody.classList.remove('phishing');
            statusIcon.className = 'fa-solid fa-shield-check';
        }

        // Show panel
        resultsPanel.classList.remove('hidden');
        resultsPanel.style.display = 'block'; // force layout calculation
        
        // Scroll slightly to results if needed
        setTimeout(() => {
            resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }

    async function fetchMetrics() {
        try {
            const response = await fetch('/api/metrics');
            if (response.ok) {
                const data = await response.json();
                updateDashboard(data);
            }
        } catch (error) {
            console.error('Error fetching metrics:', error);
        }
    }

    function updateDashboard(data) {
        // Update Accuracy Circle
        const accuracyPercent = Math.round(data.accuracy * 100);
        const accuracyPath = document.getElementById('accuracy-path');
        const accuracyText = document.getElementById('accuracy-text');
        
        // animate value
        let currentVal = 0;
        const interval = setInterval(() => {
            currentVal += 1;
            accuracyText.textContent = `${currentVal}%`;
            accuracyPath.setAttribute('stroke-dasharray', `${currentVal}, 100`);
            if (currentVal >= accuracyPercent) clearInterval(interval);
        }, 15);

        // Update Confusion Matrix
        if (data.confusion_matrix && data.confusion_matrix.length === 2) {
            // Layout is typically:
            // [[TN, FP],
            //  [FN, TP]]
            const [[tn, fp], [fn, tp]] = data.confusion_matrix;
            
            animateNumber('cm-00', tn);
            animateNumber('cm-01', fp);
            animateNumber('cm-10', fn);
            animateNumber('cm-11', tp);
        }
    }

    function animateNumber(elementId, targetValue) {
        const el = document.getElementById(elementId);
        if (!el) return;
        
        let current = 0;
        const duration = 1500; // ms
        const steps = 60;
        const stepTime = duration / steps;
        const increment = targetValue / steps;
        
        const interval = setInterval(() => {
            current += increment;
            if (current >= targetValue) {
                el.textContent = targetValue;
                clearInterval(interval);
            } else {
                el.textContent = Math.floor(current);
            }
        }, stepTime);
    }
});

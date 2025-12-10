const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const resultDiv = document.getElementById('result');
const startBtn = document.getElementById('startScan');

let scanning = false;

startBtn.addEventListener('click', async () => {
    if (!scanning) {
        scanning = true;
        startBtn.textContent = 'Stop Scanning';
        await startCamera();
        scanQR();
    } else {
        scanning = false;
        startBtn.textContent = 'Start Scanning';
        video.srcObject.getTracks().forEach(track => track.stop());
    }
});

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); // Rear camera preferred
        video.srcObject = stream;
    } catch (err) {
        console.error('Camera access denied:', err);
        resultDiv.textContent = 'Error: Camera access denied. Please allow camera permissions.';
    }
}

function scanQR() {
    if (!scanning) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);

    if (code) {
        resultDiv.textContent = `Scanned QR: ${code.data}`;
        verifyDrug(code.data); // Call verification function
        scanning = false;
        startBtn.textContent = 'Start Scanning';
        video.srcObject.getTracks().forEach(track => track.stop());
    } else {
        requestAnimationFrame(scanQR);
    }
}

async function verifyDrug(qrData) {
    // Parse QR data (assuming it's JSON with fields like { batch: '123', exp: '2025-12-31', serial: 'ABC123' })
    let parsedData;
    try {
        parsedData = JSON.parse(qrData);
    } catch {
        resultDiv.textContent += '\nInvalid QR data format.';
        return;
    }

    // Mock verification (replace with real API, e.g., FDA or pharma endpoint)
    // Example: Fetch from a hypothetical API
    try {
        const response = await fetch('https://api.pharma-verifier.example/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(parsedData)
        });
        const data = await response.json();
        
        if (data.authentic) {
            resultDiv.textContent += '\nDrug is AUTHENTIC. Batch: ' + parsedData.batch + ', Expires: ' + parsedData.exp;
        } else {
            resultDiv.textContent += '\nWARNING: Potential COUNTERFEIT or recalled drug!';
        }
    } catch (err) {
        resultDiv.textContent += '\nVerification failed: ' + err.message;
    }
}
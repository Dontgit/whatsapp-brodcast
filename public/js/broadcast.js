const socket = io();

// Single message form
const singleMessageForm = document.getElementById('single-message-form');
if (singleMessageForm) {
    singleMessageForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const number = document.getElementById('single-number').value.trim();
        const message = document.getElementById('single-message').value.trim();
        const resultDiv = document.getElementById('single-result');
        
        try {
            resultDiv.innerHTML = `
                <div class="alert alert-info">
                    <i class="fas fa-spinner fa-spin"></i> Mengirim pesan...
                </div>
            `;
            
            const response = await fetch('/api/send-message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ number, message })
            });
            
            const data = await response.json();
            
            if (data.success) {
                resultDiv.innerHTML = `
                    <div class="alert alert-success">
                        <i class="fas fa-check-circle"></i> ${data.message}
                    </div>
                `;
                singleMessageForm.reset();
            } else {
                resultDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="fas fa-times-circle"></i> ${data.message}
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error:', error);
            resultDiv.innerHTML = `
                <div class="alert alert-danger">
                    <i class="fas fa-times-circle"></i> Terjadi kesalahan saat mengirim pesan!
                </div>
            `;
        }
    });
}

// Broadcast form
const broadcastForm = document.getElementById('broadcast-form');
if (broadcastForm) {
    broadcastForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const numbersText = document.getElementById('numbers').value.trim();
        const message = document.getElementById('broadcast-message').value.trim();
        const delay = document.getElementById('delay').value;
        const resultDiv = document.getElementById('broadcast-result');
        const progressSection = document.getElementById('progress-section');
        const progressBar = document.getElementById('progress-bar');
        const progressInfo = document.getElementById('progress-info');
        const progressLog = document.getElementById('progress-log');
        const broadcastBtn = document.getElementById('broadcast-btn');
        
        // Parse numbers
        const numbers = numbersText.split('\n')
            .map(num => num.trim())
            .filter(num => num.length > 0);
        
        if (numbers.length === 0) {
            resultDiv.innerHTML = `
                <div class="alert alert-danger">
                    <i class="fas fa-times-circle"></i> Silakan masukkan minimal satu nomor!
                </div>
            `;
            return;
        }
        
        try {
            // Show progress section
            progressSection.style.display = 'block';
            progressBar.style.width = '0%';
            progressBar.textContent = '0%';
            progressInfo.textContent = 'Memulai broadcast...';
            progressLog.innerHTML = '';
            resultDiv.innerHTML = '';
            broadcastBtn.disabled = true;
            
            const response = await fetch('/api/broadcast', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ numbers, message, delay })
            });
            
            const data = await response.json();
            
            broadcastBtn.disabled = false;
            
            if (data.success) {
                const successCount = data.results.success.length;
                const failedCount = data.results.failed.length;
                const total = successCount + failedCount;
                
                resultDiv.innerHTML = `
                    <div class="alert alert-success">
                        <i class="fas fa-check-circle"></i> Broadcast selesai!<br>
                        <strong>Berhasil:</strong> ${successCount}/${total}<br>
                        <strong>Gagal:</strong> ${failedCount}/${total}
                    </div>
                `;
                
                // Show final results
                if (data.results.failed.length > 0) {
                    let failedList = '<div class="mt-2"><strong>Nomor yang gagal:</strong><ul class="mb-0">';
                    data.results.failed.forEach(item => {
                        failedList += `<li>${item.number}: ${item.error}</li>`;
                    });
                    failedList += '</ul></div>';
                    resultDiv.querySelector('.alert').innerHTML += failedList;
                }
            } else {
                resultDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="fas fa-times-circle"></i> ${data.message}
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error:', error);
            broadcastBtn.disabled = false;
            resultDiv.innerHTML = `
                <div class="alert alert-danger">
                    <i class="fas fa-times-circle"></i> Terjadi kesalahan saat broadcast!
                </div>
            `;
        }
    });
}

// Listen for broadcast progress
socket.on('broadcast_progress', (data) => {
    const progressBar = document.getElementById('progress-bar');
    const progressInfo = document.getElementById('progress-info');
    const progressLog = document.getElementById('progress-log');
    
    if (progressBar && progressInfo && progressLog) {
        const percentage = Math.round((data.current / data.total) * 100);
        progressBar.style.width = `${percentage}%`;
        progressBar.textContent = `${percentage}%`;
        
        progressInfo.textContent = `Mengirim ke ${data.current} dari ${data.total} nomor...`;
        
        const logItem = document.createElement('div');
        logItem.className = `log-item ${data.status}`;
        
        if (data.status === 'success') {
            logItem.innerHTML = `<i class="fas fa-check"></i> ${data.number} - Berhasil`;
        } else {
            logItem.innerHTML = `<i class="fas fa-times"></i> ${data.number} - Gagal: ${data.error}`;
        }
        
        progressLog.appendChild(logItem);
        progressLog.scrollTop = progressLog.scrollHeight;
    }
});

// Disconnected event
socket.on('disconnected', (data) => {
    alert('WhatsApp disconnected! Anda akan diarahkan ke halaman home.');
    window.location.href = '/';
});

// Logout button
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        if (confirm('Apakah Anda yakin ingin logout?')) {
            try {
                const response = await fetch('/api/logout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                const data = await response.json();
                
                if (data.success) {
                    alert(data.message);
                    window.location.href = '/';
                } else {
                    alert(data.message);
                }
            } catch (error) {
                console.error('Logout error:', error);
                alert('Terjadi kesalahan saat logout!');
            }
        }
    });
}

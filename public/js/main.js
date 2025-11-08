const socket = io();

// QR Code handling
socket.on('qr', (qrCode) => {
    const qrContainer = document.getElementById('qr-code-container');
    if (qrContainer) {
        qrContainer.innerHTML = `
            <img src="${qrCode}" alt="QR Code" class="img-fluid">
            <p class="mt-3">Scan QR Code ini dengan WhatsApp Anda</p>
        `;
    }
});

// Ready event
socket.on('ready', (data) => {
    console.log('WhatsApp ready:', data);
    showMessage('success', data.message);
    setTimeout(() => {
        window.location.reload();
    }, 2000);
});

// Authenticated event
socket.on('authenticated', (data) => {
    console.log('Authenticated:', data);
    showMessage('info', data.message);
});

// Auth failure event
socket.on('auth_failure', (data) => {
    console.error('Auth failure:', data);
    showMessage('danger', data.message);
});

// Disconnected event
socket.on('disconnected', (data) => {
    console.log('Disconnected:', data);
    showMessage('warning', data.message);
    setTimeout(() => {
        window.location.reload();
    }, 2000);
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
                    showMessage('success', data.message);
                    setTimeout(() => {
                        window.location.reload();
                    }, 1500);
                } else {
                    showMessage('danger', data.message);
                }
            } catch (error) {
                console.error('Logout error:', error);
                showMessage('danger', 'Terjadi kesalahan saat logout!');
            }
        }
    });
}

// Helper function to show messages
function showMessage(type, message) {
    const messageContainer = document.getElementById('message-container');
    if (messageContainer) {
        messageContainer.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        // Auto dismiss after 5 seconds
        setTimeout(() => {
            const alert = messageContainer.querySelector('.alert');
            if (alert) {
                alert.remove();
            }
        }, 5000);
    }
}

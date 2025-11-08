const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const socketIO = require('socket.io');
const http = require('http');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Initialize WhatsApp Client
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ],
        timeout: 60000 // Increase timeout to 60 seconds
    }
});

let qrCodeData = '';
let isClientReady = false;
let clientInfo = null;

// WhatsApp Client Events
client.on('qr', async (qr) => {
    console.log('QR Code received');
    qrCodeData = await qrcode.toDataURL(qr);
    io.emit('qr', qrCodeData);
});

client.on('ready', () => {
    console.log('WhatsApp Client is ready!');
    isClientReady = true;
    clientInfo = client.info;
    io.emit('ready', { message: 'WhatsApp connected successfully!', info: clientInfo });
});

client.on('authenticated', () => {
    console.log('Client authenticated');
    io.emit('authenticated', { message: 'Authentication successful!' });
});

client.on('auth_failure', (msg) => {
    console.error('Authentication failed:', msg);
    io.emit('auth_failure', { message: 'Authentication failed!' });
});

client.on('disconnected', (reason) => {
    console.log('Client was disconnected:', reason);
    isClientReady = false;
    clientInfo = null;
    io.emit('disconnected', { message: 'WhatsApp disconnected!', reason });
});

// Initialize WhatsApp Client
client.initialize();

// Routes
app.get('/', (req, res) => {
    res.render('index', { 
        isClientReady, 
        clientInfo 
    });
});

app.get('/broadcast', (req, res) => {
    if (!isClientReady) {
        return res.redirect('/');
    }
    res.render('broadcast', { clientInfo });
});

// API Endpoints
app.get('/api/status', (req, res) => {
    res.json({ 
        isReady: isClientReady, 
        clientInfo: clientInfo,
        qrCode: qrCodeData
    });
});

app.post('/api/send-message', async (req, res) => {
    if (!isClientReady) {
        return res.status(400).json({ 
            success: false, 
            message: 'WhatsApp client is not ready!' 
        });
    }

    const { number, message } = req.body;

    if (!number || !message) {
        return res.status(400).json({ 
            success: false, 
            message: 'Number and message are required!' 
        });
    }

    try {
        const chatId = number.includes('@c.us') ? number : `${number}@c.us`;
        await client.sendMessage(chatId, message);
        
        res.json({ 
            success: true, 
            message: 'Message sent successfully!' 
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to send message!',
            error: error.message 
        });
    }
});

app.post('/api/broadcast', async (req, res) => {
    if (!isClientReady) {
        return res.status(400).json({ 
            success: false, 
            message: 'WhatsApp client is not ready!' 
        });
    }

    const { numbers, message, delay } = req.body;

    if (!numbers || !Array.isArray(numbers) || numbers.length === 0 || !message) {
        return res.status(400).json({ 
            success: false, 
            message: 'Numbers array and message are required!' 
        });
    }

    const delayMs = parseInt(delay) || 2000;
    const results = {
        success: [],
        failed: []
    };

    try {
        for (let i = 0; i < numbers.length; i++) {
            const number = numbers[i].trim();
            if (!number) continue;

            try {
                const chatId = number.includes('@c.us') ? number : `${number}@c.us`;
                await client.sendMessage(chatId, message);
                results.success.push(number);
                
                // Emit progress
                io.emit('broadcast_progress', {
                    current: i + 1,
                    total: numbers.length,
                    number: number,
                    status: 'success'
                });

                // Delay between messages
                if (i < numbers.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, delayMs));
                }
            } catch (error) {
                console.error(`Failed to send to ${number}:`, error);
                results.failed.push({ number, error: error.message });
                
                io.emit('broadcast_progress', {
                    current: i + 1,
                    total: numbers.length,
                    number: number,
                    status: 'failed',
                    error: error.message
                });
            }
        }

        res.json({ 
            success: true, 
            message: 'Broadcast completed!',
            results 
        });
    } catch (error) {
        console.error('Error during broadcast:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Broadcast failed!',
            error: error.message,
            results 
        });
    }
});

app.post('/api/logout', async (req, res) => {
    try {
        await client.logout();
        isClientReady = false;
        clientInfo = null;
        qrCodeData = '';
        res.json({ 
            success: true, 
            message: 'Logged out successfully!' 
        });
    } catch (error) {
        console.error('Error logging out:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to logout!',
            error: error.message 
        });
    }
});

// Socket.io connection
io.on('connection', (socket) => {
    console.log('New client connected');
    
    if (qrCodeData && !isClientReady) {
        socket.emit('qr', qrCodeData);
    }
    
    if (isClientReady) {
        socket.emit('ready', { message: 'WhatsApp connected!', info: clientInfo });
    }

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

// Start server
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

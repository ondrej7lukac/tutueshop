const express = require('express');
const multer = require('multer');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Serve static files (HTML, CSS, images, etc.) from the root directory
app.use(express.static(__dirname));

// Serve the main HTML file at root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Ensure data and uploads directories exist
const dataDir = path.join(__dirname, 'data');
const uploadsDir = path.join(__dirname, 'uploads');
const uploadsImagesDir = path.join(uploadsDir, 'images');
const uploadsAudioDir = path.join(uploadsDir, 'audio');

async function ensureDirectories() {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.mkdir(uploadsImagesDir, { recursive: true });
    await fs.mkdir(uploadsAudioDir, { recursive: true });
}

ensureDirectories();

// Configure multer for file uploads
const imageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsImagesDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const audioStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsAudioDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const imageUpload = multer({ 
    storage: imageStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit for images
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

const audioUpload = multer({ 
    storage: audioStorage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for audio
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('audio/')) {
            cb(null, true);
        } else {
            cb(new Error('Only audio files are allowed!'), false);
        }
    }
});

// Helper function to get products file path
function getProductsFilePath(category) {
    return path.join(dataDir, `products_${category}.json`);
}

// Helper function to load products
async function loadProducts(category) {
    try {
        const filePath = getProductsFilePath(category);
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            // File doesn't exist, return empty array
            return [];
        }
        throw error;
    }
}

// Helper function to save products
async function saveProducts(category, products) {
    const filePath = getProductsFilePath(category);
    await fs.writeFile(filePath, JSON.stringify(products, null, 2), 'utf8');
}

// Helper function to get promo codes file path
function getPromoCodesFilePath() {
    return path.join(dataDir, 'promocodes.json');
}

// Helper function to load promo codes
async function loadPromoCodes() {
    try {
        const filePath = getPromoCodesFilePath();
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            // File doesn't exist, return empty array
            return [];
        }
        throw error;
    }
}

// Helper function to save promo codes
async function savePromoCodes(promoCodes) {
    const filePath = getPromoCodesFilePath();
    await fs.writeFile(filePath, JSON.stringify(promoCodes, null, 2), 'utf8');
}

// Get all products for a category
app.get('/api/products/:category', async (req, res) => {
    try {
        const { category } = req.params;
        const products = await loadProducts(category);
        res.json(products);
    } catch (error) {
        console.error('Error loading products:', error);
        res.status(500).json({ error: 'Failed to load products' });
    }
});

// Get single product
app.get('/api/products/:category/:id', async (req, res) => {
    try {
        const { category, id } = req.params;
        const products = await loadProducts(category);
        const product = products.find(p => p.id === parseInt(id));
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        res.json(product);
    } catch (error) {
        console.error('Error loading product:', error);
        res.status(500).json({ error: 'Failed to load product' });
    }
});

// Upload image
app.post('/api/upload/image', imageUpload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No image file provided' });
    }
    
    const imageUrl = `/uploads/images/${req.file.filename}`;
    res.json({ url: imageUrl, filename: req.file.filename });
});

// Upload audio
app.post('/api/upload/audio', audioUpload.single('audio'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No audio file provided' });
    }
    
    const audioUrl = `/uploads/audio/${req.file.filename}`;
    res.json({ url: audioUrl, filename: req.file.filename });
});

// Create new product
app.post('/api/products/:category', async (req, res) => {
    try {
        const { category } = req.params;
        const products = await loadProducts(category);
        
        // Generate ID
        const newId = products.length > 0 
            ? Math.max(...products.map(p => p.id || 0)) + 1 
            : 1;
        
        const product = {
            id: newId,
            ...req.body,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        products.push(product);
        await saveProducts(category, products);
        
        res.status(201).json(product);
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

// Update product
app.put('/api/products/:category/:id', async (req, res) => {
    try {
        const { category, id } = req.params;
        const products = await loadProducts(category);
        const index = products.findIndex(p => p.id === parseInt(id));
        
        if (index === -1) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        products[index] = {
            ...products[index],
            ...req.body,
            id: parseInt(id),
            updatedAt: new Date().toISOString()
        };
        
        await saveProducts(category, products);
        res.json(products[index]);
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// Delete product
app.delete('/api/products/:category/:id', async (req, res) => {
    try {
        const { category, id } = req.params;
        const products = await loadProducts(category);
        const index = products.findIndex(p => p.id === parseInt(id));
        
        if (index === -1) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        const product = products[index];
        
        // Delete associated files if they exist
        if (product.image && product.image.startsWith('/uploads/')) {
            try {
                const imagePath = path.join(__dirname, product.image);
                await fs.unlink(imagePath);
            } catch (err) {
                console.error('Error deleting image file:', err);
            }
        }
        
        if (product.audioFile && product.audioFile.startsWith('/uploads/')) {
            try {
                const audioPath = path.join(__dirname, product.audioFile);
                await fs.unlink(audioPath);
            } catch (err) {
                console.error('Error deleting audio file:', err);
            }
        }
        
        products.splice(index, 1);
        await saveProducts(category, products);
        
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// ============================================
// Promo Code API Endpoints
// ============================================

// Get all promo codes
app.get('/api/promocodes', async (req, res) => {
    try {
        const promoCodes = await loadPromoCodes();
        res.json(promoCodes);
    } catch (error) {
        console.error('Error loading promo codes:', error);
        res.status(500).json({ error: 'Failed to load promo codes' });
    }
});

// Get single promo code by code
app.get('/api/promocodes/:code', async (req, res) => {
    try {
        const { code } = req.params;
        const promoCodes = await loadPromoCodes();
        const promoCode = promoCodes.find(p => p.code.toUpperCase() === code.toUpperCase());
        
        if (!promoCode) {
            return res.status(404).json({ error: 'Promo code not found' });
        }
        
        // Check if promo code is active
        const now = new Date();
        const startDate = promoCode.startDate ? new Date(promoCode.startDate) : null;
        const endDate = promoCode.endDate ? new Date(promoCode.endDate) : null;
        
        if (startDate && now < startDate) {
            return res.status(400).json({ error: 'Promo code not yet active' });
        }
        
        if (endDate && now > endDate) {
            return res.status(400).json({ error: 'Promo code has expired' });
        }
        
        if (!promoCode.active) {
            return res.status(400).json({ error: 'Promo code is inactive' });
        }
        
        res.json(promoCode);
    } catch (error) {
        console.error('Error loading promo code:', error);
        res.status(500).json({ error: 'Failed to load promo code' });
    }
});

// Validate promo code (for cart)
app.post('/api/promocodes/validate', async (req, res) => {
    try {
        const { code } = req.body;
        
        if (!code) {
            return res.status(400).json({ error: 'Promo code is required' });
        }
        
        const promoCodes = await loadPromoCodes();
        const promoCode = promoCodes.find(p => p.code.toUpperCase() === code.toUpperCase());
        
        if (!promoCode) {
            return res.status(404).json({ error: 'Promo code not found' });
        }
        
        // Check if promo code is active
        const now = new Date();
        const startDate = promoCode.startDate ? new Date(promoCode.startDate) : null;
        const endDate = promoCode.endDate ? new Date(promoCode.endDate) : null;
        
        if (startDate && now < startDate) {
            return res.status(400).json({ error: 'Promo code not yet active' });
        }
        
        if (endDate && now > endDate) {
            return res.status(400).json({ error: 'Promo code has expired' });
        }
        
        if (!promoCode.active) {
            return res.status(400).json({ error: 'Promo code is inactive' });
        }
        
        res.json(promoCode);
    } catch (error) {
        console.error('Error validating promo code:', error);
        res.status(500).json({ error: 'Failed to validate promo code' });
    }
});

// Create new promo code
app.post('/api/promocodes', async (req, res) => {
    try {
        const promoCodes = await loadPromoCodes();
        
        // Check if code already exists
        const code = req.body.code?.toUpperCase();
        if (promoCodes.find(p => p.code.toUpperCase() === code)) {
            return res.status(400).json({ error: 'Promo code already exists' });
        }
        
        // Generate ID
        const newId = promoCodes.length > 0 
            ? Math.max(...promoCodes.map(p => p.id || 0)) + 1 
            : 1;
        
        const promoCode = {
            id: newId,
            code: code,
            discountType: req.body.discountType || 'percentage', // 'percentage' or 'fixed'
            discountValue: parseFloat(req.body.discountValue) || 0,
            minPurchase: parseFloat(req.body.minPurchase) || 0,
            maxDiscount: parseFloat(req.body.maxDiscount) || null,
            active: req.body.active !== undefined ? req.body.active : true,
            startDate: req.body.startDate || null,
            endDate: req.body.endDate || null,
            usageLimit: req.body.usageLimit || null,
            usageCount: 0,
            description: req.body.description || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        promoCodes.push(promoCode);
        await savePromoCodes(promoCodes);
        
        res.status(201).json(promoCode);
    } catch (error) {
        console.error('Error creating promo code:', error);
        res.status(500).json({ error: 'Failed to create promo code' });
    }
});

// Update promo code
app.put('/api/promocodes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const promoCodes = await loadPromoCodes();
        const index = promoCodes.findIndex(p => p.id === parseInt(id));
        
        if (index === -1) {
            return res.status(404).json({ error: 'Promo code not found' });
        }
        
        // Check if code already exists (excluding current one)
        const code = req.body.code?.toUpperCase();
        const existingCode = promoCodes.find(p => p.code.toUpperCase() === code && p.id !== parseInt(id));
        if (existingCode) {
            return res.status(400).json({ error: 'Promo code already exists' });
        }
        
        promoCodes[index] = {
            ...promoCodes[index],
            code: code || promoCodes[index].code,
            discountType: req.body.discountType !== undefined ? req.body.discountType : promoCodes[index].discountType,
            discountValue: req.body.discountValue !== undefined ? parseFloat(req.body.discountValue) : promoCodes[index].discountValue,
            minPurchase: req.body.minPurchase !== undefined ? parseFloat(req.body.minPurchase) : promoCodes[index].minPurchase,
            maxDiscount: req.body.maxDiscount !== undefined ? parseFloat(req.body.maxDiscount) : promoCodes[index].maxDiscount,
            active: req.body.active !== undefined ? req.body.active : promoCodes[index].active,
            startDate: req.body.startDate !== undefined ? req.body.startDate : promoCodes[index].startDate,
            endDate: req.body.endDate !== undefined ? req.body.endDate : promoCodes[index].endDate,
            usageLimit: req.body.usageLimit !== undefined ? req.body.usageLimit : promoCodes[index].usageLimit,
            description: req.body.description !== undefined ? req.body.description : promoCodes[index].description,
            id: parseInt(id),
            updatedAt: new Date().toISOString()
        };
        
        await savePromoCodes(promoCodes);
        res.json(promoCodes[index]);
    } catch (error) {
        console.error('Error updating promo code:', error);
        res.status(500).json({ error: 'Failed to update promo code' });
    }
});

// Delete promo code
app.delete('/api/promocodes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const promoCodes = await loadPromoCodes();
        const index = promoCodes.findIndex(p => p.id === parseInt(id));
        
        if (index === -1) {
            return res.status(404).json({ error: 'Promo code not found' });
        }
        
        promoCodes.splice(index, 1);
        await savePromoCodes(promoCodes);
        
        res.json({ message: 'Promo code deleted successfully' });
    } catch (error) {
        console.error('Error deleting promo code:', error);
        res.status(500).json({ error: 'Failed to delete promo code' });
    }
});

// Comgate Configuration
// IMPORTANT: Replace these with your actual Comgate credentials
const COMGATE_CONFIG = {
    merchantId: process.env.COMGATE_MERCHANT_ID || 'YOUR_MERCHANT_ID',
    secret: process.env.COMGATE_SECRET || 'YOUR_SECRET_KEY',
    testMode: process.env.COMGATE_TEST_MODE !== 'false', // true for testing
    baseUrl: process.env.COMGATE_BASE_URL || (process.env.COMGATE_TEST_MODE !== 'false' 
        ? 'https://payments.comgate.cz/v1.0' 
        : 'https://payments.comgate.cz/v1.0'),
    returnUrl: process.env.COMGATE_RETURN_URL || 'http://localhost:3000/comgate-return',
    notifyUrl: process.env.COMGATE_NOTIFY_URL || 'http://localhost:3000/api/comgate/notify'
};

// Helper function to generate Comgate signature
function generateComgateSignature(params, secret) {
    // Sort parameters alphabetically and create signature string
    const sortedParams = Object.keys(params)
        .filter(key => params[key] !== null && params[key] !== undefined && params[key] !== '')
        .sort()
        .map(key => `${key}=${params[key]}`)
        .join('&');
    
    const signatureString = sortedParams + secret;
    return crypto.createHash('sha256').update(signatureString).digest('hex');
}

// Create Comgate payment
app.post('/api/comgate/create-payment', async (req, res) => {
    try {
        const { items, subtotal, discount, promoCode, total, customer } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Invalid items array' });
        }

        if (!total || total <= 0) {
            return res.status(400).json({ error: 'Invalid total amount' });
        }

        if (!customer || !customer.email || !customer.name) {
            return res.status(400).json({ error: 'Invalid customer information' });
        }

        // Generate unique transaction ID
        const transId = `TUTU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Convert total to CZK (Comgate uses CZK)
        // If your prices are in USD, convert: total * exchange_rate
        // For now, assuming prices are already in CZK or 1:1 conversion
        const amount = Math.round(total * 100); // Convert to haléře (cents)
        
        // Build label with promo code info if applicable
        let label = `TUTU Store Order - ${customer.name}`;
        if (promoCode) {
            label += ` (Promo: ${promoCode})`;
        }

        // Prepare payment parameters
        const paymentParams = {
            merchant: COMGATE_CONFIG.merchantId,
            test: COMGATE_CONFIG.testMode ? 'true' : 'false',
            price: amount.toString(),
            curr: 'CZK',
            label: label,
            refId: transId,
            email: customer.email,
            name: customer.name,
            phone: customer.phone || '',
            prepareOnly: 'true',
            method: 'ALL', // Allow all payment methods
            lang: 'cs',
            account: customer.email,
            returnUrl: COMGATE_CONFIG.returnUrl,
            notifyUrl: COMGATE_CONFIG.notifyUrl
        };

        // Generate signature
        const signature = generateComgateSignature(paymentParams, COMGATE_CONFIG.secret);
        paymentParams.hmac = signature;

        // Create payment via Comgate API
        const comgateResponse = await fetch(`${COMGATE_CONFIG.baseUrl}/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams(paymentParams).toString()
        });

        const responseText = await comgateResponse.text();
        let responseData;

        // Parse Comgate response (can be JSON or URL-encoded)
        try {
            responseData = JSON.parse(responseText);
        } catch (e) {
            // If not JSON, parse as URL-encoded
            const params = new URLSearchParams(responseText);
            responseData = {};
            for (const [key, value] of params.entries()) {
                responseData[key] = value;
            }
        }

        if (responseData.code === '0' && responseData.transId) {
            // Payment created successfully
            const paymentUrl = `${COMGATE_CONFIG.baseUrl}/redirect?transId=${responseData.transId}`;
            
            // Store payment info (in production, save to database)
            // For now, just log it
            console.log('Payment created:', {
                transId: responseData.transId,
                customer: customer.email,
                subtotal: subtotal || total,
                discount: discount || 0,
                promoCode: promoCode || null,
                total: total,
                items: items.length
            });

            res.json({
                success: true,
                transId: responseData.transId,
                paymentUrl: paymentUrl,
                message: 'Payment created successfully'
            });
        } else {
            console.error('Comgate error:', responseData);
            res.status(400).json({
                error: responseData.message || 'Failed to create payment',
                code: responseData.code
            });
        }
    } catch (error) {
        console.error('Error creating Comgate payment:', error);
        res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});

// Comgate payment callback/notify endpoint
app.post('/api/comgate/notify', async (req, res) => {
    try {
        const params = req.body;
        
        // Verify signature
        const receivedSignature = params.hmac;
        delete params.hmac;
        
        const calculatedSignature = generateComgateSignature(params, COMGATE_CONFIG.secret);
        
        if (receivedSignature !== calculatedSignature) {
            console.error('Invalid signature in Comgate callback');
            return res.status(400).send('Invalid signature');
        }

        // Process payment status
        const { transId, status, price } = params;
        
        console.log('Comgate payment notification:', {
            transId,
            status,
            price
        });

        // Status codes:
        // PENDING - payment pending
        // PAID - payment successful
        // CANCELLED - payment cancelled
        // FAILED - payment failed

        // In production, update order status in database
        // For now, just log it
        if (status === 'PAID') {
            console.log(`Payment ${transId} completed successfully`);
            // TODO: Update order status, send confirmation email, etc.
        } else if (status === 'CANCELLED' || status === 'FAILED') {
            console.log(`Payment ${transId} failed or cancelled`);
            // TODO: Handle failed payment
        }

        // Always return 200 to Comgate
        res.status(200).send('OK');
    } catch (error) {
        console.error('Error processing Comgate callback:', error);
        res.status(500).send('Error');
    }
});

// Comgate return page (after payment)
app.get('/comgate-return', (req, res) => {
    const { transId, status } = req.query;
    
    // Simple return page
    let message = '';
    let success = false;
    
    if (status === 'PAID') {
        message = '✅ PaYmEnT SuCcEsSfUl! ThAnK U 4 Ur OrDeR! 🎉';
        success = true;
    } else if (status === 'CANCELLED') {
        message = '❌ PaYmEnT CaNcElLeD';
    } else if (status === 'FAILED') {
        message = '❌ PaYmEnT FaIlEd. PlEaSe TrY AgAiN.';
    } else {
        message = '⏳ PaYmEnT PeNdInG...';
    }

    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Payment Status - TUTU Store</title>
            <style>
                body {
                    font-family: 'Courier New', monospace;
                    background: #c4d7ed;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                    margin: 0;
                    padding: 20px;
                }
                .payment-status {
                    background: #fffbe0;
                    border: 6px solid #000;
                    border-radius: 12px;
                    padding: 40px;
                    text-align: center;
                    max-width: 500px;
                    box-shadow: 0 0 20px rgba(0,0,0,0.3);
                }
                h1 { color: #24528b; margin-top: 0; }
                .message { font-size: 1.2em; margin: 20px 0; }
                .btn {
                    display: inline-block;
                    margin-top: 20px;
                    padding: 15px 30px;
                    background: #6B46C1;
                    color: white;
                    text-decoration: none;
                    border: 3px solid #000;
                    border-radius: 8px;
                    font-weight: bold;
                }
                .btn:hover { background: #7c3aed; }
            </style>
        </head>
        <body>
            <div class="payment-status">
                <h1>💳 PaYmEnT StAtUs 💳</h1>
                <div class="message">${message}</div>
                <p>Transaction ID: ${transId || 'N/A'}</p>
                <a href="/" class="btn">BaCk 2 ShOp 🛒</a>
            </div>
        </body>
        </html>
    `);
});

// ============================================
// Authentication API Endpoints
// ============================================

const ADMIN_EMAIL = 'barista.ondrej@gmail.com';

// Verify Google OAuth token
app.post('/api/auth/verify-google', async (req, res) => {
    try {
        const { credential } = req.body;
        
        if (!credential) {
            return res.status(400).json({ error: 'No credential provided' });
        }

        // Decode JWT token (Google ID token)
        const base64Url = credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(Buffer.from(base64, 'base64').toString('utf8').split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        const userData = JSON.parse(jsonPayload);
        
        // Verify email matches admin email
        if (userData.email && userData.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            // Create session token
            const sessionToken = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
            
            res.json({
                success: true,
                email: userData.email,
                name: userData.name || 'Admin User',
                picture: userData.picture || '',
                sessionToken: sessionToken,
                expiresAt: expiresAt.toISOString()
            });
        } else {
            res.status(403).json({ error: 'Access denied. Only authorized email can access admin panel.' });
        }
    } catch (error) {
        console.error('Error verifying Google token:', error);
        res.status(500).json({ error: 'Failed to verify token' });
    }
});

// Verify Apple Sign-In token (simplified - in production, verify with Apple's servers)
app.post('/api/auth/verify-apple', async (req, res) => {
    try {
        const { email, name } = req.body;
        
        if (!email) {
            return res.status(400).json({ error: 'No email provided' });
        }

        // Verify email matches admin email
        if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            // Create session token
            const sessionToken = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
            
            res.json({
                success: true,
                email: email,
                name: name || 'Admin User',
                picture: '',
                sessionToken: sessionToken,
                expiresAt: expiresAt.toISOString()
            });
        } else {
            res.status(403).json({ error: 'Access denied. Only authorized email can access admin panel.' });
        }
    } catch (error) {
        console.error('Error verifying Apple token:', error);
        res.status(500).json({ error: 'Failed to verify token' });
    }
});

// Verify session token
app.post('/api/auth/verify-session', async (req, res) => {
    try {
        const { sessionToken } = req.body;
        
        if (!sessionToken) {
            return res.status(400).json({ error: 'No session token provided' });
        }

        // In production, verify token from database/session store
        // For now, just check if it's a valid format
        // You should store tokens in a database and verify them properly
        
        res.json({ success: true, valid: true });
    } catch (error) {
        console.error('Error verifying session:', error);
        res.status(500).json({ error: 'Failed to verify session' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'TUTU Shop API is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 TUTU Shop Backend Server running on http://localhost:${PORT}`);
    console.log(`📁 Data directory: ${dataDir}`);
    console.log(`📤 Uploads directory: ${uploadsDir}`);
});


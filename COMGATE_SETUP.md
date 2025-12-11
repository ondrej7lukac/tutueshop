# Comgate Payment Integration Setup

This guide explains how to set up the Comgate payment gateway for TUTU Store.

## Prerequisites

1. Comgate merchant account - Sign up at https://www.comgate.cz/
2. Your Comgate Merchant ID and Secret Key

## Configuration

### Option 1: Environment Variables (Recommended)

Create a `.env` file in the project root:

```env
COMGATE_MERCHANT_ID=your_merchant_id_here
COMGATE_SECRET=your_secret_key_here
COMGATE_TEST_MODE=true
COMGATE_RETURN_URL=http://localhost:3000/comgate-return
COMGATE_NOTIFY_URL=http://localhost:3000/api/comgate/notify
```

### Option 2: Direct Configuration

Edit `server.js` and update the `COMGATE_CONFIG` object:

```javascript
const COMGATE_CONFIG = {
    merchantId: 'YOUR_MERCHANT_ID',
    secret: 'YOUR_SECRET_KEY',
    testMode: true, // Set to false for production
    baseUrl: 'https://payments.comgate.cz/v1.0',
    returnUrl: 'http://localhost:3000/comgate-return',
    notifyUrl: 'http://localhost:3000/api/comgate/notify'
};
```

## Production Setup

For production, make sure to:

1. Set `COMGATE_TEST_MODE=false` or remove it from environment variables
2. Update `returnUrl` to your production domain:
   ```
   COMGATE_RETURN_URL=https://yourdomain.com/comgate-return
   ```
3. Update `notifyUrl` to your production domain:
   ```
   COMGATE_NOTIFY_URL=https://yourdomain.com/api/comgate/notify
   ```
4. Ensure your server has HTTPS enabled (required by Comgate)

## Testing

1. Use test mode credentials from Comgate dashboard
2. Test payments will not charge real money
3. Check Comgate dashboard for payment status

## Payment Flow

1. Customer clicks "ChEcK OuT 🚀" button
2. Comgate payment modal opens
3. Customer enters email, name, and phone
4. Payment is created via `/api/comgate/create-payment`
5. Customer is redirected to Comgate payment page
6. After payment, customer returns to `/comgate-return`
7. Comgate sends notification to `/api/comgate/notify`

## Currency

Currently configured for CZK (Czech Koruna). If your prices are in a different currency:

1. Update the `curr` parameter in `server.js` (line with `curr: 'CZK'`)
2. Add currency conversion if needed
3. Update price display in frontend

## Troubleshooting

- **"Invalid signature"**: Check that your secret key is correct
- **"Merchant not found"**: Verify your merchant ID
- **Payment not redirecting**: Check returnUrl is accessible
- **Notifications not received**: Ensure notifyUrl is publicly accessible and HTTPS

## Security Notes

- Never commit `.env` file or credentials to version control
- Use environment variables in production
- Ensure HTTPS is enabled for production
- Validate all payment callbacks using signature verification



# Bitcoin Configuration Guide

## Required Environment Variables

Add these variables to your `.env` file:

```env
# BlockCypher API Configuration
BLOCKCYPHER_API_KEY=your_blockcypher_api_key_here
BLOCKCYPHER_WEBHOOK_URL=https://your-domain.com/api/v1/bitcoin/webhook
BLOCKCYPHER_BASE_URL=https://api.blockcypher.com/v1/btc/main
```

## Getting BlockCypher API Key

1. Visit [BlockCypher Developer Portal](https://www.blockcypher.com/dev/)
2. Sign up for a free account
3. Generate an API key
4. Add the key to your environment variables

## Webhook Configuration

The webhook URL should point to your deployed application:
- For development: Use ngrok or similar tunneling service
- For production: Use your actual domain

Example webhook URL: `https://your-app.com/api/v1/bitcoin/webhook`






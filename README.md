# HubSpot to TrackerRMS Sync Service

Lightweight webhook service that syncs HubSpot Deals to TrackerRMS Opportunities when deals reach "Closed Won" stage.

## Overview

This Node.js TypeScript Express service listens for HubSpot webhook events and automatically creates corresponding opportunities in TrackerRMS when a deal is marked as "Closed Won". It handles:

- HubSpot webhook event reception and validation
- Deal data fetching including associated companies and contacts
- OAuth2/JWT authentication with TrackerRMS
- Field mapping from HubSpot to TrackerRMS
- Bi-directional ID storage for reference tracking

## Features

- ✅ HTTPS webhook endpoint for HubSpot events
- ✅ Automatic Deal → Opportunity sync on "Closed Won"
- ✅ Company and Contact association handling
- ✅ OAuth2 → JWT authentication with TrackerRMS
- ✅ Token caching and refresh
- ✅ Bi-directional ID storage (TrackerRMS ID saved to HubSpot)
- ✅ Structured logging with Winston
- ✅ Comprehensive error handling
- ✅ Render-compatible deployment (process.env.PORT)
- ✅ TypeScript for type safety

## Prerequisites

- Node.js 18.x or higher
- HubSpot account with API access
- TrackerRMS account with API access and OAuth2 credentials

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd hubspot-trackerrms-sync-jobs
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables (see Configuration section below)

4. Build the TypeScript code:
```bash
npm run build
```

## Configuration

Create a `.env` file in the root directory based on `.env.example`:

```env
# Server Configuration
PORT=3000
NODE_ENV=production

# HubSpot Configuration
HUBSPOT_ACCESS_TOKEN=your_hubspot_access_token_here
HUBSPOT_WEBHOOK_SECRET=your_hubspot_webhook_secret_here

# TrackerRMS Configuration
TRACKERRMS_BASE_URL=https://api.trackerrms.com
TRACKERRMS_CLIENT_ID=your_tracker_client_id_here
TRACKERRMS_CLIENT_SECRET=your_tracker_client_secret_here
TRACKERRMS_TOKEN_URL=https://auth.trackerrms.com/oauth2/token

# Logging
LOG_LEVEL=info
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port (defaults to 3000) | No |
| `NODE_ENV` | Environment (development/production) | No |
| `HUBSPOT_ACCESS_TOKEN` | HubSpot API private app access token | Yes |
| `HUBSPOT_WEBHOOK_SECRET` | HubSpot webhook signature secret | No |
| `TRACKERRMS_BASE_URL` | TrackerRMS API base URL | Yes |
| `TRACKERRMS_CLIENT_ID` | TrackerRMS OAuth2 client ID | Yes |
| `TRACKERRMS_CLIENT_SECRET` | TrackerRMS OAuth2 client secret | Yes |
| `TRACKERRMS_TOKEN_URL` | TrackerRMS OAuth2 token endpoint | Yes |
| `LOG_LEVEL` | Logging level (error/warn/info/debug) | No |

### Getting HubSpot Credentials

1. Go to HubSpot Settings → Integrations → Private Apps
2. Create a new Private App
3. Grant required scopes: `crm.objects.deals.read`, `crm.objects.deals.write`, `crm.objects.companies.read`, `crm.objects.contacts.read`
4. Copy the access token

### Setting Up HubSpot Webhook

1. Go to HubSpot Settings → Integrations → Webhooks
2. Create a new webhook subscription
3. Set the target URL to: `https://your-domain.com/webhook/hubspot`
4. Subscribe to: `deal.propertyChange`
5. Select the property: `dealstage`

## Development

Run in development mode with auto-reload:

```bash
npm run dev
```

## Building and Running

Build the TypeScript code:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## Linting

Run ESLint:

```bash
npm run lint
```

Fix linting issues automatically:

```bash
npm run lint:fix
```

## API Endpoints

### Health Check

```
GET /health
```

Returns server health status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-06T12:00:00.000Z"
}
```

### HubSpot Webhook

```
POST /webhook/hubspot
```

Receives HubSpot webhook events.

**Request Body:**
```json
[
  {
    "objectId": 12345,
    "propertyName": "dealstage",
    "propertyValue": "closedwon",
    "subscriptionType": "deal.propertyChange",
    "eventId": 67890,
    ...
  }
]
```

**Response:**
```json
{
  "received": true
}
```

## Deployment to Render

1. Create a new Web Service on [Render](https://render.com)

2. Connect your GitHub repository

3. Configure the service:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment**: Node

4. Add environment variables in Render dashboard (see Configuration section)

5. Deploy!

Render will automatically:
- Install dependencies
- Build TypeScript code
- Start the server on the assigned PORT
- Provide HTTPS endpoint

## How It Works

1. **Webhook Reception**: HubSpot sends webhook event when deal stage changes
2. **Event Filtering**: Service filters for "Closed Won" deal stage changes
3. **Data Fetching**: Fetches complete deal data including associated companies and contacts
4. **Authentication**: Obtains JWT token from TrackerRMS using OAuth2 client credentials
5. **Field Mapping**: Maps HubSpot deal fields to TrackerRMS opportunity schema
6. **Opportunity Creation**: Creates opportunity in TrackerRMS via POST /api/v1/Opportunity
7. **ID Storage**: Updates HubSpot deal with TrackerRMS opportunity ID for reference

## Field Mapping

| HubSpot Deal | TrackerRMS Opportunity |
|--------------|------------------------|
| dealname | Name |
| amount | Value |
| closedate | CloseDate |
| description | Description |
| dealstage | Stage |
| (deal id) | HubSpotDealId |
| (associated company) | Added to Description |
| (associated contacts) | Added to Description |

## Logging

The service uses Winston for structured logging. All logs include:
- Timestamp
- Log level
- Message
- Contextual metadata

Log levels:
- `error`: Critical errors
- `warn`: Warning messages
- `info`: General information (default)
- `debug`: Detailed debugging information

## Error Handling

The service implements comprehensive error handling:
- Validates required environment variables on startup
- Catches and logs all API errors
- Returns appropriate HTTP status codes
- Continues processing other events if one fails
- Implements token refresh on authentication failures

## Security Considerations

- Never commit `.env` file to version control
- Use strong, unique secrets for all credentials
- Rotate access tokens periodically
- Use HTTPS in production (automatic with Render)
- Consider implementing webhook signature validation
- Monitor logs for suspicious activity

## Troubleshooting

### Service won't start
- Check all required environment variables are set
- Verify credentials are correct
- Check logs for specific error messages

### Webhook events not processing
- Verify HubSpot webhook is configured correctly
- Check webhook target URL is accessible
- Review logs for filtering conditions
- Ensure deal stage matches "closedwon" (case-insensitive)

### TrackerRMS authentication fails
- Verify OAuth2 credentials
- Check token URL is correct
- Review TrackerRMS API documentation for changes

### Opportunities not created in TrackerRMS
- Check TrackerRMS API logs
- Verify required fields are mapped correctly
- Review TrackerRMS API response for errors

## License

ISC

## Support

For issues and questions, please open an issue in the GitHub repository.


import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { HubSpotClient } from './clients/hubspot';
import { TrackerRMSClient } from './clients/trackerrms';
import { TrackerRMSAuthClient } from './clients/trackerrms-auth';
import { mapDealToOpportunity } from './mappers/deal-to-opportunity';
import { HubSpotWebhookEvent } from './types';
import { logger } from './utils/logger';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'HUBSPOT_ACCESS_TOKEN',
  'TRACKERRMS_BASE_URL',
  'TRACKERRMS_CLIENT_ID',
  'TRACKERRMS_CLIENT_SECRET',
  'TRACKERRMS_TOKEN_URL',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    logger.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

// Initialize clients
const hubspotClient = new HubSpotClient(process.env.HUBSPOT_ACCESS_TOKEN!);
const trackerAuthClient = new TrackerRMSAuthClient(
  process.env.TRACKERRMS_TOKEN_URL!,
  process.env.TRACKERRMS_CLIENT_ID!,
  process.env.TRACKERRMS_CLIENT_SECRET!
);
const trackerClient = new TrackerRMSClient(
  process.env.TRACKERRMS_BASE_URL!,
  trackerAuthClient
);

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info('Incoming request', {
    method: req.method,
    path: req.path,
    ip: req.ip,
  });
  next();
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// HubSpot webhook endpoint
app.post('/webhook/hubspot', async (req: Request, res: Response) => {
  try {
    const events: HubSpotWebhookEvent[] = req.body;

    logger.info('Received HubSpot webhook', {
      eventCount: events.length,
    });

    // Acknowledge receipt immediately
    res.status(200).json({ received: true });

    // Process events asynchronously
    for (const event of events) {
      processWebhookEvent(event).catch((error) => {
        logger.error('Error processing webhook event', {
          eventId: event.eventId,
          error,
        });
      });
    }
  } catch (error) {
    logger.error('Error handling webhook request', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Process individual webhook event
async function processWebhookEvent(event: HubSpotWebhookEvent): Promise<void> {
  try {
    logger.info('Processing webhook event', {
      eventId: event.eventId,
      objectId: event.objectId,
      subscriptionType: event.subscriptionType,
    });

    // Only process deal.propertyChange events
    if (event.subscriptionType !== 'deal.propertyChange') {
      logger.info('Skipping non-deal event', { subscriptionType: event.subscriptionType });
      return;
    }

    // Check if this is a deal stage change to "Closed Won"
    if (event.propertyName !== 'dealstage') {
      logger.info('Skipping non-dealstage property change', { propertyName: event.propertyName });
      return;
    }

    // Fetch the deal details
    const deal = await hubspotClient.getDeal(event.objectId.toString());

    // Check if deal stage is "closedwon" (case-insensitive check)
    const dealStage = deal.properties.dealstage?.toLowerCase();
    if (!dealStage || !dealStage.includes('closedwon')) {
      logger.info('Deal stage is not Closed Won, skipping', {
        dealId: deal.id,
        dealStage: deal.properties.dealstage,
      });
      return;
    }

    logger.info('Deal is Closed Won, processing sync', {
      dealId: deal.id,
      dealName: deal.properties.dealname,
    });

    // Fetch associated company and contacts
    let company;
    const contacts = [];

    if (deal.associations?.companies?.results?.[0]) {
      try {
        company = await hubspotClient.getCompany(deal.associations.companies.results[0].id);
      } catch (error) {
        logger.warn('Failed to fetch associated company', { error });
      }
    }

    if (deal.associations?.contacts?.results) {
      for (const contactAssoc of deal.associations.contacts.results) {
        try {
          const contact = await hubspotClient.getContact(contactAssoc.id);
          contacts.push(contact);
        } catch (error) {
          logger.warn('Failed to fetch associated contact', { contactId: contactAssoc.id, error });
        }
      }
    }

    // Map to TrackerRMS Opportunity
    const opportunity = mapDealToOpportunity(deal, company, contacts);

    // Create opportunity in TrackerRMS
    const createdOpportunity = await trackerClient.createOpportunity(opportunity);

    logger.info('Successfully created TrackerRMS opportunity', {
      dealId: deal.id,
      opportunityId: createdOpportunity.Id,
    });

    // Store TrackerRMS Opportunity ID back in HubSpot
    await hubspotClient.updateDeal(deal.id, {
      trackerrms_opportunity_id: createdOpportunity.Id,
    });

    logger.info('Successfully updated HubSpot deal with TrackerRMS ID', {
      dealId: deal.id,
      opportunityId: createdOpportunity.Id,
    });
  } catch (error) {
    logger.error('Failed to process webhook event', {
      eventId: event.eventId,
      error,
    });
    throw error;
  }
}

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error('Unhandled error', { error: err });
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Server started on port ${PORT}`, {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: PORT,
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

import axios, { AxiosInstance } from 'axios';
import { HubSpotDeal, HubSpotCompany, HubSpotContact } from '../types';
import { logger } from '../utils/logger';

export class HubSpotClient {
  private client: AxiosInstance;
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
    this.client = axios.create({
      baseURL: 'https://api.hubapi.com',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async getDeal(dealId: string): Promise<HubSpotDeal> {
    try {
      logger.info('Fetching deal from HubSpot', { dealId });
      const response = await this.client.get(
        `/crm/v3/objects/deals/${dealId}`,
        {
          params: {
            properties: 'dealname,dealstage,amount,closedate,pipeline,description',
            associations: 'companies,contacts',
          },
        }
      );
      logger.info('Successfully fetched deal from HubSpot', { dealId });
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch deal from HubSpot', { dealId, error });
      throw error;
    }
  }

  async getCompany(companyId: string): Promise<HubSpotCompany> {
    try {
      logger.info('Fetching company from HubSpot', { companyId });
      const response = await this.client.get(
        `/crm/v3/objects/companies/${companyId}`,
        {
          params: {
            properties: 'name,domain,industry,phone,city,state,country',
          },
        }
      );
      logger.info('Successfully fetched company from HubSpot', { companyId });
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch company from HubSpot', { companyId, error });
      throw error;
    }
  }

  async getContact(contactId: string): Promise<HubSpotContact> {
    try {
      logger.info('Fetching contact from HubSpot', { contactId });
      const response = await this.client.get(
        `/crm/v3/objects/contacts/${contactId}`,
        {
          params: {
            properties: 'firstname,lastname,email,phone,jobtitle',
          },
        }
      );
      logger.info('Successfully fetched contact from HubSpot', { contactId });
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch contact from HubSpot', { contactId, error });
      throw error;
    }
  }

  async updateDeal(dealId: string, properties: Record<string, string | number>): Promise<void> {
    try {
      logger.info('Updating deal in HubSpot', { dealId, properties });
      await this.client.patch(
        `/crm/v3/objects/deals/${dealId}`,
        { properties }
      );
      logger.info('Successfully updated deal in HubSpot', { dealId });
    } catch (error) {
      logger.error('Failed to update deal in HubSpot', { dealId, error });
      throw error;
    }
  }
}

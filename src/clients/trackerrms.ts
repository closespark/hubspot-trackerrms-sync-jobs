import axios, { AxiosInstance } from 'axios';
import { TrackerRMSOpportunity, TrackerRMSOpportunityResponse } from '../types';
import { TrackerRMSAuthClient } from './trackerrms-auth';
import { logger } from '../utils/logger';

export class TrackerRMSClient {
  private client: AxiosInstance;
  private authClient: TrackerRMSAuthClient;
  private baseURL: string;

  constructor(baseURL: string, authClient: TrackerRMSAuthClient) {
    this.baseURL = baseURL;
    this.authClient = authClient;
    this.client = axios.create({
      baseURL: baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async createOpportunity(opportunity: TrackerRMSOpportunity): Promise<TrackerRMSOpportunityResponse> {
    try {
      const token = await this.authClient.getAccessToken();
      
      logger.info('Creating opportunity in TrackerRMS', { 
        opportunityName: opportunity.Name 
      });

      const response = await this.client.post<TrackerRMSOpportunityResponse>(
        '/api/v1/Opportunity',
        opportunity,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      logger.info('Successfully created opportunity in TrackerRMS', {
        opportunityId: response.data.Id,
        opportunityName: response.data.Name,
      });

      return response.data;
    } catch (error) {
      logger.error('Failed to create opportunity in TrackerRMS', { 
        error,
        opportunityName: opportunity.Name 
      });
      throw error;
    }
  }
}

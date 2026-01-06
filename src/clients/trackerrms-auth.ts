import axios from 'axios';
import { TrackerRMSAuthTokenResponse } from '../types';
import { logger } from '../utils/logger';

export class TrackerRMSAuthClient {
  private tokenUrl: string;
  private clientId: string;
  private clientSecret: string;
  private cachedToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor(tokenUrl: string, clientId: string, clientSecret: string) {
    this.tokenUrl = tokenUrl;
    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }

  async getAccessToken(): Promise<string> {
    // Return cached token if still valid (with 5 minute buffer)
    if (this.cachedToken && Date.now() < this.tokenExpiry - 300000) {
      logger.info('Using cached TrackerRMS access token');
      return this.cachedToken;
    }

    try {
      logger.info('Requesting new TrackerRMS access token');
      const response = await axios.post<TrackerRMSAuthTokenResponse>(
        this.tokenUrl,
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret,
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      this.cachedToken = response.data.access_token;
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000;
      
      logger.info('Successfully obtained TrackerRMS access token', {
        expiresIn: response.data.expires_in,
      });

      return this.cachedToken;
    } catch (error) {
      logger.error('Failed to obtain TrackerRMS access token', { error });
      throw error;
    }
  }

  clearCache(): void {
    this.cachedToken = null;
    this.tokenExpiry = 0;
  }
}

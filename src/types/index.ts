// HubSpot Types
export interface HubSpotWebhookEvent {
  objectId: number;
  propertyName?: string;
  propertyValue?: string;
  changeSource?: string;
  eventId: number;
  subscriptionId: number;
  portalId: number;
  appId: number;
  occurredAt: number;
  subscriptionType: string;
  attemptNumber: number;
}

export interface HubSpotDeal {
  id: string;
  properties: {
    dealname: string;
    dealstage: string;
    amount?: string;
    closedate?: string;
    pipeline?: string;
    description?: string;
    [key: string]: string | undefined;
  };
  associations?: {
    companies?: { results: Array<{ id: string }> };
    contacts?: { results: Array<{ id: string }> };
  };
}

export interface HubSpotCompany {
  id: string;
  properties: {
    name: string;
    domain?: string;
    industry?: string;
    phone?: string;
    city?: string;
    state?: string;
    country?: string;
    [key: string]: string | undefined;
  };
}

export interface HubSpotContact {
  id: string;
  properties: {
    firstname?: string;
    lastname?: string;
    email?: string;
    phone?: string;
    jobtitle?: string;
    [key: string]: string | undefined;
  };
}

// TrackerRMS Types
export interface TrackerRMSOpportunity {
  Name: string;
  Value?: number;
  CloseDate?: string;
  Description?: string;
  CompanyId?: string;
  ContactIds?: string[];
  Stage?: string;
  HubSpotDealId?: string;
  [key: string]: string | number | string[] | undefined;
}

export interface TrackerRMSOpportunityResponse {
  Id: string;
  Name: string;
  [key: string]: string | number | undefined;
}

export interface TrackerRMSAuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

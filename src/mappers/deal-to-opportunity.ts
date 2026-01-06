import { HubSpotDeal, HubSpotCompany, HubSpotContact, TrackerRMSOpportunity } from '../types';
import { logger } from '../utils/logger';

export function mapDealToOpportunity(
  deal: HubSpotDeal,
  company?: HubSpotCompany,
  contacts?: HubSpotContact[]
): TrackerRMSOpportunity {
  logger.info('Mapping HubSpot Deal to TrackerRMS Opportunity', {
    dealId: deal.id,
    dealName: deal.properties.dealname,
  });

  const opportunity: TrackerRMSOpportunity = {
    Name: deal.properties.dealname || 'Untitled Opportunity',
    HubSpotDealId: deal.id,
  };

  // Map deal amount
  if (deal.properties.amount) {
    opportunity.Value = parseFloat(deal.properties.amount);
  }

  // Map close date
  if (deal.properties.closedate) {
    opportunity.CloseDate = deal.properties.closedate;
  }

  // Map description
  if (deal.properties.description) {
    opportunity.Description = deal.properties.description;
  }

  // Map deal stage
  if (deal.properties.dealstage) {
    opportunity.Stage = deal.properties.dealstage;
  }

  // Map company
  if (company) {
    // Store company name and details in description if needed
    const companyInfo = `Company: ${company.properties.name}`;
    if (opportunity.Description) {
      opportunity.Description += `\n\n${companyInfo}`;
    } else {
      opportunity.Description = companyInfo;
    }
    
    // If TrackerRMS supports CompanyId, you would set it here
    // opportunity.CompanyId = company.id;
  }

  // Map contacts
  if (contacts && contacts.length > 0) {
    const contactNames = contacts
      .map(c => {
        const firstName = c.properties.firstname || '';
        const lastName = c.properties.lastname || '';
        const email = c.properties.email || '';
        return `${firstName} ${lastName} (${email})`.trim();
      })
      .filter(name => name.length > 0);

    if (contactNames.length > 0) {
      const contactInfo = `Contacts:\n${contactNames.join('\n')}`;
      if (opportunity.Description) {
        opportunity.Description += `\n\n${contactInfo}`;
      } else {
        opportunity.Description = contactInfo;
      }
    }

    // If TrackerRMS supports ContactIds array, you would set it here
    // opportunity.ContactIds = contacts.map(c => c.id);
  }

  logger.info('Successfully mapped Deal to Opportunity', {
    dealId: deal.id,
    opportunityName: opportunity.Name,
  });

  return opportunity;
}

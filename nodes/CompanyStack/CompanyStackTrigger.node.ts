import type { IDataObject, INodeExecutionData, INodeType, INodeTypeDescription, IPollFunctions } from 'n8n-workflow';

export class CompanyStackTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'CompanyStack Trigger',
    name: 'companyStackTrigger',
    icon: 'file:companystack.svg',
    group: ['trigger'],
    version: 1,
    subtitle: '={{$parameter["event"]}}',
    description:
      'Starts a workflow when monitored UK companies file accounts, change directors, register charges, enter insolvency, or match your SIC/postcode filters.',
    defaults: {
      name: 'CompanyStack Trigger',
    },
    inputs: [],
    outputs: ['main'],
    credentials: [
      {
        name: 'companyStackApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Event Scope',
        name: 'event',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'All Filtered UK Company Changes',
            value: 'changes',
            description: 'Trigger on Companies House filings, status changes, director updates, charges, or new incorporations',
          },
          {
            name: 'My Monitored Watchlist Changes',
            value: 'watchlist',
            description: 'Trigger only on changes for companies in your CompanyStack watchlist',
          },
        ],
        default: 'watchlist',
      },
      {
        displayName: 'Change Types',
        name: 'types',
        type: 'string',
        default: '',
        placeholder: 'company_created,accounts_filed,officer_change',
        description: 'Optional comma-separated change types to filter on (leave empty for all change types)',
      },
      {
        displayName: 'Company Numbers',
        name: 'companies',
        type: 'string',
        default: '',
        placeholder: '00445790,00000006',
        description: 'Optional comma-separated UK company numbers to watch',
        displayOptions: { show: { event: ['changes'] } },
      },
      {
        displayName: 'SIC Codes',
        name: 'sic',
        type: 'string',
        default: '',
        placeholder: '62012,62020',
        description: 'Optional comma-separated SIC codes or prefixes to filter changes by sector',
        displayOptions: { show: { event: ['changes'] } },
      },
      {
        displayName: 'Postcodes',
        name: 'postcode',
        type: 'string',
        default: '',
        placeholder: 'EC2,SW1A',
        description: 'Optional comma-separated UK postcode prefixes to filter changes by area',
        displayOptions: { show: { event: ['changes'] } },
      },
      {
        displayName: 'Max Events Per Poll',
        name: 'limit',
        type: 'number',
        typeOptions: { minValue: 1, maxValue: 500 },
        default: 100,
        description: 'Maximum number of change events to fetch on each poll',
      },
    ],
  };

  async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
    const creds = await this.getCredentials('companyStackApi');
    const baseUrl = String(creds.baseUrl || 'https://api.companystack.co.uk').replace(/\/+$/, '');
    const staticData = this.getWorkflowStaticData('node');
    const event = String(this.getNodeParameter('event', 'watchlist'));
    const limit = Number(this.getNodeParameter('limit', 100)) || 100;
    const types = String(this.getNodeParameter('types', '')).trim();
    const companies = event === 'changes' ? String(this.getNodeParameter('companies', '')).trim() : '';
    const sic = event === 'changes' ? String(this.getNodeParameter('sic', '')).trim() : '';
    const postcode = event === 'changes' ? String(this.getNodeParameter('postcode', '')).trim() : '';

    const headers = {
      Accept: 'application/json',
      'X-CompanyStack-Client': 'n8n-nodes-companystack/1.1.0',
    };

    // First automated poll seeds the cursor at current head so we only emit new events going forward;
    // manual test runs fetch recent events from the last 24 hours so users immediately see sample output.
    const isManual = this.getMode() === 'manual';
    if (!staticData.cursor && !isManual) {
      const head = (await this.helpers.httpRequestWithAuthentication('companyStackApi', {
        method: 'GET',
        url: `${baseUrl}/changes/cursor`,
        headers,
        json: true,
      })) as { cursor?: string };
      if (head?.cursor) {
        staticData.cursor = head.cursor;
      }
      return null;
    }

    const qs: IDataObject = { limit };
    if (staticData.cursor && !isManual) {
      qs.cursor = staticData.cursor;
    } else {
      qs.since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    }
    if (event === 'watchlist') qs.watchlist = 'true';
    if (types) qs.types = types;
    if (companies) qs.companies = companies;
    if (sic) qs.sic = sic;
    if (postcode) qs.postcode = postcode;

    const response = (await this.helpers.httpRequestWithAuthentication('companyStackApi', {
      method: 'GET',
      url: `${baseUrl}/changes`,
      qs,
      headers,
      json: true,
    })) as { items?: IDataObject[]; changes?: IDataObject[]; next_cursor?: string; cursor?: string };

    const nextCursor = response?.next_cursor || response?.cursor;
    if (nextCursor && !isManual) {
      staticData.cursor = nextCursor;
    }

    const items = Array.isArray(response?.items)
      ? response.items
      : Array.isArray(response?.changes)
        ? response.changes
        : [];

    if (items.length === 0) return null;
    return [this.helpers.returnJsonArray(items)];
  }
}

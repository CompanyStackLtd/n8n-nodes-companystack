import {
  NodeConnectionTypes,
  type INodeType,
  type INodeTypeDescription,
} from 'n8n-workflow';

export class CompanyStack implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'CompanyStack',
    name: 'companyStack',
    icon: {
      light: 'file:companystack.svg',
      dark: 'file:companystack.dark.svg',
    },
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description:
      'UK company intelligence, Companies House profiles, parsed financials, health scores, ownership trees, HM Land Registry properties, prospects, KYB, sanctions, and monitored lists.',
    defaults: {
      name: 'CompanyStack',
    },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    usableAsTool: true,
    credentials: [
      {
        name: 'companyStackApi',
        required: true,
      },
    ],
    requestDefaults: {
      baseURL: '={{$credentials.baseUrl}}',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-CompanyStack-Client': 'n8n-nodes-companystack/1.2.0',
      },
    },
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'Company', value: 'company' },
          { name: 'Enrichment', value: 'enrichment' },
          { name: 'Intelligence', value: 'intelligence' },
          { name: 'List', value: 'lists' },
          { name: 'Live Register', value: 'liveRegister' },
          { name: 'Officer', value: 'officers' },
          { name: 'Prospect', value: 'prospects' },
        ],
        default: 'company',
      },

      // ── Company operations (10, alphabetized) ─────────────────────────
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['company'] } },
        options: [
          {
            name: 'Autocomplete',
            value: 'autocomplete',
            action: 'Autocomplete company names',
            description: 'Fast fuzzy autocomplete across 5M+ UK companies when you only have a partial name',
            routing: { request: { method: 'GET', url: '/company/autocomplete' } },
          },
          {
            name: 'Bulk Lookup',
            value: 'bulkLookup',
            action: 'Look up multiple companies in one request',
            description: 'Fetch up to 100 UK company profiles in a single API call',
            routing: { request: { method: 'POST', url: '/company/bulk' } },
          },
          {
            name: 'Get Group Structure',
            value: 'getGroupStructure',
            action: 'Get parent and subsidiary ownership tree',
            description: 'Return corporate ownership nodes and control edges',
            routing: {
              request: {
                method: 'GET',
                url: '=/company/{{encodeURIComponent($parameter.companyNumber.trim())}}/group-structure',
              },
            },
          },
          {
            name: 'Get Identifiers',
            value: 'getIdentifiers',
            action: 'Get official entity identifiers',
            description: 'Fetch GLEIF Legal Entity Identifier (LEI), ISINs, and regulatory identifiers',
            routing: {
              request: {
                method: 'GET',
                url: '=/company/{{encodeURIComponent($parameter.companyNumber.trim())}}/identifiers',
              },
            },
          },
          {
            name: 'Get Payment Risk',
            value: 'getPaymentRisk',
            action: 'Get payment risk signals',
            description: 'Check creditworthiness, late-filing patterns, charges, and payment risk signals',
            routing: {
              request: {
                method: 'GET',
                url: '=/company/{{encodeURIComponent($parameter.companyNumber.trim())}}/payment-risk',
              },
            },
          },
          {
            name: 'Get Profile',
            value: 'getProfile',
            action: 'Get a company profile',
            description: 'Fetch full company profile, status, SIC codes, address, filing dates, and property count',
            routing: {
              request: {
                method: 'GET',
                url: '=/company/{{encodeURIComponent($parameter.companyNumber.trim())}}',
              },
            },
          },
          {
            name: 'Get Recent Incorporations',
            value: 'getRecentIncorporations',
            action: 'Get recently incorporated companies',
            description: 'Fetch newly incorporated UK companies for B2B outreach and onboarding',
            routing: { request: { method: 'GET', url: '/company/recent' } },
          },
          {
            name: 'Get Website',
            value: 'getWebsite',
            action: 'Get verified company website',
            description: 'Return verified trading website and domain metadata',
            routing: {
              request: {
                method: 'GET',
                url: '=/company/{{encodeURIComponent($parameter.companyNumber.trim())}}/website',
              },
            },
          },
          {
            name: 'Resolve',
            value: 'resolve',
            action: 'Resolve a company',
            description: 'Match a company name, website domain, or postcode to its official UK company number',
            routing: { request: { method: 'POST', url: '/company/resolve' } },
          },
          {
            name: 'Search',
            value: 'search',
            action: 'Search companies',
            description: 'Search across 5M+ UK companies by name, number, or keyword',
            routing: { request: { method: 'GET', url: '/company/search' } },
          },
        ],
        default: 'resolve',
      },

      // ── Enrichment operations (3, alphabetized) ───────────────────────
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['enrichment'] } },
        options: [
          {
            name: 'Get Full Enrichment',
            value: 'getEnrichment',
            action: 'Get full company enrichment',
            description: 'Fetch HM Land Registry property holdings, sanctions, charges, PSCs, and enriched signals',
            routing: {
              request: {
                method: 'GET',
                url: '=/enrichment/company/{{encodeURIComponent($parameter.companyNumber.trim())}}',
              },
            },
          },
          {
            name: 'Get Parsed Accounts',
            value: 'getAccounts',
            action: 'Get parsed financial accounts',
            description: 'Fetch parsed turnover, profit, net assets, cash, and ratios from iXBRL/PDF filings',
            routing: {
              request: {
                method: 'GET',
                url: '=/accounts/{{encodeURIComponent($parameter.companyNumber.trim())}}',
              },
            },
          },
          {
            name: 'Get Shareholders',
            value: 'getShareholders',
            action: 'Get company shareholders',
            description: 'Fetch share classes and individual/corporate shareholders from confirmation statements',
            routing: {
              request: {
                method: 'GET',
                url: '=/company/{{encodeURIComponent($parameter.companyNumber.trim())}}/shareholders',
              },
            },
          },
        ],
        default: 'getEnrichment',
      },

      // ── Intelligence operations (3, alphabetized) ─────────────────────
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['intelligence'] } },
        options: [
          {
            name: 'Get Health Score',
            value: 'getHealthScore',
            action: 'Get company financial and governance health score',
            description: 'Compute 0-100 health score with scored dimensions and risk caps',
            routing: {
              request: {
                method: 'GET',
                url: '=/intelligence/health/{{encodeURIComponent($parameter.companyNumber.trim())}}',
              },
            },
          },
          {
            name: 'Run KYB Check',
            value: 'runKybCheck',
            action: 'Run business compliance check',
            description: 'Execute a full KYB check including status, officers, PSCs, sanctions, and risk flags',
            routing: { request: { method: 'POST', url: '/kyb/check' } },
          },
          {
            name: 'Screen Sanctions',
            value: 'screenSanctions',
            action: 'Screen company against global sanctions lists',
            description: 'Screen company and linked officers/PSCs against UK OFSI, EU, US OFAC, and UN sanctions',
            routing: {
              request: {
                method: 'GET',
                url: '=/sanctions/company/{{encodeURIComponent($parameter.companyNumber.trim())}}',
              },
            },
          },
        ],
        default: 'getHealthScore',
      },

      // ── Officer operations (2, alphabetized) ──────────────────────────
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['officers'] } },
        options: [
          {
            name: 'Get Company Appointments',
            value: 'getCompanyOfficers',
            action: 'Get directors and officers of a company',
            description: 'Fetch active and resigned officers for a UK company',
            routing: {
              request: {
                method: 'GET',
                url: '=/officers/company/{{encodeURIComponent($parameter.companyNumber.trim())}}',
              },
            },
          },
          {
            name: 'Search',
            value: 'searchOfficers',
            action: 'Search company directors and officers',
            description: 'Find directors, secretaries, and LLP members across all UK companies',
            routing: { request: { method: 'GET', url: '/officers/search' } },
          },
        ],
        default: 'searchOfficers',
      },

      // ── Prospect operations (3, alphabetized) ─────────────────────────
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['prospects'] } },
        options: [
          {
            name: 'Find',
            value: 'findProspects',
            action: 'Filter companies for lead generation',
            description: 'Screen 5M+ UK companies by SIC code, postcode, status, and age',
            routing: { request: { method: 'GET', url: '/prospects' } },
          },
          {
            name: 'Get Filing Deadlines',
            value: 'getDeadlines',
            action: 'Get upcoming filing deadlines',
            description: 'Return accounts and confirmation statement deadlines across your monitored companies',
            routing: { request: { method: 'GET', url: '/compliance/deadlines' } },
          },
          {
            name: 'Get Identity Verification',
            value: 'getIdentityVerification',
            action: 'Get director identity verification status',
            description: 'Check Companies House identity verification status for a company and its directors',
            routing: {
              request: {
                method: 'GET',
                url: '=/compliance/identity/{{encodeURIComponent($parameter.companyNumber.trim())}}',
              },
            },
          },
        ],
        default: 'findProspects',
      },

      // ── List operations (3, alphabetized) ─────────────────────────────
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['lists'] } },
        options: [
          {
            name: 'Add Companies',
            value: 'addListItems',
            action: 'Add companies to a monitored list',
            description: 'Add one or more company numbers to a CompanyStack list for ongoing alerts',
            routing: {
              request: {
                method: 'POST',
                url: '=/lists/{{encodeURIComponent(String($parameter.listId).trim())}}/items',
              },
            },
          },
          {
            name: 'Get Alerts',
            value: 'getListAlerts',
            action: 'Get recent alerts for a monitored list',
            description: 'Fetch filing, director, charge, and status alerts for a list',
            routing: {
              request: {
                method: 'GET',
                url: '=/lists/{{encodeURIComponent(String($parameter.listId).trim())}}/alerts',
              },
            },
          },
          {
            name: 'Get Many',
            value: 'getLists',
            action: 'List monitored watchlists and prospect lists',
            description: 'Return all active monitored lists on your account',
            routing: { request: { method: 'GET', url: '/lists' } },
          },
        ],
        default: 'getLists',
      },

      // ── Live Register operations (1) ──────────────────────────────────
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['liveRegister'] } },
        options: [
          {
            name: 'Get Register Bundle',
            value: 'getRegisterBundle',
            action: 'Get live register bundle',
            description: 'Fetch live officers, PSCs, filings, charges, and insolvency records in one call',
            routing: {
              request: {
                method: 'GET',
                url: '=/live/register/{{encodeURIComponent($parameter.companyNumber.trim())}}',
              },
            },
          },
        ],
        default: 'getRegisterBundle',
      },

      // ── Shared parameter: Company Number ──────────────────────────────
      {
        displayName: 'Company Number',
        name: 'companyNumber',
        type: 'string',
        required: true,
        default: '',
        placeholder: '00445790',
        description: '8-character Companies House registration number (e.g. 00445790, SC123456)',
        displayOptions: {
          show: {
            operation: [
              'getProfile',
              'getGroupStructure',
              'getPaymentRisk',
              'getIdentifiers',
              'getWebsite',
              'getEnrichment',
              'getAccounts',
              'getShareholders',
              'getHealthScore',
              'screenSanctions',
              'getCompanyOfficers',
              'getIdentityVerification',
              'getRegisterBundle',
            ],
          },
        },
      },

      // ── Bulk Lookup parameter ─────────────────────────────────────────
      {
        displayName: 'Company Numbers (Comma-Separated)',
        name: 'bulkCompanyNumbers',
        type: 'string',
        required: true,
        default: '',
        placeholder: '00445790,00000006,00102498',
        description: 'Comma-separated list of up to 100 UK company numbers',
        displayOptions: { show: { resource: ['company'], operation: ['bulkLookup'] } },
        routing: {
          send: {
            type: 'body',
            property: 'company_numbers',
            value: '={{$value.split(",").map((s) => s.trim()).filter(Boolean)}}',
          },
        },
      },

      // ── KYB Check parameters ──────────────────────────────────────────
      {
        displayName: 'Company Number',
        name: 'kybCompanyNumber',
        type: 'string',
        required: true,
        default: '',
        placeholder: '00445790',
        description: '8-character UK company number to run KYB compliance screening on',
        displayOptions: { show: { resource: ['intelligence'], operation: ['runKybCheck'] } },
        routing: { send: { type: 'body', property: 'company_number' } },
      },

      // ── Resolve parameters ────────────────────────────────────────────
      {
        displayName: 'Company Name',
        name: 'resolveName',
        type: 'string',
        default: '',
        placeholder: 'Tesco PLC',
        description: 'Company name to match',
        displayOptions: { show: { resource: ['company'], operation: ['resolve'] } },
        routing: { send: { type: 'body', property: 'name' } },
      },
      {
        displayName: 'Website Domain',
        name: 'resolveDomain',
        type: 'string',
        default: '',
        placeholder: 'tesco.com',
        description: 'Optional website domain to improve match confidence',
        displayOptions: { show: { resource: ['company'], operation: ['resolve'] } },
        routing: { send: { type: 'body', property: 'domain' } },
      },
      {
        displayName: 'Postcode',
        name: 'resolvePostcode',
        type: 'string',
        default: '',
        placeholder: 'AL7 1GA',
        description: 'Optional UK postcode to disambiguate similarly named companies',
        displayOptions: { show: { resource: ['company'], operation: ['resolve'] } },
        routing: { send: { type: 'body', property: 'postcode' } },
      },
      {
        displayName: 'Include Full Profile',
        name: 'resolveIncludeProfile',
        type: 'boolean',
        default: true,
        description: 'Whether to return the full UK company profile alongside the matched company number in one call',
        displayOptions: { show: { resource: ['company'], operation: ['resolve'] } },
        routing: { send: { type: 'body', property: 'include_profile' } },
      },

      // ── Search & Officer Search parameters ────────────────────────────
      {
        displayName: 'Query',
        name: 'query',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'Tesco',
        description: 'Name, keyword, or partial registration number',
        displayOptions: { show: { operation: ['autocomplete', 'search', 'searchOfficers'] } },
        routing: { send: { type: 'query', property: 'q' } },
      },
      {
        displayName: 'Limit',
        name: 'limit',
        type: 'number',
        typeOptions: { minValue: 1, maxValue: 100 },
        default: 50,
        description: 'Max number of results to return',
        displayOptions: {
          show: {
            operation: ['autocomplete', 'search', 'searchOfficers', 'getRecentIncorporations', 'findProspects'],
          },
        },
        routing: { send: { type: 'query', property: 'limit' } },
      },
      {
        displayName: 'Status',
        name: 'status',
        type: 'options',
        options: [
          { name: 'Active', value: 'active' },
          { name: 'Administration', value: 'administration' },
          { name: 'Any', value: '' },
          { name: 'Dissolved', value: 'dissolved' },
          { name: 'Liquidation', value: 'liquidation' },
        ],
        default: '',
        description: 'Optional company status filter',
        displayOptions: { show: { operation: ['search', 'findProspects'] } },
        routing: {
          send: {
            type: 'query',
            property: 'status',
            value: '={{$value || undefined}}',
          },
        },
      },

      // ── Prospects filters ─────────────────────────────────────────────
      {
        displayName: 'SIC Code',
        name: 'prospectSic',
        type: 'string',
        default: '',
        placeholder: '62012',
        description: 'Optional 5-digit SIC code or prefix',
        displayOptions: { show: { resource: ['prospects'], operation: ['findProspects'] } },
        routing: { send: { type: 'query', property: 'sic', value: '={{$value || undefined}}' } },
      },
      {
        displayName: 'Postcode Prefix',
        name: 'prospectPostcode',
        type: 'string',
        default: '',
        placeholder: 'EC2',
        description: 'Optional UK postcode prefix (e.g. EC2, SW1, M1)',
        displayOptions: { show: { resource: ['prospects'], operation: ['findProspects'] } },
        routing: { send: { type: 'query', property: 'postcode', value: '={{$value || undefined}}' } },
      },

      // ── Lists parameters ──────────────────────────────────────────────
      {
        displayName: 'List ID',
        name: 'listId',
        type: 'string',
        required: true,
        default: '',
        placeholder: '12',
        description: 'Numeric ID of your CompanyStack list (from List Watchlists)',
        displayOptions: { show: { resource: ['lists'], operation: ['addListItems', 'getListAlerts'] } },
      },
      {
        displayName: 'Company Numbers (Comma-Separated)',
        name: 'listCompanyNumbers',
        type: 'string',
        required: true,
        default: '',
        placeholder: '00445790,00000006',
        description: 'Comma-separated UK company numbers to add to the list',
        displayOptions: { show: { resource: ['lists'], operation: ['addListItems'] } },
        routing: {
          send: {
            type: 'body',
            property: 'company_numbers',
            value: '={{$value.split(",").map((s) => s.trim()).filter(Boolean)}}',
          },
        },
      },
    ],
  };
}

import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class CompanyStackApi implements ICredentialType {
  name = 'companyStackApi';
  displayName = 'CompanyStack API';
  icon = {
    light: 'file:../nodes/CompanyStack/companystack.svg',
    dark: 'file:../nodes/CompanyStack/companystack.dark.svg',
  } as const;
  documentationUrl = 'https://companystack.co.uk/docs';

  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      placeholder: 'cs_live_...',
      description: 'Your CompanyStack API key from https://companystack.co.uk/dashboard/keys',
    },
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://api.companystack.co.uk',
      required: true,
      description: 'CompanyStack API base URL',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl}}',
      url: '/company/00445790',
      method: 'GET',
    },
  };
}

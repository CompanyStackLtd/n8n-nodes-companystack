declare module 'n8n-workflow' {
  export type NodeConnectionType = 'main' | string;
  export const NodeConnectionTypes: { Main: 'main' };

  export interface IAuthenticateGeneric {
    type: 'generic';
    properties: {
      headers?: Record<string, string>;
      qs?: Record<string, string>;
      body?: Record<string, unknown>;
    };
  }

  export interface ICredentialTestRequest {
    request: {
      baseURL?: string;
      url: string;
      method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      headers?: Record<string, string>;
      qs?: Record<string, unknown>;
    };
  }

  export interface INodePropertyOptions {
    name: string;
    value: string;
    action?: string;
    description?: string;
    routing?: {
      request?: {
        method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
        url?: string;
        qs?: Record<string, unknown>;
        body?: Record<string, unknown>;
      };
    };
  }

  export interface INodeProperties {
    displayName: string;
    name: string;
    type: 'string' | 'number' | 'boolean' | 'options' | 'collection' | 'json';
    typeOptions?: {
      password?: boolean;
      minValue?: number;
      maxValue?: number;
    };
    default: unknown;
    required?: boolean;
    noDataExpression?: boolean;
    placeholder?: string;
    description?: string;
    displayOptions?: {
      show?: Record<string, unknown[]>;
      hide?: Record<string, unknown[]>;
    };
    options?: Array<INodePropertyOptions | INodeProperties>;
    routing?: {
      send?: {
        type?: 'query' | 'body' | 'header';
        property?: string;
        value?: string;
      };
    };
  }

  export interface ICredentialType {
    name: string;
    displayName: string;
    icon?: string | { light: string; dark: string };
    documentationUrl?: string;
    properties: INodeProperties[];
    authenticate?: IAuthenticateGeneric;
    test?: ICredentialTestRequest;
  }

  export interface INodeTypeDescription {
    displayName: string;
    name: string;
    icon: string | { light: string; dark: string };
    group: string[];
    version: number;
    subtitle?: string;
    description: string;
    defaults: {
      name: string;
    };
    inputs: NodeConnectionType[];
    outputs: NodeConnectionType[];
    usableAsTool?: boolean;
    credentials?: Array<{
      name: string;
      required?: boolean;
    }>;
    requestDefaults?: {
      baseURL?: string;
      headers?: Record<string, string>;
    };
    properties: INodeProperties[];
  }

  export interface IDataObject {
    [key: string]: unknown;
  }

  export interface INodeExecutionData {
    json: IDataObject;
  }

  export interface IPollFunctions {
    getMode(): 'manual' | 'trigger' | string;
    getNodeParameter(name: string, fallback?: unknown): unknown;
    getWorkflowStaticData(type: 'node' | 'global'): IDataObject;
    getCredentials(type: string): Promise<IDataObject>;
    helpers: {
      httpRequestWithAuthentication(
        credentialType: string,
        options: {
          method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
          url: string;
          qs?: IDataObject;
          headers?: Record<string, string>;
          json?: boolean;
        },
      ): Promise<unknown>;
      returnJsonArray(jsonData: IDataObject | IDataObject[]): INodeExecutionData[];
    };
  }

  export interface INodeType {
    description: INodeTypeDescription;
    poll?(this: IPollFunctions): Promise<INodeExecutionData[][] | null>;
  }
}

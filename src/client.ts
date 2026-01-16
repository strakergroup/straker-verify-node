import type {
  StrakerVerifyConfig,
  GetLanguagesResponse,
  GetKeysResponse,
  GetKeyResponse,
  CreateKeyRequest,
  GetProjectsResponse,
  GetProjectResponse,
  GetProjectWithCostResponse,
  GetProjectWithCostAndTaxResponse,
  CreateProjectResponse,
  CreateProjectOptions,
  CreateHumanVerificationOptions,
  CreateQualityProjectOptions,
  GetSegmentResponse,
  GetTokenBalanceResponse,
  GetWorkflowsResponse,
  GetWorkflowResponse,
  PaginationOptions,
  Language,
  Project,
  APIKey,
  Workflow,
  WorkflowDetail,
  Segment,
  HTTPValidationError,
} from './types';

import {
  StrakerVerifyError,
  AuthenticationError,
  ValidationError,
  NotFoundError,
  RateLimitError,
  TimeoutError,
  NetworkError,
} from './errors';

const DEFAULT_BASE_URL = 'https://api-verify.straker.ai';
const DEFAULT_TIMEOUT = 30000;

/**
 * Straker Verify API Client
 *
 * A TypeScript client for interacting with the Straker Verify API.
 *
 * @example
 * ```typescript
 * import { StrakerVerify } from 'straker-verify';
 *
 * const client = new StrakerVerify({
 *   apiKey: 'your-api-key'
 * });
 *
 * // Get supported languages
 * const languages = await client.getLanguages();
 *
 * // Create a project
 * const project = await client.createProject({
 *   files: [file],
 *   languages: ['language-uuid'],
 *   title: 'My Translation Project'
 * });
 * ```
 */
export class StrakerVerify {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly fetchFn: typeof fetch;

  constructor(config: StrakerVerifyConfig) {
    if (!config.apiKey) {
      throw new Error('API key is required');
    }

    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/$/, '');
    this.timeout = config.timeout || DEFAULT_TIMEOUT;
    this.fetchFn = config.fetch || globalThis.fetch;

    if (!this.fetchFn) {
      throw new Error(
        'fetch is not available. Please provide a fetch implementation or use Node.js 18+.'
      );
    }
  }

  // ==========================================================================
  // Private Methods
  // ==========================================================================

  private async request<T>(
    method: string,
    path: string,
    options: {
      body?: unknown;
      formData?: FormData;
      headers?: Record<string, string>;
      requiresAuth?: boolean;
      params?: Record<string, string | number | undefined>;
    } = {}
  ): Promise<T> {
    const { body, formData, headers = {}, requiresAuth = true, params } = options;

    // Build URL with query parameters
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      });
    }

    // Build headers
    const requestHeaders: Record<string, string> = {
      ...headers,
    };

    if (requiresAuth) {
      requestHeaders['Authorization'] = `Bearer ${this.apiKey}`;
    }

    if (body && !formData) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await this.fetchFn(url.toString(), {
        method,
        headers: requestHeaders,
        body: formData || (body ? JSON.stringify(body) : undefined),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle errors
      if (!response.ok) {
        await this.handleErrorResponse(response);
      }

      // Handle empty responses
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        // Return the response for file downloads
        return response as unknown as T;
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof StrakerVerifyError) {
        throw error;
      }

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new TimeoutError(this.timeout);
        }
        throw new NetworkError(error.message);
      }

      throw new StrakerVerifyError('An unknown error occurred');
    }
  }

  private async handleErrorResponse(response: Response): Promise<never> {
    const status = response.status;

    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = await response.text().catch(() => null);
    }

    switch (status) {
      case 401:
        throw new AuthenticationError();

      case 404:
        throw new NotFoundError('Resource');

      case 422: {
        const validationError = errorBody as HTTPValidationError;
        if (validationError?.detail) {
          throw new ValidationError(validationError.detail);
        }
        throw new StrakerVerifyError('Validation error', status, errorBody);
      }

      case 429: {
        const retryAfter = response.headers.get('retry-after');
        throw new RateLimitError(retryAfter ? parseInt(retryAfter, 10) : undefined);
      }

      default:
        throw new StrakerVerifyError(
          `API error: ${status} ${response.statusText}`,
          status,
          errorBody
        );
    }
  }

  private createFormData(
    files: (File | Blob | Buffer)[],
    fileNames: string[] | undefined,
    additionalFields: Record<string, string | string[] | boolean | undefined>
  ): FormData {
    const formData = new FormData();

    // Add files
    files.forEach((file, index) => {
      const fileName = fileNames?.[index] || `file-${index}`;
      if (file instanceof Blob) {
        formData.append('files', file, fileName);
      } else if (Buffer.isBuffer(file)) {
        // For Node.js Buffer
        const blob = new Blob([file]);
        formData.append('files', blob, fileName);
      } else {
        formData.append('files', file as File);
      }
    });

    // Add other fields
    Object.entries(additionalFields).forEach(([key, value]) => {
      if (value === undefined) return;

      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else if (typeof value === 'boolean') {
        formData.append(key, String(value));
      } else {
        formData.append(key, value);
      }
    });

    return formData;
  }

  // ==========================================================================
  // Languages API
  // ==========================================================================

  /**
   * Get all supported languages
   *
   * Returns a list of all languages supported by Straker Verify.
   * Language objects include UUID, code, and name.
   *
   * @returns Array of supported languages
   *
   * @example
   * ```typescript
   * const languages = await client.getLanguages();
   * console.log(languages);
   * // [{ id: 'uuid', code: 'en', name: 'English' }, ...]
   * ```
   */
  async getLanguages(): Promise<Language[]> {
    const response = await this.request<GetLanguagesResponse>(
      'GET',
      '/languages',
      { requiresAuth: false }
    );
    return response.data;
  }

  /**
   * Find a language by its code
   *
   * @param code - Language code (e.g., 'en', 'es', 'fr')
   * @returns The matching language or undefined
   */
  async findLanguageByCode(code: string): Promise<Language | undefined> {
    const languages = await this.getLanguages();
    return languages.find((lang) => lang.code.toLowerCase() === code.toLowerCase());
  }

  /**
   * Find languages by their codes
   *
   * @param codes - Array of language codes
   * @returns Array of matching languages
   */
  async findLanguagesByCodes(codes: string[]): Promise<Language[]> {
    const languages = await this.getLanguages();
    const lowerCodes = codes.map((c) => c.toLowerCase());
    return languages.filter((lang) =>
      lowerCodes.includes(lang.code.toLowerCase())
    );
  }

  // ==========================================================================
  // API Keys API
  // ==========================================================================

  /**
   * Get all API keys for the authenticated user
   *
   * @returns Array of API keys
   */
  async getApiKeys(): Promise<APIKey[]> {
    const response = await this.request<GetKeysResponse>('GET', '/key');
    return response.api_keys;
  }

  /**
   * Get a specific API key by ID
   *
   * @param keyId - UUID of the API key
   * @returns The API key details
   */
  async getApiKey(keyId: string): Promise<GetKeyResponse> {
    return this.request<GetKeyResponse>('GET', `/key/${keyId}`);
  }

  /**
   * Create a new API key
   *
   * @param options - Key creation options
   * @returns The created API key
   */
  async createApiKey(options: CreateKeyRequest): Promise<GetKeyResponse> {
    return this.request<GetKeyResponse>('POST', '/key', { body: options });
  }

  // ==========================================================================
  // Projects API
  // ==========================================================================

  /**
   * Get all projects for the authenticated user
   *
   * @param options - Pagination options
   * @returns Array of projects
   *
   * @example
   * ```typescript
   * // Get first page of projects
   * const projects = await client.getProjects();
   *
   * // Get specific page
   * const page2 = await client.getProjects({ page: 2, pageSize: 50 });
   * ```
   */
  async getProjects(options: PaginationOptions = {}): Promise<Project[]> {
    const { page = 1, pageSize = 100 } = options;
    const response = await this.request<GetProjectsResponse>('GET', '/project', {
      params: { page, page_size: pageSize },
    });
    return response.data;
  }

  /**
   * Get a specific project by ID
   *
   * @param projectId - UUID of the project
   * @returns The project details with cost information
   *
   * @example
   * ```typescript
   * const project = await client.getProject('project-uuid');
   * console.log(project.data.status);
   * console.log(project.token_cost);
   * ```
   */
  async getProject(
    projectId: string
  ): Promise<GetProjectResponse | GetProjectWithCostResponse | GetProjectWithCostAndTaxResponse> {
    return this.request<GetProjectResponse>('GET', `/project/${projectId}`);
  }

  /**
   * Create a new translation project
   *
   * @param options - Project creation options
   * @returns The created project response
   *
   * @example
   * ```typescript
   * const result = await client.createProject({
   *   files: [new File(['content'], 'document.txt')],
   *   languages: ['spanish-uuid', 'french-uuid'],
   *   title: 'Q4 Marketing Content',
   *   confirmationRequired: true
   * });
   * console.log(result.project_id);
   * ```
   */
  async createProject(options: CreateProjectOptions): Promise<CreateProjectResponse> {
    const formData = this.createFormData(options.files, options.fileNames, {
      languages: options.languages,
      title: options.title,
      workflow_id: options.workflowId,
      confirmation_required: options.confirmationRequired,
      callback_uri: options.callbackUri,
      client_notes: options.clientNotes,
    });

    return this.request<CreateProjectResponse>('POST', '/project', { formData });
  }

  /**
   * Create a human verification project
   *
   * @param options - Project creation options
   * @returns The created project response
   */
  async createHumanVerificationProject(
    options: CreateHumanVerificationOptions
  ): Promise<CreateProjectResponse> {
    const formData = this.createFormData(options.files, options.fileNames, {
      languages: options.languages,
      title: options.title,
      confirmation_required: options.confirmationRequired,
      callback_uri: options.callbackUri,
      client_notes: options.clientNotes,
    });

    return this.request<CreateProjectResponse>('POST', '/project/human-verification', {
      formData,
    });
  }

  /**
   * Create a quality boost project with XLF files
   *
   * @param options - Project creation options
   * @returns The created project response
   */
  async createQualityBoostProject(
    options: CreateQualityProjectOptions
  ): Promise<CreateProjectResponse> {
    const formData = this.createFormData(options.files, options.fileNames, {
      language: options.language,
      title: options.title,
      confirmation_required: options.confirmationRequired,
      callback_uri: options.callbackUri,
      client_notes: options.clientNotes,
    });

    return this.request<CreateProjectResponse>('POST', '/project/quality-boost', {
      formData,
    });
  }

  /**
   * Create a quality evaluation project with XLF files
   *
   * @param options - Project creation options
   * @returns The created project response
   */
  async createQualityEvaluationProject(
    options: CreateQualityProjectOptions
  ): Promise<CreateProjectResponse> {
    const formData = this.createFormData(options.files, options.fileNames, {
      language: options.language,
      title: options.title,
      confirmation_required: options.confirmationRequired,
      callback_uri: options.callbackUri,
      client_notes: options.clientNotes,
    });

    return this.request<CreateProjectResponse>('POST', '/project/quality-evaluation', {
      formData,
    });
  }

  /**
   * Confirm a project to proceed with processing
   *
   * Projects created with `confirmationRequired: true` must be confirmed
   * before they will be processed.
   *
   * @param projectId - UUID of the project to confirm
   *
   * @example
   * ```typescript
   * // Create project with confirmation required
   * const { project_id } = await client.createProject({
   *   files: [file],
   *   languages: ['spanish-uuid'],
   *   title: 'My Project',
   *   confirmationRequired: true
   * });
   *
   * // Check cost before confirming
   * const project = await client.getProject(project_id);
   * console.log('Token cost:', project.token_cost);
   *
   * // Confirm to proceed
   * await client.confirmProject(project_id);
   * ```
   */
  async confirmProject(projectId: string): Promise<void> {
    const formData = new URLSearchParams();
    formData.append('project_id', projectId);

    await this.request<void>('POST', '/project/confirm', {
      body: formData.toString(),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  }

  /**
   * Get segments for a specific file and language in a project
   *
   * @param projectId - UUID of the project
   * @param fileId - UUID of the file
   * @param languageId - UUID of the language
   * @param options - Pagination options
   * @returns Segments for the file/language combination
   */
  async getProjectSegments(
    projectId: string,
    fileId: string,
    languageId: string,
    options: PaginationOptions = {}
  ): Promise<Segment[]> {
    const { page = 1, pageSize = 100 } = options;
    const response = await this.request<GetSegmentResponse>(
      'GET',
      `/project/${projectId}/segments/${fileId}/${languageId}`,
      { params: { page, page_size: pageSize } }
    );
    return response.segments;
  }

  // ==========================================================================
  // Files API
  // ==========================================================================

  /**
   * Download a file from a project
   *
   * @param fileId - UUID of the file to download
   * @returns The file as a Response object (use .blob() or .arrayBuffer() to get content)
   *
   * @example
   * ```typescript
   * const response = await client.downloadFile('file-uuid');
   * const blob = await response.blob();
   * // Save blob to disk or process as needed
   * ```
   */
  async downloadFile(fileId: string): Promise<Response> {
    return this.request<Response>('GET', `/file/${fileId}`);
  }

  // ==========================================================================
  // User API
  // ==========================================================================

  /**
   * Get the current token balance
   *
   * @returns The token balance
   *
   * @example
   * ```typescript
   * const balance = await client.getTokenBalance();
   * console.log(`You have ${balance} tokens remaining`);
   * ```
   */
  async getTokenBalance(): Promise<number> {
    const response = await this.request<GetTokenBalanceResponse>('GET', '/user/balance');
    return response.balance;
  }

  // ==========================================================================
  // Workflows API
  // ==========================================================================

  /**
   * Get all available workflows
   *
   * @returns Array of workflows
   */
  async getWorkflows(): Promise<Workflow[]> {
    const response = await this.request<GetWorkflowsResponse>('GET', '/workflow');
    return response.workflows;
  }

  /**
   * Get a specific workflow by ID
   *
   * @param workflowId - UUID of the workflow
   * @returns The workflow details including actions
   */
  async getWorkflow(workflowId: string): Promise<WorkflowDetail> {
    const response = await this.request<GetWorkflowResponse>(
      'GET',
      `/workflow/${workflowId}`
    );
    return response.workflow;
  }

  // ==========================================================================
  // Utility Methods
  // ==========================================================================

  /**
   * Wait for a project to reach a specific status
   *
   * @param projectId - UUID of the project
   * @param targetStatuses - Array of statuses to wait for
   * @param options - Polling options
   * @returns The project when it reaches the target status
   *
   * @example
   * ```typescript
   * // Wait for project to complete
   * const project = await client.waitForProject(projectId, ['completed']);
   *
   * // Wait with custom options
   * const project = await client.waitForProject(projectId, ['completed', 'error'], {
   *   pollInterval: 10000,
   *   timeout: 300000
   * });
   * ```
   */
  async waitForProject(
    projectId: string,
    targetStatuses: string[] = ['completed'],
    options: { pollInterval?: number; timeout?: number } = {}
  ): Promise<Project> {
    const { pollInterval = 5000, timeout = 600000 } = options;
    const startTime = Date.now();

    while (true) {
      const response = await this.getProject(projectId);
      const project = response.data;

      if (targetStatuses.includes(project.status)) {
        return project;
      }

      if (project.status === 'error' || project.status === 'cancelled') {
        throw new StrakerVerifyError(
          `Project reached ${project.status} status`,
          undefined,
          project
        );
      }

      if (Date.now() - startTime > timeout) {
        throw new TimeoutError(timeout);
      }

      await new Promise((resolve) => setTimeout(resolve, pollInterval));
    }
  }
}

// Re-export for convenience
export { StrakerVerifyConfig };




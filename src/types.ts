/**
 * Straker Verify API Types
 * Auto-generated from OpenAPI specification
 */

// ============================================================================
// Language Types
// ============================================================================

/**
 * Language model representing a supported language
 */
export interface Language {
  /** Unique identifier (UUID) for the language */
  id: string;
  /** Language code (e.g., 'en', 'es', 'fr') */
  code: string;
  /** Human-readable language name */
  name: string;
}

/**
 * Response from GET /languages endpoint
 */
export interface GetLanguagesResponse {
  data: Language[];
}

// ============================================================================
// API Key Types
// ============================================================================

/**
 * API key schema
 */
export interface APIKey {
  /** Name of the API key */
  name: string;
  /** Optional description */
  description: string | null;
  /** The API key value */
  api_key: string;
}

/**
 * Request body for creating an API key
 */
export interface CreateKeyRequest {
  /** Name for the new API key */
  name: string;
  /** Optional description */
  description?: string;
}

/**
 * Response containing a single API key
 */
export interface GetKeyResponse {
  name: string;
  description: string | null;
  api_key: string;
}

/**
 * Response containing all API keys
 */
export interface GetKeysResponse {
  api_keys: APIKey[];
}

// ============================================================================
// Target Language Types
// ============================================================================

/**
 * Target language in a project
 */
export interface TargetLanguage {
  /** UUID of the language */
  uuid: string;
  /** Language code */
  code: string;
  /** Language label */
  label: string;
  /** Site shortname */
  site_shortname: string;
  /** Full language name */
  name: string;
}

// ============================================================================
// File Types
// ============================================================================

/**
 * Target file in a project
 */
export interface TargetFile {
  /** UUID of the target language */
  language_uuid: string;
  /** Status of the target file */
  status: string;
  /** UUID of the target file */
  target_file_uuid: string;
  /** URL to download the file (readonly) */
  url: string;
}

/**
 * Translation data for a segment
 */
export interface Translation {
  /** Translated text */
  target_text: string;
  /** UUID of the target language */
  target_language_uuid: string;
  /** Whether translation memory was matched */
  matched: boolean;
  /** Quality score (0-100) */
  score: number | null;
  /** Quality assessment */
  quality: string;
}

/**
 * Segment translation data (alternative schema)
 */
export interface SegmentTranslation {
  /** Translated text */
  target_text: string;
  /** UUID of the language */
  language_id: string;
  /** Whether translation memory was matched */
  translation_memory_matched: boolean;
  /** Quality score */
  score: number | null;
  /** Quality assessment */
  quality: string;
}

/**
 * Segment in a project report
 */
export interface ReportSegment {
  /** UUID of the file */
  file_uuid: string;
  /** Source text */
  source_text: string;
  /** Translations keyed by language */
  translations: Record<string, Translation>;
}

/**
 * Project segment for segment endpoint
 */
export interface Segment {
  /** Source text */
  source_text: string;
  /** External ID */
  external_id?: string;
  /** Translation data */
  translation?: SegmentTranslation | null;
}

/**
 * Project report data
 */
export interface ProjectReport {
  /** UUID of the language */
  language_uuid: string;
  /** Industry type */
  industry_type: string;
  /** Word count */
  word_count: number;
  /** Character count */
  char_count: number;
  /** Total word count */
  total_word_count: number;
  /** Total character count */
  total_char_count: number;
  /** Total word count with 100% match */
  total_word_count_100: number;
  /** Total character count with 100% match */
  total_char_count_100: number;
  /** Total word count with no match */
  total_word_count_non: number;
  /** Total character count with no match */
  total_char_count_non: number;
  /** Segments in the report */
  segments: ReportSegment[];
  /** Evaluation reports */
  evaluation_reports: unknown[];
}

/**
 * Source file in a project
 */
export interface SourceFile {
  /** UUID of the file */
  file_uuid: string;
  /** Original filename */
  filename: string;
  /** Report data (if available) */
  report: ProjectReport | null;
  /** Target files for each language */
  target_files: TargetFile[] | null;
  /** URL to download the file (readonly) */
  url: string;
}

// ============================================================================
// Project Types
// ============================================================================

/**
 * Project status values
 */
export type ProjectStatus =
  | 'draft'
  | 'awaiting_confirmation'
  | 'confirmed'
  | 'in_progress'
  | 'processing'
  | 'completed'
  | 'cancelled'
  | 'error';

/**
 * Project data
 */
export interface Project {
  /** UUID of the project */
  uuid: string;
  /** UUID of the client */
  client_uuid: string;
  /** Project title */
  title: string | null;
  /** Current status */
  status: string;
  /** Target languages */
  target_languages: TargetLanguage[];
  /** Source files */
  source_files: SourceFile[];
  /** Whether the project is archived */
  archived: boolean;
  /** Callback URI for webhook notifications */
  callback_uri?: string | null;
  /** Due date */
  due_date?: string | null;
  /** Creation timestamp */
  created_at: string;
  /** Last modification timestamp */
  modified_at: string;
}

/**
 * Options for creating a project
 */
export interface CreateProjectOptions {
  /** Files to upload for translation */
  files: File[] | Blob[] | Buffer[];
  /** File names (required when using Buffer) */
  fileNames?: string[];
  /** Target language UUIDs */
  languages: string[];
  /** Project title */
  title: string;
  /** Workflow UUID (optional) */
  workflowId?: string;
  /** Whether confirmation is required before processing */
  confirmationRequired?: boolean;
  /** Callback URI for webhook notifications */
  callbackUri?: string;
  /** Client notes */
  clientNotes?: string;
}

/**
 * Options for creating a human verification project
 */
export interface CreateHumanVerificationOptions {
  /** Files to upload */
  files: File[] | Blob[] | Buffer[];
  /** File names (required when using Buffer) */
  fileNames?: string[];
  /** Target language UUIDs */
  languages: string[];
  /** Project title */
  title: string;
  /** Whether confirmation is required */
  confirmationRequired?: boolean;
  /** Callback URI */
  callbackUri?: string;
  /** Client notes */
  clientNotes?: string;
}

/**
 * Options for creating a quality boost/evaluation project
 */
export interface CreateQualityProjectOptions {
  /** XLF 1.2 files to upload */
  files: File[] | Blob[] | Buffer[];
  /** File names (required when using Buffer) */
  fileNames?: string[];
  /** Single target language UUID */
  language: string;
  /** Project title */
  title: string;
  /** Whether confirmation is required */
  confirmationRequired?: boolean;
  /** Callback URI */
  callbackUri?: string;
  /** Client notes */
  clientNotes?: string;
}

/**
 * Response from creating a project
 */
export interface CreateProjectResponse {
  /** UUID of the created project */
  project_id: string;
  /** Optional message */
  message?: string | null;
}

/**
 * Response from GET /project endpoint
 */
export interface GetProjectsResponse {
  data: Project[];
}

/**
 * Response from GET /project/{project_id}
 */
export interface GetProjectResponse {
  data: Project;
}

/**
 * Response with token cost included
 */
export interface GetProjectWithCostResponse {
  data: Project;
  /** Token cost for the project */
  token_cost: number;
}

/**
 * Response with cost and tax information
 */
export interface GetProjectWithCostAndTaxResponse {
  data: Project;
  /** Tax rate */
  tax_rate: number;
  /** Tax type */
  tax_type: string;
  /** Tax amount */
  tax_amount: number;
  /** Total cost */
  total_cost: number;
  /** Currency code */
  currency: string;
}

/**
 * Response from GET /project/{project_id}/segments/{file_id}/{language_id}
 */
export interface GetSegmentResponse {
  /** UUID of the file */
  file_id: string;
  /** UUID of the language */
  language_id: string;
  /** Segments */
  segments: Segment[];
}

// ============================================================================
// User Types
// ============================================================================

/**
 * Response from GET /user/balance
 */
export interface GetTokenBalanceResponse {
  /** Current token balance */
  balance: number;
}

// ============================================================================
// Workflow Types
// ============================================================================

/**
 * Workflow action
 */
export interface WorkflowAction {
  /** Action ID */
  id: string;
  /** Action description */
  description: string;
  /** Action options */
  options: Record<string, unknown>;
}

/**
 * Basic workflow info
 */
export interface Workflow {
  /** Workflow UUID */
  id: string;
  /** Workflow name */
  name: string;
  /** Workflow description */
  description: string;
  /** Creation timestamp */
  created_at: string;
  /** Workflow version */
  version?: number;
  /** Whether workflow is active */
  active: boolean;
}

/**
 * Detailed workflow info
 */
export interface WorkflowDetail extends Workflow {
  /** Workflow actions */
  actions: WorkflowAction[];
}

/**
 * Response from GET /workflow
 */
export interface GetWorkflowsResponse {
  workflows: Workflow[];
}

/**
 * Response from GET /workflow/{workflow_id}
 */
export interface GetWorkflowResponse {
  workflow: WorkflowDetail;
}

// ============================================================================
// Error Types
// ============================================================================

/**
 * Validation error detail
 */
export interface ValidationErrorDetail {
  /** Error location */
  loc: (string | number)[];
  /** Error message */
  msg: string;
  /** Error type */
  type: string;
}

/**
 * HTTP Validation Error response
 */
export interface HTTPValidationError {
  detail: ValidationErrorDetail[];
}

// ============================================================================
// Client Configuration Types
// ============================================================================

/**
 * Configuration options for the Straker Verify client
 */
export interface StrakerVerifyConfig {
  /** API key for authentication */
  apiKey: string;
  /** Base URL for the API (defaults to https://api-verify.straker.ai) */
  baseUrl?: string;
  /** Request timeout in milliseconds (defaults to 30000) */
  timeout?: number;
  /** Custom fetch implementation */
  fetch?: typeof fetch;
}

/**
 * Pagination options
 */
export interface PaginationOptions {
  /** Page number (1-indexed) */
  page?: number;
  /** Number of items per page */
  pageSize?: number;
}




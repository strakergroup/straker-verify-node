/**
 * Straker Verify SDK
 *
 * Official Node.js SDK for the Straker Verify API.
 * AI-powered content verification and translation quality evaluation.
 *
 * @packageDocumentation
 */

// Main client
export { StrakerVerify } from './client';

// Error classes
export {
  StrakerVerifyError,
  AuthenticationError,
  ValidationError,
  NotFoundError,
  RateLimitError,
  TimeoutError,
  NetworkError,
  InsufficientBalanceError,
} from './errors';

// Types
export type {
  // Configuration
  StrakerVerifyConfig,
  PaginationOptions,

  // Languages
  Language,
  GetLanguagesResponse,

  // API Keys
  APIKey,
  CreateKeyRequest,
  GetKeyResponse,
  GetKeysResponse,

  // Projects
  Project,
  ProjectStatus,
  CreateProjectOptions,
  CreateHumanVerificationOptions,
  CreateQualityProjectOptions,
  CreateProjectResponse,
  GetProjectsResponse,
  GetProjectResponse,
  GetProjectWithCostResponse,
  GetProjectWithCostAndTaxResponse,

  // Segments
  Segment,
  SegmentTranslation,
  ReportSegment,
  Translation,
  GetSegmentResponse,

  // Files
  SourceFile,
  TargetFile,
  ProjectReport,

  // Languages in projects
  TargetLanguage,

  // User
  GetTokenBalanceResponse,

  // Workflows
  Workflow,
  WorkflowDetail,
  WorkflowAction,
  GetWorkflowsResponse,
  GetWorkflowResponse,

  // Errors
  ValidationErrorDetail,
  HTTPValidationError,
} from './types';




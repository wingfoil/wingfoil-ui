/**
 * WingFoil UI contracts: JSON Schemas of the consumed WingFoil CLI output (`cli/`), of the files
 * read directly from the allow-list (`files/`), of `ui.yaml`, of the HTTP API (with the action
 * descriptor of spec-003, `descriptor.ts`) and of the local state
 * file, and the types matching them (adr-002, spec-001 §5). `matrix.json` holds the supported
 * WingFoil versions, `capabilities.json` the capability table.
 *
 * @packageDocumentation
 */
export type { SafeToolMessage } from './tool-message.js';
export type {
  DirectiveEntry,
  DirectiveFrontmatter,
  DirectivesList,
  DnaAgent,
  DnaMember,
  DnaMethodology,
  DnaModule,
  DnaPaths,
  DnaRole,
  DnaShow,
  DnaTechnology,
  HistoryEntry,
  HistoryOperation,
  MemoryOperation,
  MemoryAdded,
  MemoryHistory,
  MemoryMatch,
  MemoryRejection,
  MemorySearch,
  MemoryTransition,
  Workflow,
  WorkflowDiagnostic,
  WorkflowEntry03,
  WorkflowList,
  WorkflowList02,
  WorkflowList03,
  WorkflowPhase,
} from './cli.js';
export type {
  AmbiguousCandidate,
  AmbiguousIdDetail,
  ApiCapabilities,
  ApiCapability,
  ApiCapabilityReason,
  ApiDirectiveEntry,
  ApiError,
  ApiFixedError,
  ApiToolError,
  ApiCliRefusedError,
  ApiGitRefusedError,
  ApiLocalChangesError,
  FixedRefusalCode,
  ToolRefusalCode,
  ApiRange,
  ApiWingfoilVersion,
  ConfigSection,
  DirectiveDetail,
  DirectiveList,
  DocumentationIndex,
  BranchLabel,
  CopyRef,
  CopyList,
  CopyListItem,
  ElementCopies,
  ElementCopy,
  ElementDetail,
  ElementList,
  ElementRefusalBody,
  FileContent,
  FileTree,
  Identity,
  IdentitySource,
  IdentityView,
  ListedElement,
  ProjectConfig,
  ProjectHeader,
  ProjectHeaderResponse,
  ReadOnlyReason,
  UnavailableProjectHeader,
  RequiredField,
  RoleViewRequest,
  ServerInfo,
} from './api.js';
export type {
  Availability,
  CloneRequest,
  ProjectAddRequest,
  ProjectListItem,
  ProjectListResponse,
  ProjectRefusalBody,
  ProjectRefusalCode,
  ProjectSummaryItem,
  ProjectsSummaryResponse,
  SummaryCompletion,
  SummaryFigure,
  SummaryRequiresYou,
  SummaryUnavailableCode,
} from './projects.js';
export type { Capability, CapabilityTable, SupportMatrix } from './capabilities.js';
export type {
  ActionDescriptor,
  Bucket,
  DescriptorActor,
  DescriptorMember,
  DescriptorRejection,
  DescriptorVerb,
  DescriptorVerbName,
  DisabledReason,
  StateKind,
  Tone,
} from './descriptor.js';
export type {
  AgentEventData,
  RepoEventData,
  ServerEvent,
  ServerEventMap,
  ServerEventName,
  WriteEventData,
} from './events.js';
export type { ElementFrontmatter, MemoryTypeDef, MemoryYaml, StateMachine } from './files.js';
export type { ProjectEntry, StateFile, StateWarning } from './state.js';
export type { ActionLogEntry, UiSettings, UiTheme } from './state.js';
export type { ActorBasis } from './descriptor.js';
export type { ApproveHeld, HoldCondition, HoldReason } from './descriptor.js';
export type {
  MemoryEventEntry,
  MemoryEventsPage,
  Today,
  TodayAction,
  TodayActionRow,
  TodayElement,
  TodayRow,
  TodaySummaryLine,
} from './today.js';
export type {
  ElementDecisionRequest,
  ElementSubmitRequest,
  WriteCommit,
  WritePush,
  WritePushStatus,
  WriteRefusalCode,
  WriteResponse,
} from './writes.js';
export type {
  GitOperation,
  GitRefusalCode,
  GitResponse,
  GitTransportRefusalCode,
  ProjectCondition,
  RepositoryCopy,
  RepositoryStatus,
  RepositorySync,
  SyncError,
  UpdateSyncError,
} from './git.js';
export type { ConsoleAddressFile } from './state.js';
export type { ElementRef, UiCategory, UiConfig, UiConfigStatus, UiOrigin, UiValued } from './ui-config.js';
export type {
  CompletionFigure,
  CompletionReference,
  IteratedFigure,
  MissingReferences,
  OpenDefectsFigure,
  PendingGatesFigure,
  Progress,
  ReadOnlyFigure,
  Shown,
  Unavailable,
} from './progress.js';
export type { PaletteAction, PaletteEntry, PaletteResponse } from './palette.js';
export type { UiConfigPresetRefusalCode, UiConfigPresetRequest, UiConfigPresetResult, UiPresetId } from './writes.js';
export type {
  CoverageFigure,
  ReferenceStatus,
  Traceability,
  TraceabilityElement,
  TraceabilityReference,
  TraceabilityRowFigures,
  TraceabilityScope,
} from './traceability.js';

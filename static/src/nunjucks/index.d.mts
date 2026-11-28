export interface ErrorDefinitionType {
  type: string
  params: Record<string, unknown>
  uri: string
}

export declare function cogsInputValue (value?: unknown): string

export declare function cogsString (value?: unknown): string

export declare function cogsSelectedValues (
  value?: unknown,
  defaultValue?: unknown,
  multiple?: boolean
): string[]

export declare function cogsErrorText (error: ErrorDefinitionType): string

export type CogFilter =
  typeof cogsInputValue |
  typeof cogsString |
  typeof cogsSelectedValues |
  typeof cogsErrorText

/** The synchronous registration method needed from a Nunjucks environment. */
export interface FilterEnvironment {
  addFilter: (name: string, filter: CogFilter) => unknown
}

/** Registers filters on this environment and returns the same instance. */
export declare function registerFilters<T extends FilterEnvironment> (environment: T): T

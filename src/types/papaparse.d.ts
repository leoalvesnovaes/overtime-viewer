declare module 'papaparse' {
  export type ParseError = {
    code: string
    index?: number
    message: string
    row?: number
    type: string
  }

  export type ParseMeta = {
    aborted?: boolean
    cursor?: number
    delimiter: string
    fields?: string[]
    linebreak?: string
    truncated?: boolean
  }

  export type ParseResult<T> = {
    data: T[]
    errors: ParseError[]
    meta: ParseMeta
  }

  export type ParseConfig<T> = {
    complete?: (results: ParseResult<T>, file?: File) => void
    dynamicTyping?: boolean
    error?: (error: Error, file?: File) => void
    header?: boolean
    skipEmptyLines?: boolean | 'greedy'
    transformHeader?: (header: string) => string
  }

  const Papa: {
    parse<T = unknown>(input: File | string, config: ParseConfig<T>): void
  }

  export default Papa
}

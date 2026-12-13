declare module 'sql.js' {
  const init: (options?: { wasmBinary?: Uint8Array }) => Promise<{
    Database: new (bytes?: Uint8Array) => import('./containers.ts').SqlDatabase
  }>
  export default init
}

declare module '*?url&inline' {
  const url: string
  export default url
}

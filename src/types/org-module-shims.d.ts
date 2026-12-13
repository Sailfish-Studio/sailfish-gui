// Temporary shims for organization packages that still expose JavaScript entry
// points. They disappear once every package publishes TypeScript source.
declare module '@sailfish/vm' {
    const VM: new () => unknown;
    export default VM;
}

declare module '*closure/goog/base.js' {
    const goog: unknown;
    export default goog;
}

// font files imported from the installed packages resolve to a local address
declare module '*.woff2' {
  const url: string;
  export default url;
}

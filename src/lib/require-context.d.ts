/** The bundler's `require.context`: every file under a folder that matches. */
declare namespace NodeJS {
  interface Require {
    context(
      directory: string,
      recursive: boolean,
      match: RegExp,
    ): (file: string) => unknown;
  }
}

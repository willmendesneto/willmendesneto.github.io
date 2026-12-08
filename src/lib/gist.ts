/**
 * Gist embeds (docs/CONTENT-PIPELINE.md). A post writes a gist as a paragraph holding only the
 * inline code `gist:<user>/<id>` (optionally `#<file>`), the syntax gatsby-remark-embed-gist used.
 * The build never calls GitHub: `npm run gists` stores each gist in content/.gist-cache/<id>.json,
 * and the remark plugin turns the cached files into code blocks. A gist missing from the cache
 * becomes a link to it, so a deleted gist or an offline fetch never breaks the build.
 */
export interface GistRef {
  user: string;
  id: string;
  file?: string;
}

export interface CachedGist {
  id: string;
  user: string;
  files: { name: string; language: string; content: string }[];
}

const GIST = /^gist:([\w-]+)\/([0-9a-f]+)(?:#(.+))?$/i;

export function parseGistRef(value: string): GistRef | null {
  const match = value.trim().match(GIST);
  if (!match) return null;
  const [, user, id, file] = match;
  return file ? { user, id, file } : { user, id };
}

export function gistUrl(ref: GistRef): string {
  return `https://gist.github.com/${ref.user}/${ref.id}`;
}

/** Prism language id for a gist file name; plain text when the extension is unknown. */
export function languageFor(fileName: string): string {
  const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
  const known: Record<string, string> = {
    js: 'javascript',
    mjs: 'javascript',
    cjs: 'javascript',
    jsx: 'jsx',
    ts: 'typescript',
    tsx: 'tsx',
    json: 'json',
    html: 'html',
    css: 'css',
    scss: 'scss',
    sh: 'bash',
    bash: 'bash',
    zsh: 'bash',
    yml: 'yaml',
    yaml: 'yaml',
    md: 'markdown',
    py: 'python',
    php: 'php',
    rb: 'ruby',
    java: 'java',
    ino: 'cpp',
    c: 'c',
    cpp: 'cpp',
    cs: 'csharp',
    go: 'go',
    swift: 'swift',
    xml: 'xml',
    diff: 'diff',
    dockerfile: 'docker',
  };
  if (fileName.toLowerCase() === 'dockerfile') return 'docker';
  return known[extension] ?? 'text';
}

/** The files of a cached gist to show: one named file, or all of them in gist order. */
export function filesToShow(gist: CachedGist, ref: GistRef): CachedGist['files'] {
  return ref.file ? gist.files.filter((file) => file.name === ref.file) : gist.files;
}

/** Shape of https://api.github.com/gists/<id> that the cache keeps. */
export interface GistApiResponse {
  id: string;
  owner?: { login?: string } | null;
  files: Record<string, { filename: string; content?: string; truncated?: boolean } | null>;
}

export function toCachedGist(response: GistApiResponse, fallbackUser: string): CachedGist {
  const files = Object.values(response.files)
    .filter((file): file is NonNullable<typeof file> => Boolean(file?.content))
    .map((file) => ({
      name: file.filename,
      language: languageFor(file.filename),
      content: file.content ?? '',
    }));
  return { id: response.id, user: response.owner?.login ?? fallbackUser, files };
}

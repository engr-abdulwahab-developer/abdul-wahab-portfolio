/** a link to a home-page section: the bare hash on the home page, "/#id" from any other page */
export function homeHref(hash: string, onHome: boolean): string {
  if (!hash.startsWith('#')) return hash;
  return onHome ? hash : `/${hash}`;
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);

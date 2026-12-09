/// <reference types="vite/client" />

/** the year the site was built, set by vite.config.ts; the footer swaps in the visitor's year after hydration */
declare const __BUILD_YEAR__: number;
/** the month the site was built, YYYY-MM (vite.config.ts): where the career timeline ends */
declare const __BUILD_MONTH__: string;

interface ImportMetaEnv {
  /** formspree | web3forms | custom; empty means the form opens the visitor's email app (see .env.example) */
  readonly VITE_CONTACT_PROVIDER?: string;
  /** the provider's endpoint URL (formspree, custom) */
  readonly VITE_CONTACT_ENDPOINT?: string;
  /** the provider's public access key (web3forms) */
  readonly VITE_CONTACT_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

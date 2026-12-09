import { createElement, memo, type HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLElement> & {
  html: string;
  as?: 'div' | 'p' | 'span';
  [data: `data-${string}`]: string | boolean | undefined;
};

/*
  A host for markup the design kit's scripts rewrite after hydration (UI fragments, a moment's paragraph).
  React writes it once, at render and hydration, and never touches it again: the props never change and the
  memo says so, so the kit's DOM changes can never be undone by a re-render.
*/
export const KitHtml = memo(
  function KitHtml({ html, as = 'div', ...rest }: Props) {
    return createElement(as, { ...rest, dangerouslySetInnerHTML: { __html: html } });
  },
  () => true,
);

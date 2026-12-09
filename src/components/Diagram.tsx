import { memo } from 'react';
import type { DiagramSpec } from '../content/types';

/*
  A kit diagram card (assets/diagrams, diagrams.md): diagram.js draws it from the JSON spec after hydration and
  owns the element's children from then on, so React writes it once and never re-renders it. The label is
  the spec's alt, there from the server render on.
*/
export const Diagram = memo(
  function Diagram({ spec, className = '' }: { spec: DiagramSpec; className?: string }) {
    return (
      <div className={`dg ${className}`.trim()} data-diagram={JSON.stringify(spec)} role="img" aria-label={spec.alt} />
    );
  },
  () => true,
);

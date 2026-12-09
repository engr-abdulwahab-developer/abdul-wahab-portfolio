import { APPROACH } from '../content/profile';
import { KitHtml } from '../components/KitHtml';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/*
  His own sentence (LinkedIn, "My Approach") as the dealt word-highlight moment: the words turn from grey to
  ink as the statement crosses the screen, "force multiplier" to the accent. The moment splits the drawn copy
  into words, so React writes it once (KitHtml) and never again.
  The kit names the split element with aria-label and hides each word span, and a paragraph cannot carry a
  name (screen readers skip it), so the drawn copy is hidden from assistive technology and the same sentence
  is read once from the .sr-only copy beside it, inside the one paragraph.
*/
export function Approach() {
  const html = `${escape(APPROACH.before)}<strong>${escape(APPROACH.strong)}</strong>${escape(APPROACH.after)}`;
  return (
    <section className="section statement" id="approach" data-moment="word-highlight" aria-labelledby="approach-h">
      <div className="wrap">
        <p className="t-label" id="approach-h">
          {APPROACH.label}
        </p>
        <p className="approach__statement">
          <KitHtml as="span" className="mo-wh__text" aria-hidden="true" html={html} />
          <span className="sr-only">
            {APPROACH.before}
            <strong>{APPROACH.strong}</strong>
            {APPROACH.after}
          </span>
        </p>
      </div>
    </section>
  );
}

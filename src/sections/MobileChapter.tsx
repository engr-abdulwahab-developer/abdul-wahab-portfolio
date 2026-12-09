import { MOBILE } from '../content/profile';
import { MOBILE_DIAGRAM } from '../content/projects';
import { Diagram } from '../components/Diagram';

/* Mobile apps (#mobile): the words on the split line, the bowtie diagram on a lit panel beside them. */
export function MobileChapter() {
  return (
    <section className="section" id="mobile" aria-labelledby="mobile-h">
      <div className="wrap grid grid--top">
        <div className="span-5 split-col">
          <div className="section-head">
            <h2 id="mobile-h">{MOBILE.h2}</h2>
            <p>{MOBILE.text}</p>
          </div>
          <a className="link split-col__end" href={MOBILE.link.href}>
            {MOBILE.link.label}
          </a>
        </div>
        <div className="panel split-visual span-6 start-7">
          <Diagram spec={MOBILE_DIAGRAM} />
        </div>
      </div>
    </section>
  );
}

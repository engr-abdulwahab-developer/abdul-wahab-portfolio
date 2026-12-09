import { DEVOPS } from '../content/profile';
import { DEPLOY_TERMINAL } from '../content/fragments';
import { KitHtml } from '../components/KitHtml';
import { IconTile } from '../components/TechIcon';

const DEPLOY_TOOLS = ['ubuntu', 'nginx', 'pm2', 'awss3', 'github'];

/*
  DevOps (#devops) on the surface ground. The dealt line-carries-colour moment turns the page's ground into
  this one along a sage line as the section rises (assets/moments; off on phones and under reduced motion).
  The deploy runs in the kit's terminal-run fragment on a lit panel.
*/
export function DevOps() {
  return (
    <section
      className="section ground-surface"
      id="devops"
      aria-labelledby="devops-h"
      data-moment="line-carries-colour"
      data-moment-opts='{"from":"base"}'
    >
      <div className="wrap grid grid--top">
        <div className="span-5 split-col">
          <div className="section-head">
            <h2 id="devops-h">{DEVOPS.h2}</h2>
            <p>{DEVOPS.text}</p>
          </div>
          <ul className="tool-row split-col__end" aria-label="Deployment tools">
            {DEPLOY_TOOLS.map((id) => (
              <li key={id}>
                <IconTile id={id} size={40} />
              </li>
            ))}
          </ul>
        </div>
        <div className="panel split-visual span-6 start-7">
          <div className="stage">
            <KitHtml className="at-rise fit to-edge" html={DEPLOY_TERMINAL} />
          </div>
        </div>
      </div>
    </section>
  );
}

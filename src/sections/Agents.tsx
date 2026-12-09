import { AGENTS } from '../content/profile';
import { IconTile } from '../components/TechIcon';
import { GlyphTile } from '../components/Glyph';
import { AgentRun } from './AgentRun';

/*
  Agentic AI (#agentic-ai), still on the surface ground the DevOps moment brought in: the head row, then one
  wide lit panel with the agent's run rising out of its foot (x.ai's window), looping in its own section.
*/
export function Agents() {
  return (
    <section className="section ground-surface" id="agentic-ai" aria-labelledby="agents-h">
      <div className="wrap">
        <div className="grid grid--top">
          <h2 id="agents-h" className="span-5">
            {AGENTS.h2}
          </h2>
          <div className="span-6 start-7 stack-5">
            <p className="t-lead">{AGENTS.text}</p>
            <ul className="tool-row" aria-label="AI tools I code with">
              <li title="GitHub Copilot">
                <IconTile id="copilot" size={40} />
                <span className="sr-only">GitHub Copilot</span>
              </li>
              <li title="Replit Agent">
                <IconTile id="replit" size={40} />
                <span className="sr-only">Replit Agent</span>
              </li>
              <li title="LLM agents with tool use">
                <GlyphTile name="bot" size={40} />
                <span className="sr-only">LLM agents with tool use</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="panel agents-panel fill">
          <div className="stage">
            <div className="at-rise fit to-edge">
              <AgentRun />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

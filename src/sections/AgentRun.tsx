import { useEffect, useRef } from 'react';

/*
  An agent's run, drawn in the kit's UI tokens (.ui): the task, four tool calls and the result. It is a
  picture of the kind of agent Abdul builds (LinkedIn: agents that read code, run queries and tests, and
  write the change); the file names and counts are illustrative.

  The server renders the finished picture. After hydration, once the card has been on screen (with motion
  allowed, not on a phone), a GSAP timeline replays the run in a 3.6 s cycle: each call brightens from the
  muted ink (a waiting call keeps 4.5:1, never dimmed further), turns its ring once, then ticks, then the result
  lands and holds. Nothing in it loops on its own (no infinite CSS animation), so
  the 3.6 s cycle is the card's one rhythm; until the timeline is built the finished picture stands.
  The kit's motion layer (data-m-loop) gives it the pause disc and marks it is-m-paused or is-m-off (off
  screen); the timeline follows both. It restarts when a mouse or pen enters it or focus moves into it.
  Phones and reduced motion keep the finished picture.
*/
const STEPS = [
  { tool: 'read_file', arg: 'PayrollController.php', out: '96 lines' },
  { tool: 'run_query', arg: 'EXPLAIN payroll_items', out: 'full scan' },
  { tool: 'write_file', arg: 'add_index migration', out: '+14 lines' },
  { tool: 'run_tests', arg: 'PayrollTest', out: '12 passed' },
];

const CYCLE = 3.6;

export function AgentRun() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(max-width: 639px)').matches;
    if (still) return;

    let disposed = false;
    let cleanup = () => {};

    import('gsap')
      .then(({ gsap }) => {
        if (disposed) return;
        const steps = [...el.querySelectorAll<HTMLElement>('[data-step]')];
        const result = el.querySelector<HTMLElement>('[data-result]')!;
        const state = el.querySelector<HTMLElement>('[data-state]')!;
        const mark = (node: HTMLElement, cls: 'is-wait' | 'is-run' | 'is-done') => {
          node.classList.remove('is-wait', 'is-run', 'is-done');
          node.classList.add(cls);
        };

        // built the first time the card is on screen: until then the server's finished picture stands
        let tl: ReturnType<typeof gsap.timeline> | null = null;
        const build = () => {
          const t = gsap.timeline({ repeat: -1, paused: true });
          t.call(() => {
            steps.forEach((s) => mark(s, 'is-wait'));
            state.textContent = 'Running';
            state.classList.replace('ui-chip--accent', 'ui-chip--plain');
          });
          steps.forEach((step, i) => {
            const at = 0.2 + i * 0.52;
            t.call(() => mark(step, 'is-run'), [], at);
            t.fromTo(
              step.querySelector('.agent-run__spin'),
              { rotate: 0 },
              { rotate: 360, duration: 0.36, ease: 'none' },
              at,
            );
            t.call(() => mark(step, 'is-done'), [], at + 0.36);
          });
          const end = 0.2 + STEPS.length * 0.52;
          t.call(
            () => {
              state.textContent = 'Done';
              state.classList.replace('ui-chip--plain', 'ui-chip--accent');
            },
            [],
            end,
          );
          t.fromTo(result, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, end);
          t.to({}, { duration: CYCLE - end - 0.3 });
          return t;
        };

        // the motion layer's states: paused by the disc, or off screen
        const sync = () => {
          if (!tl) return;
          const hold = el.classList.contains('is-m-paused') || el.classList.contains('is-m-off');
          if (hold) tl.pause();
          else tl.play();
        };
        const seen = new IntersectionObserver((entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          seen.disconnect();
          tl = build();
          sync();
        });
        seen.observe(el);
        const watch = new MutationObserver(sync);
        watch.observe(el, { attributes: true, attributeFilter: ['class'] });
        const restart = (e: Event) => {
          if (!tl) return;
          if (e instanceof PointerEvent && e.pointerType === 'touch') return;
          if (el.classList.contains('is-m-paused')) return;
          if (tl.time() / CYCLE > 0.25) tl.restart();
        };
        const host = el.closest('.panel') ?? el;
        host.addEventListener('pointerenter', restart);
        host.addEventListener('focusin', restart);

        cleanup = () => {
          seen.disconnect();
          watch.disconnect();
          host.removeEventListener('pointerenter', restart);
          host.removeEventListener('focusin', restart);
          tl?.kill();
        };
      })
      .catch((error) => console.error('gsap did not load', error));

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={root}
      className="ui ui-panel agent-run"
      data-m-loop=""
      style={{ ['--m-cycle' as string]: `${CYCLE}s` }}
      role="img"
      aria-label="An agent's run on a slow payroll report: it reads the controller, explains the query, writes an index migration and runs the tests, then hands the change over for review."
    >
      <div className="agent-run__head">
        <span className="ui-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="agent-run__title">Agent run</span>
        <span className="ui-meta">payroll-api</span>
        <span className="ui-spacer" />
        <span className="ui-chip ui-chip--accent" data-state="">
          Done
        </span>
      </div>
      <div className="agent-run__task">
        <span className="agent-run__label">Task</span>
        <span className="agent-run__text">The payroll report is slow. Find the cause and fix it.</span>
      </div>
      <ol className="agent-run__steps">
        {STEPS.map((s) => (
          <li className="agent-run__step is-done" data-step="" key={s.tool}>
            <span className="agent-run__mark" aria-hidden="true">
              <i className="agent-run__spin" />
              <svg viewBox="0 0 16 16">
                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
              </svg>
            </span>
            <span className="agent-run__tool">{s.tool}</span>
            <span className="agent-run__arg">{s.arg}</span>
            <span className="agent-run__out">{s.out}</span>
          </li>
        ))}
      </ol>
      <div className="agent-run__result" data-result="">
        <span className="agent-run__ok" aria-hidden="true">
          <svg viewBox="0 0 16 16">
            <path d="m4.5 8.3 2.4 2.4 4.6-5" />
          </svg>
        </span>
        <b>Ready for review</b>
        <span className="agent-run__dim">1 migration, tests green</span>
      </div>
    </div>
  );
}

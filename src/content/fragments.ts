/*
  The UI pictures on the home page: kit fragments (public/assets/ui/<name>/fragment.html) rewritten with
  the kind of work Abdul's LinkedIn record describes. They are drawings of screens, not records: route names,
  timings and counts here are illustrative and claim nothing (no figure from them is used anywhere as a result).
  ui.js animates them after hydration; React writes them once through <KitHtml> and never re-renders them.
*/

const ICON_SEARCH =
  '<svg class="ui-icon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';
const ICON_ROUTES = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M3 4h10M3 8h10M3 12h6"/></svg>';
const ICON_BRANCH =
  '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="3.5" r="1.5"/><circle cx="5" cy="12.5" r="1.5"/><circle cx="11" cy="5.5" r="1.5"/><path d="M5 5v6M11 7c0 2.6-6 1.8-6 4"/></svg>';
const TICK =
  '<svg class="ui-term__tick" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg>';

type Row = [module: string, tone: number, who: string, endpoint: string, status: 'open' | 'you' | 'done', time: string];

const ROUTES: Row[] = [
  ['HR', 1, 'Employees', 'GET /api/employees', 'open', '84ms'],
  ['HR', 1, 'Leave', 'POST /api/leave-requests', 'open', '112ms'],
  ['ER', 3, 'Invoices', 'GET /api/invoices', 'open', '97ms'],
  ['ER', 3, 'Payments', 'POST /api/stripe/webhook', 'you', '140ms'],
  ['CR', 4, 'Leads', 'PATCH /api/leads/{id}', 'done', '76ms'],
  ['CR', 4, 'Contacts', 'GET /api/contacts', 'done', '69ms'],
  ['HR', 1, 'Attendance', 'GET /api/attendance', 'done', '88ms'],
  ['ER', 3, 'Stock', 'GET /api/stock-items', 'done', '91ms'],
  ['CR', 4, 'Deals', 'POST /api/deals', 'done', '103ms'],
  ['HR', 1, 'Roles', 'GET /api/roles', 'done', '58ms'],
];

const STATUS = { open: ['', 'Queued'], you: [' is-you', 'Review'], done: [' is-done', 'Passed'] } as const;

/** the list pane of the app frame: an API's routes, their tests run one after another */
export const ROUTES_WINDOW = `<div class="ui ui-panel ui-win" data-ui="window" data-open="Queued" data-work="Testing" data-done="Passed">
  <div class="ui-win__bar">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="ui-win__crumb"><img class="ui-brand" src="/assets/icons/laravel.svg" width="14" height="14" alt="" loading="lazy" decoding="async">API <i>/</i> <b>Routes</b></span>
    <span class="ui-spacer"></span>
    <span class="ui-win__search" aria-hidden="true">${ICON_SEARCH}<span class="ui-win__ph">Search</span><span class="ui-kbd">/</span></span>
  </div>
  <div class="ui-win__body">
    <nav class="ui-win__side" aria-hidden="true">
      <span class="ui-win__nav is-on">${ICON_ROUTES}Routes<em>42</em></span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>HRMS<em>18</em></span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>ERP<em>14</em></span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>CRM<em>10</em></span>
      <span class="ui-win__label">Guards</span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>sanctum</span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>admin</span>
    </nav>
    <div class="ui-win__main">
      <div class="ui-win__cols" aria-hidden="true"><span>Resource</span><span>Endpoint</span><span>Tests</span><span>Time</span></div>
      <ul class="ui-win__rows">
${ROUTES.map(
  ([mod, tone, who, endpoint, st, time]) =>
    `        <li class="ui-win__row" data-row><span class="ui-avatar" data-tone="${tone}">${mod}</span><span class="ui-win__who">${who}</span><span class="ui-win__sub">${endpoint}</span><span class="ui-win__st${STATUS[st][0]}" data-st>${STATUS[st][1]}</span><span class="ui-win__age">${time}</span></li>`,
).join('\n')}
      </ul>
    </div>
  </div>
</div>`;

/** the open pane: the controller behind the first route, with the lines that matter marked in turn */
export const CONTROLLER_CODE = `<div class="ui ui-panel ui-code" data-ui="code">
  <div class="ui-code__tabs">
    <span class="ui-code__tab is-on"><i class="ui-code__lang">PHP</i>EmployeeController.php</span>
    <span class="ui-code__tab"><i class="ui-code__lang">PHP</i>api.php</span>
    <span class="ui-spacer"></span>
    <span class="ui-chip ui-chip--plain ui-code__chip" data-code-chip>Sanctum</span>
  </div>
  <pre class="ui-code__pre"><code><span class="ui-code__ln" data-n="14"><span class="k">public function</span> <span class="f">index</span>(Request $request)</span>
<span class="ui-code__ln" data-n="15">{</span>
<span class="ui-code__ln is-mark" data-n="16">    $this-&gt;<span class="f">authorize</span>('viewAny', Employee::<span class="k">class</span>);</span>
<span class="ui-code__ln" data-n="17"> </span>
<span class="ui-code__ln" data-n="18">    <span class="c">// scoped to the signed-in user's company</span></span>
<span class="ui-code__ln" data-n="19">    $employees = Employee::<span class="f">query</span>()</span>
<span class="ui-code__ln" data-n="20" data-note="Loads departments and managers with the list: no N+1 queries.">        -&gt;<span class="f">with</span>(['department', 'manager'])</span>
<span class="ui-code__ln" data-n="21">        -&gt;<span class="f">where</span>('company_id', $request-&gt;<span class="f">user</span>()-&gt;company_id)</span>
<span class="ui-code__ln" data-n="22">        -&gt;<span class="f">latest</span>()</span>
<span class="ui-code__ln" data-n="23" data-note="Sends the list 25 rows a page.">        -&gt;<span class="f">paginate</span>(<span class="n">25</span>);</span>
<span class="ui-code__ln" data-n="24"> </span>
<span class="ui-code__ln" data-n="25">    <span class="k">return</span> EmployeeResource::<span class="f">collection</span>($employees);</span>
<span class="ui-code__ln" data-n="26">}</span>
<span class="ui-code__ln" data-n="27"> </span>
<span class="ui-code__ln" data-n="28"><span class="k">public function</span> <span class="f">store</span>(StoreEmployeeRequest $request)</span>
<span class="ui-code__ln" data-n="29">{</span>
<span class="ui-code__ln" data-n="30">    $employee = Employee::<span class="f">create</span>($request-&gt;<span class="f">validated</span>());</span>
<span class="ui-code__ln" data-n="31"> </span>
<span class="ui-code__ln" data-n="32">    <span class="k">return new</span> EmployeeResource($employee);</span>
<span class="ui-code__ln" data-n="33">}</span></code></pre>
  <div class="ui-code__hint" data-code-hint><span class="ui-dot"></span><span data-code-text>Checks the user's role before any query runs.</span></div>
</div>`;

type Step = [cmd: string, note: string, time: string];
const STEPS: Step[] = [
  ['git pull origin main', '3 commits', '1.1s'],
  ['npm ci --omit=dev', 'API', '9.4s'],
  ['npm run build', 'React app', '6.2s'],
  ['pm2 reload api', 'cluster', '1.3s'],
];

/** the DevOps section: a production deploy on the VPS, run again each cycle */
export const DEPLOY_TERMINAL = `<div class="ui ui-panel ui-term" data-ui="terminal-run">
  <div class="ui-term__head">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="ui-term__title">apps/api</span>
    <span class="ui-meta">ubuntu</span>
    <span class="ui-spacer"></span>
    <span class="ui-chip ui-chip--plain ui-term__branch">${ICON_BRANCH}main</span>
  </div>
  <div class="ui-term__screen" data-term-screen>
    <div class="ui-term__track" data-term-track>
      <div class="ui-term__ln ui-term__cmd"><span class="ui-term__cwd">~/<span class="ui-term__up">apps/</span>api</span><span class="ui-term__sig">$</span><span class="ui-term__typed" data-term-cmd>./deploy.sh production</span></div>
      <div class="ui-term__ln ui-term__meter" data-term-out data-term-meter><span class="ui-term__bar" style="--p:1"><i></i></span><span class="ui-term__count" data-term-count>4 of 4 steps</span></div>
${STEPS.map(
  ([cmd, note, time]) =>
    `      <div class="ui-term__ln ui-term__log" data-term-out data-term-step>${TICK}<span class="ui-term__path">${cmd}</span><span class="ui-term__n">${note}</span><span class="ui-term__t">${time}</span></div>`,
).join('\n')}
      <div class="ui-term__ln ui-term__gap" data-term-out aria-hidden="true"></div>
      <div class="ui-term__ln ui-term__sum" data-term-out><span class="ui-term__key">nginx -t</span><span class="ui-term__val">syntax ok</span><span class="ui-term__dim">(reloaded)</span></div>
      <div class="ui-term__ln ui-term__sum" data-term-out><span class="ui-term__key">Health</span><span class="ui-term__val">200 OK</span><span class="ui-term__dim">(/api/health)</span></div>
      <div class="ui-term__ln ui-term__done" data-term-out data-term-done><span class="ui-term__ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.3 2.4 2.4 4.6-5"/></svg></span><b>Deployed</b><span class="ui-term__dim">in 18.0s</span></div>
      <div class="ui-term__ln ui-term__cmd" data-term-next><span class="ui-term__cwd">~/<span class="ui-term__up">apps/</span>api</span><span class="ui-term__sig">$</span><span class="ui-term__typed"></span><i class="ui-term__caret" aria-hidden="true"></i></div>
    </div>
  </div>
</div>`;

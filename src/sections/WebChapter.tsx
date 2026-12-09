import { WEB } from '../content/profile';
import { CONTROLLER_CODE, ROUTES_WINDOW } from '../content/fragments';
import { KitHtml } from '../components/KitHtml';

/*
  Full-stack web (#expertise): the kit's app-frame (sections-library.md): one app window across the wrap,
  the API's routes beside the controller of the first one. The open pane loops (data-ui-loop); the list
  holds still. role="img" with a label: the window is a picture of a screen, read as one sentence.
*/
export function WebChapter() {
  return (
    <section className="section" id="expertise" aria-labelledby="web-h">
      <div className="wrap">
        <div className="grid grid--top">
          <h2 id="web-h" className="span-5">
            {WEB.h2}
          </h2>
          <div className="span-6 start-7 stack-4">
            <p className="t-lead">{WEB.text}</p>
            <a className="link" href={WEB.link.href}>
              {WEB.link.label}
            </a>
          </div>
        </div>
        <div
          className="ui app fill"
          role="img"
          aria-label="An API's routes in a list, each with its test status, beside the Laravel controller of the employees route: a role check, the list loaded with its relations, and paging."
          data-ui-pause-host=""
        >
          <KitHtml className="app__pane app__pane--list" html={ROUTES_WINDOW} />
          <KitHtml className="app__pane app__pane--open" data-ui-loop="" html={CONTROLLER_CODE} />
        </div>
      </div>
    </section>
  );
}

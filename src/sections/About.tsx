import { ABOUT, PROFILE } from '../content/profile';

/*
  About (#about): who he is in two sentences beside his profile card, a small piece of UI on the page's lit
  ground (cards.md: a fragment on a panel). The card holds the LinkedIn facts that do not fit the role timeline
  (degree, prize, courses), so it is real text for every reader, not a picture of text. Until his portrait is
  supplied (PROFILE.portrait) the card shows his initials where the photograph goes.
*/
export function About() {
  const { card } = ABOUT;
  return (
    <section className="section" id="about" aria-labelledby="about-h">
      <div className="wrap grid grid--top about">
        <div className="span-5 section-head about__text">
          <h2 id="about-h">{ABOUT.h2}</h2>
          <p>{ABOUT.text}</p>
          {ABOUT.more && <p>{ABOUT.more}</p>}
        </div>
        <div className="panel split-visual panel--flow about__visual span-6 start-7">
          <div className="stage">
            <div className="at-center about__at">
              <div className="ui ui-panel profile">
                <div className="profile__top">
                  {PROFILE.portrait ? (
                    <img
                      className="profile__photo"
                      src={PROFILE.portrait.src}
                      width={PROFILE.portrait.width}
                      height={PROFILE.portrait.height}
                      alt={`${PROFILE.name}, portrait`}
                      decoding="async"
                    />
                  ) : (
                    <span className="profile__photo profile__photo--initials" aria-hidden="true">
                      {card.initials}
                    </span>
                  )}
                  <div className="profile__who">
                    <div className="profile__name">{PROFILE.name}</div>
                    <div className="profile__role">
                      {PROFILE.currentTitle} at {PROFILE.currentCompany}
                    </div>
                    <div className="profile__place">{PROFILE.location}</div>
                  </div>
                </div>
                <ul className="profile__rows">
                  {card.rows.map((r) => (
                    <li key={r.name}>
                      <span className="profile__key">{r.name}</span>
                      <span className="profile__value">
                        {r.value}
                        <span className="profile__sub">{r.sub}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

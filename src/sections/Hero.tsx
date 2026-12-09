import { HERO, PROFILE } from '../content/profile';
import { SocialIcon } from '../components/SocialIcon';
import { HeroVisual } from '../three/HeroVisual';

/*
  The dealt product hero (assets/layout/hero-product.html): the head row, then the one object on the stage.
  The object is the 3D stack (src/three); its still poster is the stage's picture, server-rendered, so the
  first paint and every phone, tablet and software-GL browser show it. data-enter: the kit's one entrance.
*/
export function Hero() {
  return (
    <section className="hero hero--product" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text hero__in">
          <div className="hero__head">
            <div>
              <h1 id="hero-h">{HERO.h1}</h1>
              <p className="hero__lead">{HERO.lead}</p>
            </div>
            <div className="btn-row">
              <a className="btn btn--primary" href={HERO.primary.href}>
                {HERO.primary.label}
              </a>
              <a className="btn btn--secondary" href={HERO.secondary.href}>
                {HERO.secondary.label}
              </a>
              <span className="hero-profiles">
                {PROFILE.cv && (
                  <a className="link hero-cv" href={PROFILE.cv.href} download>
                    {PROFILE.cv.label}
                  </a>
                )}
                <a className="hero-profile" href={PROFILE.linkedin} rel="noopener" aria-label="LinkedIn profile">
                  <SocialIcon name="linkedin" />
                </a>
                <a className="hero-profile" href={PROFILE.github} rel="noopener" aria-label="GitHub profile">
                  <SocialIcon name="github" />
                </a>
              </span>
            </div>
          </div>
          <div className="hero__stage stack-stage">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}

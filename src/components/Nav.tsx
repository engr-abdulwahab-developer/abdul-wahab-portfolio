import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { MAIN_ACTION, NAV, SPY_GROUPS } from '../content/site';
import { PROFILE } from '../content/profile';
import { useScrollSpy } from '../hooks/useScrollSpy';
import { homeHref } from '../lib/links';

const SPY_IDS = Object.keys(SPY_GROUPS);

interface Props {
  onHome: boolean;
  /** the nav word of an inner page (aria-current="page") */
  current: string | null;
}

/*
  The dealt nav-centre bar (system.css .nav--centre): the name left, six words in the middle, the one
  button right. From 1023px down the words move into a full-screen sheet behind the menu button, as the
  kit's markup expects (.nav.is-open); React runs the sheet: focus stays inside it, Escape closes it and
  returns focus to the button, a tap on a word closes it. On the home page the word of the section on
  screen carries aria-current="true" and the kit's 2px bar (page CSS mirrors its aria-current="page" rule).
*/
export function Nav({ onHome, current }: Props) {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const spy = useScrollSpy(SPY_IDS, onHome);
  const spyWord = spy ? SPY_GROUPS[spy] : null;

  const close = useCallback((refocus: boolean) => {
    setOpen(false);
    if (refocus) toggle.current?.focus();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('nav-locked', open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
        return;
      }
      if (e.key !== 'Tab' || !header.current) return;
      const items = [...header.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter(
        (el) => el.offsetParent !== null || el === toggle.current,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // the sheet is a phone and tablet layout: widening the window past it closes it
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => wide.matches && close(false);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      document.body.classList.remove('nav-locked');
    };
  }, [open, close]);

  const onSheetClick = (e: MouseEvent) => {
    if (open && (e.target as HTMLElement).closest('a')) close(false);
  };

  return (
    <header ref={header} className={`nav nav--centre${open ? ' is-open' : ''}`} onClick={onSheetClick}>
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          Skip to content
        </a>
        <a className="nav__logo" href={onHome ? '#top' : '/'}>
          <span className="mark mark--initial" data-initial={PROFILE.initial} aria-hidden="true" />
          <span className="nav__name">{PROFILE.name}</span>
        </a>
        <nav className="nav__links" id="nav-sheet" aria-label="Main">
          {NAV.map((item) => {
            const here = onHome ? spyWord === item.id : current === item.id;
            return (
              <div className="nav__item" key={item.id}>
                <a
                  className="nav__link"
                  href={item.id === 'top' ? (onHome ? '#top' : '/') : homeHref(item.href, onHome)}
                  aria-current={here ? (onHome ? 'true' : 'page') : undefined}
                >
                  {item.label}
                </a>
              </div>
            );
          })}
        </nav>
        <div className="nav__actions">
          <a className="btn btn--primary" href={homeHref(MAIN_ACTION.href, onHome)}>
            {MAIN_ACTION.label}
          </a>
        </div>
        <button
          ref={toggle}
          className="nav__toggle"
          type="button"
          aria-expanded={open}
          aria-controls="nav-sheet"
          aria-label={open ? 'Close menu' : 'Menu'}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((v) => !v);
          }}
        >
          {open ? (
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}

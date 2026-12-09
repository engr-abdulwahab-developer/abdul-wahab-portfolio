import { useCallback, useEffect, useRef, useState } from 'react';
import type { ProjectImage } from '../content/types';

/*
  A gallery of a project's screens. Each thumbnail opens a modal <dialog> (native focus trap, Escape closes,
  focus returns to the thumbnail); the arrow keys and two buttons move through the screens.
*/
export function Gallery({ images, title }: { images: ProjectImage[]; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  const show = (i: number, from: HTMLButtonElement) => {
    opener.current = from;
    setIndex(i);
  };
  const close = useCallback(() => dialog.current?.close(), []);
  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    const el = dialog.current;
    if (!el || index === null || el.open) return;
    el.showModal();
  }, [index]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onClose = () => {
      setIndex(null);
      opener.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    el.addEventListener('close', onClose);
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('close', onClose);
      el.removeEventListener('keydown', onKey);
    };
  }, [step]);

  const current = index === null ? null : images[index];
  return (
    <>
      <ul className="gallery">
        {images.map((img, i) => (
          <li key={img.src} className={`gallery__item gallery__item--${img.device}`}>
            <button type="button" className="gallery__open" onClick={(e) => show(i, e.currentTarget)}>
              <img src={img.src} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
              <span className="sr-only">Open this screen larger</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={`${title}: screens`}
        onClick={(e) => e.target === dialog.current && close()}
      >
        {current && (
          <figure className="lightbox__figure">
            <img src={current.src} alt={current.alt} width={current.width} height={current.height} />
          </figure>
        )}
        <div className="lightbox__bar">
          {images.length > 1 && (
            <>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => step(-1)}>
                Previous image
              </button>
              <span className="lightbox__count">{index === null ? '' : `${index + 1} of ${images.length}`}</span>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => step(1)}>
                Next image
              </button>
            </>
          )}
          <button type="button" className="btn btn--primary btn--sm lightbox__close" onClick={close}>
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}

/* The 404 page (dist/404.html). */
export function NotFoundPage() {
  return (
    <main id="top">
      <section className="section not-found" aria-labelledby="nf-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="nf-h">This page does not exist</h1>
            <p>The link may be old, or the address has a typo.</p>
          </div>
          <div className="btn-row">
            <a className="btn btn--primary" href="/">
              Open the home page
            </a>
            <a className="btn btn--secondary" href="/projects/">
              View my work
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

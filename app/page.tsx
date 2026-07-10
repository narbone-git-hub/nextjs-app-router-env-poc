import PublicVarBadge from './components/PublicVarBadge';

// Forces this route to render on every request instead of being cached as
// static output, so we can prove the server-side value is read live from
// process.env at request time — not frozen at build time.
export const dynamic = 'force-dynamic';

export default function Home() {
  // This code NEVER ships to the browser. It only ever runs on the Node
  // server process started by `node server.js` inside the container, so
  // it reads whatever env vars that process was started with — i.e.
  // whatever was passed via `docker run -e ...`.
  const serverSecret = process.env.SERVER_SECRET_MESSAGE ?? '(unset at runtime)';
  const publicLabelOnServer = process.env.NEXT_PUBLIC_APP_LABEL ?? '(unset)';
  const renderedAt = new Date().toISOString();

  return (
    <main style={{ maxWidth: 640, margin: '0 auto' }}>
      <h1 style={{ fontSize: 28 }}>CSR vs SSR env var POC</h1>
      <p style={{ color: '#94a3b8' }}>
        This page is rendered fresh on every request (SSR). Reload it after
        restarting the container with a different <code>SERVER_SECRET_MESSAGE</code>{' '}
        and watch only the server value change.
      </p>

      <div
        style={{
          border: '1px solid #f472b6',
          borderRadius: 8,
          padding: '1rem',
          marginTop: '1.5rem',
        }}
      >
        <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', textTransform: 'uppercase' }}>
          Rendered server-side (SSR) — read live from the running container
        </p>
        <p style={{ margin: '0.5rem 0 0', fontSize: 20, fontWeight: 600, color: '#f472b6' }}>
          SERVER_SECRET_MESSAGE = {serverSecret}
        </p>
        <p style={{ margin: '0.75rem 0 0', fontSize: 13, color: '#64748b' }}>
          (for comparison) NEXT_PUBLIC_APP_LABEL seen server-side ={' '}
          {publicLabelOnServer}
        </p>
      </div>

      <PublicVarBadge />

      <p style={{ marginTop: '2rem', fontSize: 12, color: '#475569' }}>
        Page rendered at: {renderedAt}
      </p>
    </main>
  );
}

'use client';

// IMPORTANT: this is a Client Component, so this code ships to the browser.
// Next.js's webpack build performs a literal string substitution of
// process.env.NEXT_PUBLIC_APP_LABEL at `next build` time. By the time this
// runs in the browser there is no process.env lookup happening at all —
// the value below is baked directly into the JS bundle that was produced
// inside the Docker *build* stage. Running the container with a different
// value for NEXT_PUBLIC_APP_LABEL will NOT change what renders here.
const publicLabel = process.env.NEXT_PUBLIC_APP_LABEL ?? '(unset at build time)';

export default function PublicVarBadge() {
  return (
    <div
      style={{
        border: '1px solid #38bdf8',
        borderRadius: 8,
        padding: '1rem',
        marginTop: '1rem',
      }}
    >
      <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', textTransform: 'uppercase' }}>
        Rendered client-side (CSR) — value frozen at `docker build`
      </p>
      <p style={{ margin: '0.5rem 0 0', fontSize: 20, fontWeight: 600, color: '#38bdf8' }}>
        NEXT_PUBLIC_APP_LABEL = {publicLabel}
      </p>
    </div>
  );
}

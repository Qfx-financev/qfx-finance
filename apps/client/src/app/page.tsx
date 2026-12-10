import Link from 'next/link';

const investmentPlans = [
  { name: 'QFX Flex', term: '3 months', minimum: '$50' },
  { name: 'QFX Income', term: '6 months', minimum: '$250' },
  { name: 'QFX Balanced', term: '9 months', minimum: '$500' },
  { name: 'QFX Growth', term: '12 months', minimum: '$1,000' },
];

const cardStyle = {
  background: 'rgba(255,255,255,0.035)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '18px',
  padding: '24px',
  textAlign: 'left' as const,
};

export default function HomePage() {
  return (
    <main style={{ minHeight: '100vh', padding: '72px 20px 56px', maxWidth: '1120px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center', marginBottom: '64px' }}>
        <p style={{ color: 'var(--accent-primary)', fontSize: '12px', letterSpacing: '3px', textTransform: 'uppercase', fontWeight: 700 }}>
          QFX Finance
        </p>
        <h1 style={{ fontSize: 'clamp(42px, 7vw, 76px)', fontWeight: 800, lineHeight: 1.05, margin: '18px 0', letterSpacing: '-2px' }}>
          One platform. <span className="gradient-text">Two pathways.</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '17px', lineHeight: 1.7, maxWidth: '680px', margin: '0 auto 30px' }}>
          Explore QFX Finance’s proposed investment products and Bitcoin mining services. Product availability, eligibility and terms will be published only after operational and regulatory checks are complete.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <Link href="/auth/register" className="btn-primary" style={{ textDecoration: 'none', padding: '13px 26px' }}>Create an account</Link>
          <Link href="/auth/login" className="btn-ghost" style={{ textDecoration: 'none', padding: '13px 26px' }}>Sign in</Link>
        </div>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '28px' }}>
        <article style={cardStyle}>
          <p style={{ color: 'var(--accent-primary)', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 700 }}>01 · Investment</p>
          <h2 style={{ fontSize: '27px', margin: '12px 0' }}>Investment plans</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '22px' }}>
            A proposed range of USD-denominated plans with different time horizons. No fixed or guaranteed returns are represented.
          </p>
          <div style={{ display: 'grid', gap: '10px' }}>
            {investmentPlans.map((plan) => (
              <div key={plan.name} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <div><strong>{plan.name}</strong><div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{plan.term}</div></div>
                <div style={{ textAlign: 'right' }}><strong>{plan.minimum}</strong><div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>proposed minimum</div></div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: '18px', color: '#f0b45b', fontSize: '12px', fontWeight: 700 }}>PRE-LAUNCH · SUBSCRIPTIONS DISABLED</p>
        </article>

        <article style={cardStyle}>
          <p style={{ color: '#38c995', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 700 }}>02 · Bitcoin mining</p>
          <h2 style={{ fontSize: '27px', margin: '12px 0' }}>Cloud mining</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '22px' }}>
            Learn how Bitcoin mining contracts work, including hashrate, pool fees, electricity costs, network difficulty and payout mechanics.
          </p>
          <ul style={{ color: 'var(--text-secondary)', lineHeight: 2, paddingLeft: '20px', margin: 0 }}>
            <li>Mining contract information</li>
            <li>Hashrate and pool performance reporting</li>
            <li>Transparent fees and payout records</li>
            <li>Mining profitability estimates with risk warnings</li>
          </ul>
          <p style={{ marginTop: '18px', color: '#f0b45b', fontSize: '12px', fontWeight: 700 }}>PRE-LAUNCH · PROVIDER / EQUIPMENT VERIFICATION REQUIRED</p>
        </article>
      </section>

      <section style={{ ...cardStyle, marginBottom: '28px' }}>
        <h2 style={{ fontSize: '20px', marginBottom: '10px' }}>One secure customer account</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
          Investment activity and mining contracts will have separate statements and terms while using one customer sign-in and a shared account overview. Deposits, withdrawals and account adjustments will be recorded with review and audit controls.
        </p>
      </section>

      <footer style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px', lineHeight: 1.7 }}>
        <p>QFX Finance products are not presented as authorised, guaranteed or protected by any regulator or compensation scheme.</p>
        <p>Digital assets and investment products involve risk, including loss of capital. Availability is subject to legal, operational and eligibility checks.</p>
      </footer>
    </main>
  );
}

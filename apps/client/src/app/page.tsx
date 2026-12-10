import Link from 'next/link';

const investmentPlans = [
  { name: 'QFX Flex', term: '3 months', minimum: '$50', focus: 'Shorter proposed term', detail: 'A proposed introductory option for customers who want a shorter commitment. The underlying assets, fees, valuation method and settlement terms still require approval.', fit: 'Shortest proposed term' },
  { name: 'QFX Income', term: '6 months', minimum: '$250', focus: 'Income-oriented mandate', detail: 'A proposed income-focused structure. Any income would depend on the actual assets held and their performance; no fixed or guaranteed payment is promised.', fit: 'Income-oriented objective' },
  { name: 'QFX Balanced', term: '9 months', minimum: '$500', focus: 'Diversified approach', detail: 'A proposed diversified structure intended to balance income and growth objectives. Asset allocation and risk limits must be published before launch.', fit: 'Balanced objective' },
  { name: 'QFX Growth', term: '12 months', minimum: '$1,000', focus: 'Longer proposed horizon', detail: 'A proposed longer-term growth mandate. Values can fluctuate and customers may lose some or all of their capital.', fit: 'Longest proposed term' },
];

const miningPlans = [
  { name: 'Mining Starter', focus: 'Entry-level contract concept', detail: 'A proposed smaller contract allocation for customers learning how hosted Bitcoin mining works. Final contract size and hashrate depend on verified equipment or provider capacity.' },
  { name: 'Mining Standard', focus: 'Mid-sized contract concept', detail: 'A proposed medium allocation with itemised contract duration, hashrate, pool fees, maintenance costs and payout calculation.' },
  { name: 'Mining Advanced', focus: 'Larger contract concept', detail: 'A proposed larger allocation with more detailed operational reporting, uptime records, fee breakdowns and contract performance statements.' },
  { name: 'Mining Enterprise', focus: 'Custom capacity concept', detail: 'A proposed individually configured contract for larger capacity requirements, subject to provider capacity, due diligence and a separately agreed contract.' },
];

const cardStyle = {
  background: 'rgba(255,255,255,0.035)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '18px',
  padding: '24px',
  textAlign: 'left' as const,
};

const sectionTitle = {
  fontSize: 'clamp(28px, 4vw, 40px)',
  fontWeight: 800,
  letterSpacing: '-1px',
  margin: '0 0 10px',
};

export default function HomePage() {
  return (
    <main style={{ minHeight: '100vh', padding: '64px 20px 56px', maxWidth: '1160px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center', marginBottom: '54px' }}>
        <p style={{ color: 'var(--accent-primary)', fontSize: '12px', letterSpacing: '3px', textTransform: 'uppercase', fontWeight: 700 }}>
          QFX Finance
        </p>
        <h1 style={{ fontSize: 'clamp(42px, 7vw, 76px)', fontWeight: 800, lineHeight: 1.05, margin: '18px 0', letterSpacing: '-2px' }}>
          One platform. <span className="gradient-text">Two pathways.</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '17px', lineHeight: 1.7, maxWidth: '760px', margin: '0 auto 26px' }}>
          Explore QFX Finance’s proposed investment plans and Bitcoin cloud-mining contract options. Compare the objectives, time horizons and features before deciding whether either product is right for you.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <Link href="/auth/register" className="btn-primary" style={{ textDecoration: 'none', padding: '13px 26px' }}>Create an account</Link>
          <Link href="/auth/login" className="btn-ghost" style={{ textDecoration: 'none', padding: '13px 26px' }}>Sign in</Link>
        </div>
        <p style={{ color: '#f0b45b', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', marginTop: '22px' }}>
          PROPOSED CATALOGUE · PRE-LAUNCH · SUBSCRIPTIONS NOT AVAILABLE
        </p>
      </header>

      <section style={{ marginBottom: '58px' }}>
        <div style={{ marginBottom: '22px' }}>
          <p style={{ color: 'var(--accent-primary)', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 700 }}>01 · Investment products</p>
          <h2 style={sectionTitle}>Investment plans</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '780px', margin: 0 }}>
            Four proposed USD plans with increasing minimum commitments and different time horizons. The descriptions below explain the intended objectives, not a promise of returns or a statement that the products are currently operating.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(245px, 1fr))', gap: '16px' }}>
          {investmentPlans.map((plan, index) => (
            <article key={plan.name} style={{ ...cardStyle, position: 'relative' }}>
              {index === 1 && <span style={{ display: 'inline-block', color: '#8ddfc4', border: '1px solid rgba(56,201,149,0.35)', borderRadius: '20px', padding: '5px 10px', fontSize: '10px', fontWeight: 800, letterSpacing: '1px', marginBottom: '12px' }}>RECOMMENDED TO REVIEW</span>}
              <h3 style={{ fontSize: '22px', margin: '0 0 7px' }}>{plan.name}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '0 0 16px' }}>{plan.focus}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '13px 0', borderTop: '1px solid rgba(255,255,255,0.09)', borderBottom: '1px solid rgba(255,255,255,0.09)' }}>
                <div><span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px' }}>Proposed term</span><strong>{plan.term}</strong></div>
                <div><span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px' }}>Proposed minimum</span><strong>{plan.minimum}</strong></div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.7, margin: '15px 0' }}>{plan.detail}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '11px', margin: 0 }}>Suggested review focus: {plan.fit}.</p>
              <p style={{ color: '#f0b45b', fontSize: '11px', fontWeight: 800, margin: '16px 0 0' }}>COMING SOON · NOT OPEN FOR SUBSCRIPTION</p>
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: '58px' }}>
        <div style={{ marginBottom: '22px' }}>
          <p style={{ color: '#38c995', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 700 }}>02 · Bitcoin mining</p>
          <h2 style={sectionTitle}>Cloud-mining plans</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '780px', margin: 0 }}>
            Proposed hosted Bitcoin-mining contract levels. Customers would be purchasing a defined share of real mining capacity, not an investment return. Actual pricing, hashrate, duration, fees and payout terms will only be shown after QFX verifies its equipment or mining provider.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(245px, 1fr))', gap: '16px' }}>
          {miningPlans.map((plan, index) => (
            <article key={plan.name} style={cardStyle}>
              {index === 1 && <span style={{ display: 'inline-block', color: '#8ddfc4', border: '1px solid rgba(56,201,149,0.35)', borderRadius: '20px', padding: '5px 10px', fontSize: '10px', fontWeight: 800, letterSpacing: '1px', marginBottom: '12px' }}>RECOMMENDED TO REVIEW</span>}
              <h3 style={{ fontSize: '22px', margin: index === 1 ? '0 0 7px' : '0 0 7px' }}>{plan.name}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '0 0 14px' }}>{plan.focus}</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.7, margin: 0 }}>{plan.detail}</p>
              <ul style={{ color: 'var(--text-muted)', fontSize: '12px', lineHeight: 1.9, paddingLeft: '18px', margin: '14px 0' }}>
                <li>Contract hashrate and duration disclosed before purchase</li>
                <li>Pool, electricity and maintenance fees itemised</li>
                <li>Mining output linked to verifiable operating records</li>
              </ul>
              <p style={{ color: '#f0b45b', fontSize: '11px', fontWeight: 800, margin: '16px 0 0' }}>COMING SOON · CAPACITY NOT YET VERIFIED</p>
            </article>
          ))}
        </div>
      </section>

      <section style={{ ...cardStyle, marginBottom: '24px' }}>
        <h2 style={{ fontSize: '22px', margin: '0 0 12px' }}>How the two services differ</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '22px' }}>
          <div>
            <h3 style={{ color: 'var(--accent-primary)', fontSize: '16px', margin: '0 0 8px' }}>Investment plans</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.7, margin: 0 }}>An investment involves exposure to the performance and risks of its underlying assets. Final asset allocation, fees, valuation, withdrawal and maturity terms must be provided in approved product documents.</p>
          </div>
          <div>
            <h3 style={{ color: '#38c995', fontSize: '16px', margin: '0 0 8px' }}>Bitcoin cloud mining</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.7, margin: 0 }}>A mining contract should specify the actual hashrate supplied, contract period, pool and operating fees, payout formula, downtime treatment and evidence of mining activity. Mining revenue is variable and not guaranteed.</p>
          </div>
        </div>
      </section>

      <section style={{ ...cardStyle, marginBottom: '30px' }}>
        <h2 style={{ fontSize: '20px', marginBottom: '10px' }}>One QFX account for both services</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
          QFX is being developed with one customer sign-in and one administrator system. Investment activity and mining contracts will remain separately documented, with distinct statements, fees, terms and audit records. Deposits and withdrawals will require verification and review controls.
        </p>
      </section>

      <footer style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px', lineHeight: 1.8, maxWidth: '900px', margin: '0 auto' }}>
        <p>All plans shown are proposals for product planning and comparison only. They are not currently open for purchase or subscription. No return, profit, mining output or payout is promised.</p>
        <p>QFX has not yet verified a mining equipment fleet or third-party mining provider. Mining capacity, pricing and contract availability will not be represented as live until independently evidenced.</p>
        <p>Investment and digital-asset activities involve risk, including possible loss of capital. These pages do not claim FCA authorisation, FSCS protection or approval by any regulator. Availability is subject to applicable legal, regulatory and operational checks.</p>
      </footer>
    </main>
  );
}

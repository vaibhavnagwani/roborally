import Link from 'next/link'

export default function Home() {
  return (
    <div className="container" style={{ 
      padding: 'var(--space-8) var(--space-6)',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      {/* Hero Section */}
      <div className="text-center" style={{ maxWidth: '800px', marginBottom: 'var(--space-16)' }}>
        <h1 className="animate-fade-in" style={{ 
          marginBottom: 'var(--space-6)',
          fontSize: 'var(--text-6xl)',
          fontWeight: 'var(--font-weight-bold)',
          color: 'var(--color-text-primary)'
        }}>
          Robo Rally
        </h1>
        
        <div style={{ 
          width: '8rem', 
          height: '0.25rem', 
          backgroundColor: 'var(--color-accent-blue)', 
          margin: '0 auto var(--space-8)',
          borderRadius: 'var(--radius-full)'
        }}></div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-column" style={{ 
        gap: 'var(--space-6)',
        alignItems: 'center',
        marginBottom: 'var(--space-16)'
      }}>
        <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/login" className="btn btn-primary btn-lg" style={{ minWidth: '200px', textAlign: 'center' }}>
            Login
          </Link>
          <Link href="/games" className="btn btn-secondary btn-lg" style={{ minWidth: '200px', textAlign: 'center' }}>
            Games
          </Link>
        </div>
      </div>

      {/* Style Guide Link */}
      <div className="text-center" style={{ marginBottom: 'var(--space-8)' }}>
        <Link
          href="/styleguide"
          className="btn btn-robot"
          style={{ textDecoration: 'none' }}
        >
          View Style Guide
        </Link>
      </div>

      {/* Footer */}
      <footer className="text-center" style={{ 
        padding: 'var(--space-8) 0', 
        borderTop: '1px solid var(--color-border)',
        width: '100%'
      }}>
        <p className="text-secondary">
          Robo Rally - Group E
        </p>
      </footer>
    </div>
  );
}

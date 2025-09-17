import Link from 'next/link'

export default function StyleGuide() {
  return (
    <div className="container" style={{ padding: 'var(--space-6)' }}>
      {/* Header Section */}
      <header className="text-center" style={{ marginBottom: 'var(--space-12)' }}>
        <h1 className="animate-fade-in" style={{ marginBottom: 'var(--space-4)' }}>
          🤖 Robo Rally
        </h1>
        <p className="text-large text-secondary animate-slide-in-up" style={{ marginBottom: 'var(--space-8)' }}>
          Dark Industrial Style Guide Demo
        </p>
        <div style={{ 
          width: '6rem', 
          height: '0.25rem', 
          backgroundColor: 'var(--color-accent-blue)', 
          margin: '0 auto',
          borderRadius: 'var(--radius-full)'
        }}></div>
      </header>

      {/* Color Palette Section */}
      <section style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ marginBottom: 'var(--space-8)' }}>Color Palette</h2>
        <div className="grid grid-6 gap-medium">
          {/* Background Colors */}
          <div className="card">
            <div style={{ 
              width: '100%', 
              height: '4rem', 
              backgroundColor: 'var(--color-bg-primary)', 
              borderRadius: 'var(--radius-base)',
              marginBottom: 'var(--space-2)',
              border: '1px solid var(--color-border)'
            }}></div>
            <p className="text-small text-medium text-primary">Background</p>
            <p className="text-tiny text-muted">HSL 220 15% 8%</p>
          </div>
          <div className="card">
            <div style={{ 
              width: '100%', 
              height: '4rem', 
              backgroundColor: 'var(--color-bg-secondary)', 
              borderRadius: 'var(--radius-base)',
              marginBottom: 'var(--space-2)',
              border: '1px solid var(--color-border)'
            }}></div>
            <p className="text-small text-medium text-primary">Surface</p>
            <p className="text-tiny text-muted">HSL 220 15% 15%</p>
          </div>
          
          {/* Accent Colors */}
          <div className="card">
            <div style={{ 
              width: '100%', 
              height: '4rem', 
              backgroundColor: 'var(--color-accent-blue)', 
              borderRadius: 'var(--radius-base)',
              marginBottom: 'var(--space-2)'
            }}></div>
            <p className="text-small text-medium text-primary">Electric Blue</p>
            <p className="text-tiny text-muted">HSL 200 95% 55%</p>
          </div>
          <div className="card">
            <div style={{ 
              width: '100%', 
              height: '4rem', 
              backgroundColor: 'var(--color-accent-green)', 
              borderRadius: 'var(--radius-base)',
              marginBottom: 'var(--space-2)'
            }}></div>
            <p className="text-small text-medium text-primary">Success Green</p>
            <p className="text-tiny text-muted">HSL 140 70% 50%</p>
          </div>
          <div className="card">
            <div style={{ 
              width: '100%', 
              height: '4rem', 
              backgroundColor: 'var(--color-accent-yellow)', 
              borderRadius: 'var(--radius-base)',
              marginBottom: 'var(--space-2)'
            }}></div>
            <p className="text-small text-medium text-primary">Industrial Yellow</p>
            <p className="text-tiny text-muted">HSL 50 90% 50%</p>
          </div>
          <div className="card">
            <div style={{ 
              width: '100%', 
              height: '4rem', 
              backgroundColor: 'var(--color-accent-teal)', 
              borderRadius: 'var(--radius-base)',
              marginBottom: 'var(--space-2)'
            }}></div>
            <p className="text-small text-medium text-primary">Mechanical Teal</p>
            <p className="text-tiny text-muted">HSL 180 50% 45%</p>
          </div>
        </div>
      </section>

      {/* Typography Section */}
      <section style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ marginBottom: 'var(--space-8)' }}>Typography</h2>
        <div className="grid grid-2 gap-large">
          <div className="card">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-4)' }}>Headings</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <h1>Heading 1</h1>
              <h2>Heading 2</h2>
              <h3>Heading 3</h3>
              <h4>Heading 4</h4>
              <h5>Heading 5</h5>
              <h6>Heading 6</h6>
            </div>
          </div>
          
          <div className="card">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-4)' }}>Text Styles</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <p className="text-large text-primary">Large text for important content</p>
              <p className="text-primary">Regular body text for general content</p>
              <p className="text-small text-secondary">Small text for captions and details</p>
              <p className="text-tiny text-muted">Extra small text for fine print</p>
              <p className="text-light text-secondary">Light weight text for subtle emphasis</p>
              <p className="text-bold text-primary">Bold text for strong emphasis</p>
            </div>
          </div>
        </div>
      </section>

      {/* Button Components Section */}
      <section style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ marginBottom: 'var(--space-8)' }}>Button Components</h2>
        <div className="grid grid-2 gap-large">
          <div className="card">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-4)' }}>Button Variants</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
              <button className="btn btn-primary">Primary</button>
              <button className="btn btn-secondary">Secondary</button>
              <button className="btn btn-success">Success</button>
              <button className="btn btn-warning">Warning</button>
              <button className="btn btn-error">Error</button>
              <button className="btn btn-robot">Robot</button>
            </div>
          </div>
          
          <div className="card">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-4)' }}>Button Sizes</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3)' }}>
              <button className="btn btn-primary btn-sm">Small</button>
              <button className="btn btn-primary">Regular</button>
              <button className="btn btn-primary btn-lg">Large</button>
              <button className="btn btn-primary btn-xl">Extra Large</button>
            </div>
          </div>
        </div>
      </section>

      {/* Card Components Section */}
      <section style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ marginBottom: 'var(--space-8)' }}>Card Components</h2>
        <div className="grid grid-3 gap-medium">
          <div className="card">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-3)' }}>Standard Card</h3>
            <p className="text-secondary" style={{ marginBottom: 'var(--space-4)' }}>
              This is a standard card component with subtle metallic effects and hover animations.
            </p>
            <button className="btn btn-primary btn-sm">Action</button>
          </div>
          
          <div className="card card-elevated">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-3)' }}>Elevated Card</h3>
            <p className="text-secondary" style={{ marginBottom: 'var(--space-4)' }}>
              This card has enhanced elevation with stronger shadows for important content.
            </p>
            <button className="btn btn-success btn-sm">Success</button>
          </div>
          
          <div className="card card-metallic">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-3)' }}>Metallic Card</h3>
            <p className="text-secondary" style={{ marginBottom: 'var(--space-4)' }}>
              This card features a metallic gradient background for industrial aesthetics.
            </p>
            <button className="btn btn-robot btn-sm">Robot</button>
          </div>
        </div>
      </section>

      {/* Form Components Section */}
      <section style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ marginBottom: 'var(--space-8)' }}>Form Components</h2>
        <div className="grid grid-2 gap-large">
          <div className="card">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-4)' }}>Input Fields</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Enter your username"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="Enter your email"
                />
              </div>
            </div>
          </div>
          
          <div className="card">
            <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-4)' }}>Interactive Elements</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="tooltip">
                <button className="btn btn-secondary">Hover for tooltip</button>
                <div className="tooltip-content">
                  This is a helpful tooltip!
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <button className="btn btn-primary" disabled>Disabled Button</button>
                <button className="btn btn-secondary cursor-help">Help Cursor</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CSS Custom Properties Showcase */}
      <section style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ marginBottom: 'var(--space-8)' }}>CSS Custom Properties (Hooks)</h2>
        <div className="card">
          <h3 className="text-semibold text-primary" style={{ marginBottom: 'var(--space-4)' }}>Usage Examples</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ 
              padding: 'var(--space-4)', 
              backgroundColor: 'var(--color-bg-secondary)', 
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)'
            }}>
              <p className="text-small text-secondary" style={{ marginBottom: 'var(--space-2)' }}>
                Using CSS custom properties in inline styles:
              </p>
              <code style={{ 
                fontFamily: 'var(--font-family-mono)', 
                fontSize: 'var(--text-sm)',
                color: 'var(--color-accent-blue)',
                backgroundColor: 'var(--color-bg-primary)',
                padding: 'var(--space-2)',
                borderRadius: 'var(--radius-sm)',
                display: 'block'
              }}>
                style=&#123;&#123; backgroundColor: &#39;var(--color-accent-blue)&#39; &#125;&#125;
              </code>
            </div>
            
            <div style={{ 
              padding: 'var(--space-4)', 
              backgroundColor: 'var(--color-bg-secondary)', 
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)'
            }}>
              <p className="text-small text-secondary" style={{ marginBottom: 'var(--space-2)' }}>
                Available color hooks:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                <span style={{ 
                  padding: 'var(--space-1) var(--space-2)', 
                  backgroundColor: 'var(--color-accent-blue)', 
                  color: 'var(--color-text-inverse)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)'
                }}>--color-accent-blue</span>
                <span style={{ 
                  padding: 'var(--space-1) var(--space-2)', 
                  backgroundColor: 'var(--color-accent-green)', 
                  color: 'var(--color-text-inverse)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)'
                }}>--color-accent-green</span>
                <span style={{ 
                  padding: 'var(--space-1) var(--space-2)', 
                  backgroundColor: 'var(--color-accent-yellow)', 
                  color: 'var(--color-text-inverse)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)'
                }}>--color-accent-yellow</span>
                <span style={{ 
                  padding: 'var(--space-1) var(--space-2)', 
                  backgroundColor: 'var(--color-robot-purple)', 
                  color: 'var(--color-text-inverse)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)'
                }}>--color-robot-purple</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Back */}
      <div className="text-center" style={{ marginBottom: 'var(--space-8)' }}>
        <Link
          href="/"
          className="btn btn-secondary"
          style={{ textDecoration: 'none' }}
        >
          ← Back to Landing Page
        </Link>
      </div>

      {/* Footer */}
      <footer className="text-center" style={{ 
        padding: 'var(--space-8) 0', 
        borderTop: '1px solid var(--color-border)' 
      }}>
        <p className="text-secondary">
          🤖 Robo Rally Style Guide - Dark Industrial Theme
        </p>
        <p className="text-small text-muted" style={{ marginTop: 'var(--space-2)' }}>
          Built with Next.js and CSS Custom Properties
        </p>
      </footer>
    </div>
  );
}

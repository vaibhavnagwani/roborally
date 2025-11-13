import Link from 'next/link'

export default function Home() {
  return (
    <div className="hero-container">
      {/* Hero Section */}
      <div className="text-center hero-content">
        {/* Robot Icon */}
        <div className="animate-fade-in hero-icon">
          🤖
        </div>
        
        <h1 className="animate-fade-in hero-title">
          RoboRally
        </h1>
        
        <div className="hero-divider"></div>
        
        {/* Game Description */}
        <p className="animate-slide-in-up hero-description">
          Program your robot to navigate the factory floor! Race against other players, 
          avoid obstacles, and be the first to reach all checkpoints in this strategic 
          multiplayer board game.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-column animate-slide-in-up hero-actions">
        <div className="hero-actions-row">
          <Link href="/login" className="btn btn-primary btn-xl btn-min-width btn-glow">
            Login
          </Link>
          <Link href="/signup" className="btn btn-success btn-xl btn-min-width">
            Sign Up
          </Link>
        </div>
      </div>

    </div>
  );
}

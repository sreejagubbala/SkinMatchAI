import { useState } from "react";
import SkinProfile from "./skinprofile";
import BeautyCatalogue from "./BeautyCatalogue";
import {
  ArrowRight,
  Sparkles,
  Search,
  Heart,
  ShieldCheck,
  FlaskConical,
  Star,
  Menu,
  X,
  Leaf,
} from "lucide-react";

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell" id="top">
      {/* Navigation */}
      <nav className={`navbar ${menuOpen ? "menu-open" : ""}`}>
        <a href="#top" className="brand" aria-label="SkinMatch AI home" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon"><Sparkles size={19} /></span>
          <span>skinmatch<span className="brand-accent">.</span></span>
        </a>

        <div className="nav-menu" id="primary-navigation">
          <div className="nav-links" onClick={() => setMenuOpen(false)}>
            <a href="#how-it-works">How it works</a>
            <a href="#discover">Discover</a>
            <a href="#science">Our science</a>
          </div>
          <a href="#skin-profile" className="nav-button" onClick={() => setMenuOpen(false)}>
            Find my match <ArrowRight size={16} />
          </a>
        </div>

        <button
          type="button"
          className="mobile-menu"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Hero */}
      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={14} />
              <span>PERSONALIZED CARE, MADE CLEAR</span>
            </div>

            <h1>
              Care that fits
              <br />
              <span>your routine.</span>
            </h1>

            <p className="hero-description">
              Discover skin, hair and body essentials shaped around your concerns, budget and ingredient preferences.
            </p>

            <div className="hero-actions">
              <a href="#skin-profile" className="primary-button">
                Find your match <ArrowRight size={18} />
              </a>

              <a href="#how-it-works" className="secondary-button">
                Explore how it works
              </a>
            </div>

            <div className="hero-trust">
              <span className="trust-icon">
                <ShieldCheck size={17} />
              </span>
              <span>Recommendations shaped around your concerns</span>
            </div>
          </div>

          {/* Visual */}
          <div className="hero-visual">
            <div className="glow-orb"></div>

            <div className="hero-image">
  <img
  src="https://images.unsplash.com/photo-1773565744218-d8d11de58362?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=900"
    srcSet="https://images.unsplash.com/photo-1773565744218-d8d11de58362?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=450 450w, https://images.unsplash.com/photo-1773565744218-d8d11de58362?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=900 900w, https://images.unsplash.com/photo-1773565744218-d8d11de58362?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=1440 1440w"
    sizes="(max-width: 650px) 85vw, 470px"
  alt="Minimal skincare products arranged in a calming natural setting"
  loading="eager"
  fetchPriority="high"
  decoding="async"
/>
  <div className="hero-image-caption">
    <span>THE ART OF SKINCARE</span>
    <span>01 / DISCOVER</span>
  </div>
</div>

           <div className="floating-card match-card">
  <div className="match-top">
    <span className="match-icon">
      <Sparkles size={16} />
    </span>
    <span>SMART DISCOVERY</span>
  </div>
  <div className="match-score">AI</div>
  <p>Ingredient & review intelligence</p>
</div>

            <div className="floating-card ingredient-card">
              <span className="ingredient-dot"></span>
              <div>
                <strong>Ingredient insight</strong>
                <p>Personalized, not generic</p>
              </div>
            </div>

            <div className="visual-label">
              <span>01 / DISCOVER</span>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="feature-strip" id="how-it-works">
          <div className="feature">
            <span className="feature-icon">
              <FlaskConical size={20} />
            </span>
            <div>
              <h3>Ingredient intelligence</h3>
              <p>Explore ingredient information alongside each product.</p>
            </div>
          </div>

          <div className="feature">
            <span className="feature-icon">
              <Heart size={20} />
            </span>
            <div>
              <h3>Personalized matches</h3>
              <p>Match a care area, concerns, price range and preferences.</p>
            </div>
          </div>

          <div className="feature">
            <span className="feature-icon">
              <Search size={20} />
            </span>
            <div>
              <h3>Review intelligence</h3>
              <p>Use review sentiment as an additional skincare ranking signal.</p>
            </div>
          </div>

          <div className="feature">
            <span className="feature-icon">
              <Leaf size={20} />
            </span>
            <div>
              <h3>Thoughtful discovery</h3>
              <p>See when a card shows a matched photo or a category illustration.</p>
            </div>
          </div>
        </section>

        {/* Discover section */}
        <section className="discover-section" id="discover">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">THE PERSONALIZED EXPERIENCE</span>
              <h2>Less guessing. <span>More glowing.</span></h2>
            </div>

            <a href="#how-it-works" className="text-link">
              How we match <ArrowRight size={16} />
            </a>
          </div>

          <div className="discover-grid">
            <div className="discover-card discover-card-main">
              <div className="discover-card-content">
                <span className="card-tag">PERSONALIZED FOR YOU</span>
                <h3>Find your<br />care favorites.</h3>
                <p>
                  Choose skin, hair or body care, then set your concerns and budget.
                  See why each product made your shortlist.
                </p>
                <a href="#skin-profile" className="card-link">
                  Get started <ArrowRight size={16} />
                </a>
              </div>
              <div className="discover-art">
  <img
    className="discover-art-image"
    src="https://images.unsplash.com/photo-1693004927824-f2623bbedc8b?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=600"
    srcSet="https://images.unsplash.com/photo-1693004927824-f2623bbedc8b?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=300 300w, https://images.unsplash.com/photo-1693004927824-f2623bbedc8b?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=600 600w, https://images.unsplash.com/photo-1693004927824-f2623bbedc8b?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=960 960w"
    sizes="(max-width: 650px) 90vw, 260px"
    alt="A woman enjoying her skincare routine"
    loading="lazy"
  />
</div>
            </div>

            <div className="discover-card review-card" id="science">
              <div className="review-top">
                <span className="card-tag">REVIEW INSIGHTS</span>
                <Star size={17} />
              </div>
              <h3>Real reviews.<br />Useful insights.</h3>
              <p>
                Explore the patterns behind product reviews
                with natural language processing.
              </p>
              <div className="review-bars">
                <div className="review-bar">
                  <span>Positive</span>
                  <div className="bar-track">
                    <div className="bar-fill bar-positive"></div>
                  </div>
                </div>
                <div className="review-bar">
                  <span>Neutral</span>
                  <div className="bar-track">
                    <div className="bar-fill bar-neutral"></div>
                  </div>
                </div>
                <div className="review-bar">
                  <span>Negative</span>
                  <div className="bar-track">
                    <div className="bar-fill bar-negative"></div>
                  </div>
                </div>
              </div>
              <span className="review-note">Illustrative preview · review sentiment is available for skincare only</span>
            </div>
          </div>

        </section>

        {/* Skincare Editorial Gallery */}
        <section className="skincare-gallery" id="skincare-gallery">
          <div className="gallery-heading">
            <span className="section-eyebrow">A CLOSER LOOK AT SKINCARE</span>
            <h2>
              The little details.
              <br />
              <span>Make a difference.</span>
            </h2>
            <p>
              Explore thoughtful ingredients and everyday rituals across skin, hair and body care.
            </p>
          </div>

          <div className="gallery-grid">
            <article className="gallery-card gallery-card-large">
              <img
                src="https://images.unsplash.com/photo-1748543668699-a8a9398e9161?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=1200"
    srcSet="https://images.unsplash.com/photo-1748543668699-a8a9398e9161?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=600 600w, https://images.unsplash.com/photo-1748543668699-a8a9398e9161?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=1200 1200w, https://images.unsplash.com/photo-1748543668699-a8a9398e9161?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=1920 1920w"
    sizes="(max-width: 900px) 100vw, 60vw"
                alt="Skincare creams, gels and product textures"
                loading="lazy"
              />
              <div className="gallery-overlay">
                <span>01 / TEXTURES</span>
                <h3>Feel the formula.</h3>
                <p>Explore the textures behind your skincare.</p>
              </div>
            </article>

            <article className="gallery-card">
              <img
                src="https://images.unsplash.com/photo-1748543669178-efd3de4e64e0?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=800"
    srcSet="https://images.unsplash.com/photo-1748543669178-efd3de4e64e0?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=400 400w, https://images.unsplash.com/photo-1748543669178-efd3de4e64e0?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=800 800w, https://images.unsplash.com/photo-1748543669178-efd3de4e64e0?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=1280 1280w"
    sizes="(max-width: 900px) 100vw, 35vw"
                alt="Skincare serums arranged with botanical leaves"
                loading="lazy"
              />
              <div className="gallery-overlay">
                <span>02 / INGREDIENTS</span>
                <h3>Nature meets science.</h3>
                <p>Discover the ingredients in your routine.</p>
              </div>
            </article>

            <article className="gallery-card">
              <img
                src="https://images.unsplash.com/photo-1778373620793-a369943bf9b3?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=800"
    srcSet="https://images.unsplash.com/photo-1778373620793-a369943bf9b3?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=400 400w, https://images.unsplash.com/photo-1778373620793-a369943bf9b3?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=800 800w, https://images.unsplash.com/photo-1778373620793-a369943bf9b3?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=75&w=1280 1280w"
    sizes="(max-width: 900px) 100vw, 35vw"
                alt="Skincare bottles and cream jar in a warm setting"
                loading="lazy"
              />
              <div className="gallery-overlay">
                <span>03 / RITUALS</span>
                <h3>Your daily ritual.</h3>
                <p>Make thoughtful skincare part of every day.</p>
              </div>
            </article>
          </div>
        </section>

        <BeautyCatalogue />

        <SkinProfile />



        {/* Footer */}
        <footer className="footer">
          <a href="#top" className="brand">
            <span className="brand-icon">
              <Sparkles size={17} />
            </span>
            <span>skinmatch<span className="brand-accent">.</span></span>
          </a>

          <p>Concern-aware product discovery · React · FastAPI · scikit-learn</p>

          <span className="footer-copy">© 2026 SkinMatch AI · College portfolio project</span>
        </footer>
      </main>
    </div>
  );
}

export default App;

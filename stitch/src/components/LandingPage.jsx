import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FeatureCard = ({ title, description, icon, delay = 0 }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(cardRef.current, 
      { opacity: 0, y: 50 },
      { 
        opacity: 1, y: 0, duration: 1, delay,
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 85%",
        }
      }
    );
  }, [delay]);

  return (
    <div ref={cardRef} className="glass-panel p-8 flex flex-col items-center text-center transition-all duration-500 hover:scale-105 hover:border-purple-500/50 group">
      <div className="text-4xl mb-6 bg-purple-500/20 p-4 rounded-2xl group-hover:bg-purple-500/30 transition-colors">
        {icon}
      </div>
      <h3 className="font-orbitron text-xl mb-4 text-white tracking-widest">{title}</h3>
      <p className="font-rajdhani text-gray-400 leading-relaxed">
        {description}
      </p>
    </div>
  );
};

const PricingCard = ({ title, price, features, highlighted = false }) => {
  return (
    <div className={`glass-panel p-10 flex flex-col h-full ${highlighted ? 'border-purple-500/50 shadow-neon-purple scale-105 z-10' : 'border-white/10'}`}>
      <h3 className="font-orbitron text-2xl mb-2 text-white">{title}</h3>
      <div className="flex items-baseline gap-1 mb-8">
        <span className="text-4xl font-bold text-white">${price}</span>
        <span className="text-gray-400 font-rajdhani">/month</span>
      </div>
      <ul className="flex-1 space-y-4 mb-10">
        {features.map((f, i) => (
          <li key={i} className="flex items-center gap-3 text-gray-300 font-rajdhani text-lg">
            <span className="text-green-500">✓</span> {f}
          </li>
        ))}
      </ul>
      <button className={`w-full py-4 rounded-xl font-orbitron tracking-widest transition-all ${highlighted ? 'bg-purple-600 text-white hover:bg-purple-500 shadow-neon-purple' : 'bg-white/10 text-white hover:bg-white/20'}`}>
        GET STARTED
      </button>
    </div>
  );
};

export default function LandingPage({ onStart }) {
  useEffect(() => {
    // Hero entrance
    gsap.fromTo(".hero-text", 
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1.5, stagger: 0.2, ease: "power4.out" }
    );

    // Initial background glow animation
    gsap.to(".bg-glow", {
      opacity: 0.8,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
  }, []);

  return (
    <div className="relative w-full h-full overflow-y-auto overflow-x-hidden bg-cosmic-black text-white selection:bg-purple-500/30">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 z-0">
        <div className="bg-glow absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/20 blur-[150px] rounded-full"></div>
        <div className="bg-glow absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[150px] rounded-full animation-delay-1000"></div>
      </div>

      {/* Navbar Overlay */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-10 py-6 flex justify-between items-center backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg shadow-neon-purple flex items-center justify-center font-orbitron font-bold">C</div>
          <span className="font-orbitron text-xl tracking-tighter uppercase font-black">Cosmic Music</span>
        </div>
        <div className="hidden md:flex items-center gap-10 font-rajdhani text-sm tracking-[0.2em] font-medium text-gray-300">
          <a href="#features" className="hover:text-purple-400 transition-colors">FEATURES</a>
          <a href="#pricing" className="hover:text-purple-400 transition-colors">PRICING</a>
          <a href="#experience" className="hover:text-purple-400 transition-colors">EXPERIENCE</a>
          <button 
            onClick={onStart}
            className="cosmic-btn !px-6 !py-2 !text-xs !rounded-full"
          >
            LAUNCH APP
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center pt-20 px-6">
        <div className="text-center max-w-5xl">
          <div className="hero-text inline-block mb-6 px-4 py-1.5 glass-panel !rounded-full border-purple-500/30 text-purple-400 font-orbitron text-[10px] tracking-[0.3em] uppercase">
            The Future of Performance is Here
          </div>
          <h1 className="hero-text font-orbitron text-6xl md:text-8xl font-black mb-8 leading-tight tracking-tighter">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400">
              PLAY THE COSMOS
            </span>
            <br />
            <span className="text-white">WITH YOUR HANDS</span>
          </h1>
          <p className="hero-text font-rajdhani text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed">
            Experience an immersive musical journey powered by advanced AI gesture tracking and stunning cinematic visuals. No physical instruments required.
          </p>
          <div className="hero-text flex flex-col md:flex-row items-center justify-center gap-6">
            <button 
              onClick={onStart}
              className="cosmic-btn !px-12 !py-5 !text-lg !rounded-2xl group relative overflow-hidden"
            >
              <span className="relative z-10 font-black">START PLAYING NOW</span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>
            <button className="px-12 py-5 rounded-2xl border border-white/10 hover:border-white/30 transition-all font-orbitron text-sm tracking-widest text-gray-300">
              WATCH TRAILER
            </button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 opacity-50">
          <div className="w-6 h-10 border-2 border-white/20 rounded-full relative">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce"></div>
          </div>
          <span className="font-rajdhani text-[10px] tracking-widest text-white/50">SCROLL TO EXPLORE</span>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <h2 className="font-orbitron text-4xl md:text-5xl font-black mb-6 tracking-tighter uppercase">Cutting-Edge Features</h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <FeatureCard 
            title="AI GESTURE ENGINE"
            description="Our neural network recognizes 21 distinct hand points with sub-millisecond latency for perfect musical timing."
            icon="🖐️"
            delay={0.1}
          />
          <FeatureCard 
            title="THREE.JS VISUALIZER"
            description="Cinematic real-time visuals that react to every note and frequency, creating a synesthetic ritual."
            icon="✨"
            delay={0.3}
          />
          <FeatureCard 
            title="SYNTHESIS ENGINE"
            description="Powered by Tone.js, featuring studio-quality piano, drum, and guitar oscillators with professional FX."
            icon="🎹"
            delay={0.5}
          />
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="relative z-10 py-32 px-6 bg-white/[0.02] border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="font-orbitron text-4xl md:text-5xl font-black mb-6 tracking-tighter uppercase">Choose Your Journey</h2>
            <p className="font-rajdhani text-xl text-gray-400">Unlock your full creative potential with our subscription plans.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <PricingCard 
              title="EXPLORER"
              price="0"
              features={["Piano Instrument", "Basic Visuals", "Low Latency Tracking", "Single Hand Control"]}
            />
            <PricingCard 
              title="MAESTRO"
              price="19"
              highlighted={true}
              features={["All Instruments", "Advanced 3D Visuals", "Dual Hand Tracking", "Gesture Recording", "MP3 Export"]}
            />
            <PricingCard 
              title="SYMPHONY"
              price="49"
              features={["Custom Sound Fonts", "Multi-Device Sync", "VR Mode Integration", "Commercial License", "Priority Support"]}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-20 px-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-10 bg-black">
        <div className="flex flex-col items-center md:items-start gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded shadow-neon-purple flex items-center justify-center font-orbitron font-bold text-xs text-white">C</div>
            <span className="font-orbitron text-lg tracking-tighter uppercase font-black text-white">Cosmic Music</span>
          </div>
          <p className="font-rajdhani text-gray-500 text-sm tracking-widest max-w-xs text-center md:text-left text-white/50">
            Redefining interactive music performance with AI and WebGL.
          </p>
        </div>
        
        <div className="flex gap-12 text-white/50 font-rajdhani text-[12px] tracking-[0.2em] uppercase font-bold">
          <div className="flex flex-col gap-4">
            <h4 className="text-white/80">PRODUCT</h4>
            <a href="#" className="hover:text-purple-400 transition-colors">APP</a>
            <a href="#" className="hover:text-purple-400 transition-colors">TUTORIAL</a>
            <a href="#" className="hover:text-purple-400 transition-colors">PRICING</a>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="text-white/80">SOCIAL</h4>
            <a href="#" className="hover:text-purple-400 transition-colors">DISCORD</a>
            <a href="#" className="hover:text-purple-400 transition-colors">TWITTER</a>
            <a href="#" className="hover:text-purple-400 transition-colors">GITHUB</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

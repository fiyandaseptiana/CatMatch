import React, { useState } from 'react';

interface AnimatedCatMascotProps {
  mood?: 'happy' | 'playful' | 'curious' | 'sleeping';
}

// Synthesize authentic realistic cat sounds using browser Web Audio API
const playCatSound = (type: number) => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    if (type % 4 === 0) {
      // 1. Classic cute realistic meow ("Mee-ooww~")
      // Dual oscillator for vocal formant harmonics
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      filter.type = 'bandpass';
      filter.Q.value = 3.5;

      // Realistic pitch curve for cat meow: starts ~480Hz, slides up to ~780Hz, then drops to ~420Hz
      osc1.frequency.setValueAtTime(450, now);
      osc1.frequency.exponentialRampToValueAtTime(780, now + 0.18);
      osc1.frequency.exponentialRampToValueAtTime(400, now + 0.58);

      osc2.frequency.setValueAtTime(450 * 1.5, now);
      osc2.frequency.exponentialRampToValueAtTime(780 * 1.5, now + 0.18);
      osc2.frequency.exponentialRampToValueAtTime(400 * 1.5, now + 0.58);

      // Formant filter glide: creates the "m - eee - oo - w" mouth shaping
      filter.frequency.setValueAtTime(650, now);
      filter.frequency.exponentialRampToValueAtTime(1400, now + 0.16);
      filter.frequency.exponentialRampToValueAtTime(600, now + 0.55);

      // Amplitude envelope
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(0.28, now + 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.65);
      osc2.stop(now + 0.65);

    } else if (type % 4 === 1) {
      // 2. Playful high-pitched kitten chirrup ("Nyaa / Prr-mew!")
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);

      osc.frequency.setValueAtTime(560, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.38);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.45);

    } else if (type % 4 === 2) {
      // 3. Purring vibration ("Purrrrrr...")
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(95, now); // Deep soothing throat frequency

      // 24Hz rumble vibration
      lfo.frequency.setValueAtTime(24, now);
      lfoGain.gain.setValueAtTime(45, now);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.1);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

      osc.connect(gain);
      gain.connect(ctx.destination);

      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 1.0);
      osc.stop(now + 1.0);

    } else {
      // 4. Playful Tiger chirp/rawr ("Rawrr-meow!")
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';

      osc1.frequency.setValueAtTime(320, now);
      osc1.frequency.exponentialRampToValueAtTime(620, now + 0.15);
      osc1.frequency.exponentialRampToValueAtTime(340, now + 0.52);

      osc2.frequency.setValueAtTime(324, now); // Chorus detune
      osc2.frequency.exponentialRampToValueAtTime(628, now + 0.15);
      osc2.frequency.exponentialRampToValueAtTime(344, now + 0.52);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.6);
      osc2.stop(now + 0.6);
    }
  } catch (err) {
    console.warn('Audio playback error:', err);
  }
};

export const AnimatedCatMascot: React.FC<AnimatedCatMascotProps> = ({ mood: _mood = 'playful' }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [meowText, setMeowText] = useState<string | null>(null);

  const meowSounds = ['Meow~ 🐾', 'Purrr... ✨', 'Nyaa! 🐱', 'Rawrr! 🐯', 'Ngeong~ ❤️'];

  const handleClick = () => {
    const nextCount = clickCount + 1;
    setClickCount(nextCount);
    
    // Play real audio sound!
    playCatSound(nextCount);

    const sound = meowSounds[nextCount % meowSounds.length];
    setMeowText(sound);
    setTimeout(() => {
      setMeowText(null);
    }, 1800);
  };

  return (
    <div 
      className="relative flex flex-col items-center justify-center cursor-pointer select-none group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      title="Klik aku untuk dengar suara meow nyataku!"
    >
      {/* Floating Meow Speech Bubble */}
      {meowText && (
        <div className="absolute -top-10 z-20 px-4 py-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-sm shadow-glow-orange border-2 border-white animate-bounce">
          {meowText}
          <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-3.5 h-3.5 bg-amber-500 rotate-45 border-r-2 border-b-2 border-white" />
        </div>
      )}

      {/* SVG Tiger-Striped Cyber Cat (Bigger Size: 240px to 320px) */}
      <div className={`relative transition-all duration-300 ${isHovered ? 'scale-105 -translate-y-2' : ''}`}>
        <svg
          viewBox="0 0 240 240"
          className="w-56 h-56 sm:w-80 sm:h-80 md:w-88 md:h-88 filter drop-shadow-[0_14px_28px_rgba(249,115,22,0.3)]"
        >
          {/* Glowing Aura / Halo */}
          <circle cx="120" cy="120" r="95" className="fill-orange-400/15 animate-pulse" />
          <circle cx="120" cy="120" r="75" className="fill-amber-300/25" />

          {/* Cat Tail (Wagging Animation) */}
          <g className="animate-cat-tail origin-bottom-right" style={{ transformOrigin: '170px 170px' }}>
            {/* Tail Base */}
            <path
              d="M165 170 C195 160, 215 130, 205 95 C200 78, 185 85, 188 98 C192 115, 180 145, 155 158 Z"
              fill="url(#tigerOrangeGrad)"
            />
            {/* Tiger Stripes on Tail */}
            <path d="M196 110 L204 116 L195 124 Z" fill="#9a3412" />
            <path d="M188 132 L198 138 L186 146 Z" fill="#9a3412" />
            <path d="M174 150 L184 156 L170 162 Z" fill="#9a3412" />
            {/* Tail Tip */}
            <path
              d="M205 95 C202 85, 186 86, 189 97 C192 102, 200 102, 205 95 Z"
              fill="#7c2d12"
            />
          </g>

          {/* Cat Body (Chubby Cute sitting pose) */}
          <ellipse cx="120" cy="165" rx="55" ry="46" fill="url(#tigerOrangeGrad)" />
          
          {/* Body Tiger Stripes (Side flanks) */}
          <path d="M72 155 Q85 157 92 154 Q84 162 74 165 Z" fill="#9a3412" />
          <path d="M68 170 Q82 173 90 170 Q81 178 70 180 Z" fill="#9a3412" />
          <path d="M168 155 Q155 157 148 154 Q156 162 166 165 Z" fill="#9a3412" />
          <path d="M172 170 Q158 173 150 170 Q159 178 170 180 Z" fill="#9a3412" />

          {/* Cat Belly (Lighter creamy orange) */}
          <ellipse cx="120" cy="170" rx="32" ry="34" fill="#ffedd5" />

          {/* Paws */}
          {/* Left Front Paw */}
          <g className={isHovered ? 'animate-bounce' : ''}>
            <ellipse cx="98" cy="198" rx="14" ry="11" fill="#fff7ed" stroke="#ea580c" strokeWidth="1.5" />
            <circle cx="94" cy="195" r="2" fill="#fb923c" />
            <circle cx="98" cy="193" r="2" fill="#fb923c" />
            <circle cx="102" cy="195" r="2" fill="#fb923c" />
          </g>
          {/* Right Front Paw */}
          <g className={isHovered ? 'animate-bounce' : ''}>
            <ellipse cx="142" cy="198" rx="14" ry="11" fill="#fff7ed" stroke="#ea580c" strokeWidth="1.5" />
            <circle cx="138" cy="195" r="2" fill="#fb923c" />
            <circle cx="142" cy="193" r="2" fill="#fb923c" />
            <circle cx="146" cy="195" r="2" fill="#fb923c" />
          </g>

          {/* Head & Ears Container (Floating/Bouncing) */}
          <g className="animate-cat-sway origin-center" style={{ transformOrigin: '120px 105px' }}>
            {/* Left Ear */}
            <g className="animate-ear-wiggle-left origin-bottom-left" style={{ transformOrigin: '82px 75px' }}>
              <polygon points="70,80 82,25 106,66" fill="#ea580c" />
              <polygon points="76,75 84,38 100,67" fill="#fed7aa" />
              {/* Ear Tip Tiger Stripe */}
              <polygon points="80,32 82,25 87,36" fill="#7c2d12" />
            </g>

            {/* Right Ear */}
            <g className="animate-ear-wiggle-right origin-bottom-right" style={{ transformOrigin: '158px 75px' }}>
              <polygon points="170,80 158,25 134,66" fill="#ea580c" />
              <polygon points="164,75 156,38 140,67" fill="#fed7aa" />
              {/* Ear Tip Tiger Stripe */}
              <polygon points="160,32 158,25 153,36" fill="#7c2d12" />
            </g>

            {/* Head Base */}
            <circle cx="120" cy="100" r="48" fill="url(#tigerOrangeGrad)" />

            {/* Tiger Forehead Stripes (Classic Tiger / Tabby M Motif) */}
            <path
              d="M120 60 L123 74 L120 78 L117 74 Z"
              fill="#7c2d12"
            />
            {/* Left Forehead Stripes */}
            <path d="M112 63 L115 72 L106 67 Z" fill="#7c2d12" />
            <path d="M104 68 L110 75 L98 73 Z" fill="#7c2d12" />
            {/* Right Forehead Stripes */}
            <path d="M128 63 L125 72 L134 67 Z" fill="#7c2d12" />
            <path d="M136 68 L130 75 L142 73 Z" fill="#7c2d12" />

            {/* Tiger Cheek Stripes (Left) */}
            <path d="M74 100 Q86 102 91 100 Q84 106 75 108 Z" fill="#7c2d12" />
            <path d="M76 112 Q88 113 93 111 Q86 118 78 120 Z" fill="#7c2d12" />

            {/* Tiger Cheek Stripes (Right) */}
            <path d="M166 100 Q154 102 149 100 Q156 106 165 108 Z" fill="#7c2d12" />
            <path d="M164 112 Q152 113 147 111 Q154 118 162 120 Z" fill="#7c2d12" />

            {/* Big Expressive Anime/Cyber Cat Eyes */}
            {/* Left Eye */}
            <g className={isHovered ? 'scale-105' : ''}>
              <ellipse cx="102" cy="100" rx="10" ry="12" fill="#431407" />
              {/* Cyber/Amber Iris */}
              <ellipse cx="102" cy="100" rx="9" ry="11" fill="#f59e0b" />
              <ellipse cx="102" cy="100" rx="5" ry="9" fill="#291206" />
              {/* Sparkle Highlights */}
              <circle cx="99" cy="95" r="3.5" fill="#ffffff" />
              <circle cx="105" cy="104" r="1.5" fill="#ffffff" />
            </g>

            {/* Right Eye */}
            <g className={isHovered ? 'scale-105' : ''}>
              <ellipse cx="138" cy="100" rx="10" ry="12" fill="#431407" />
              {/* Cyber/Amber Iris */}
              <ellipse cx="138" cy="100" rx="9" ry="11" fill="#f59e0b" />
              <ellipse cx="138" cy="100" rx="5" ry="9" fill="#291206" />
              {/* Sparkle Highlights */}
              <circle cx="135" cy="95" r="3.5" fill="#ffffff" />
              <circle cx="141" cy="104" r="1.5" fill="#ffffff" />
            </g>

            {/* Cute Nose (Pinkish Amber) */}
            <polygon points="120,113 115,108 125,108" fill="#f43f5e" />

            {/* Cat Snout / Mouth */}
            <path
              d="M120 113 L120 118 M120 118 Q113 124 108 120 M120 118 Q127 124 132 120"
              stroke="#7c2d12"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />

            {/* Cute Cheek Blush */}
            <ellipse cx="90" cy="115" rx="7" ry="4" fill="#fb7185" opacity="0.5" />
            <ellipse cx="150" cy="115" rx="7" ry="4" fill="#fb7185" opacity="0.5" />

            {/* Warm Visible Whiskers */}
            {/* Left Whiskers */}
            <line x1="102" y1="116" x2="65" y2="112" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
            <line x1="102" y1="119" x2="63" y2="123" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
            <line x1="102" y1="122" x2="68" y2="133" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />

            {/* Right Whiskers */}
            <line x1="138" y1="116" x2="175" y2="112" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
            <line x1="138" y1="119" x2="177" y2="123" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
            <line x1="138" y1="122" x2="172" y2="133" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />

            {/* Bright Warm Collar with Bell/Core */}
            <path
              d="M96 142 Q120 152 144 142"
              stroke="#e11d48"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
            {/* Glowing Cyber Bell Tag */}
            <circle cx="120" cy="148" r="6" fill="#facc15" stroke="#f97316" strokeWidth="2" className="animate-pulse" />
            <circle cx="120" cy="148" r="2" fill="#ffffff" />
          </g>

          {/* Color Gradients Definition */}
          <defs>
            <linearGradient id="tigerOrangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};

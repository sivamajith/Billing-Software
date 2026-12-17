import { motion } from 'framer-motion';
import React from 'react';

// Liquid Glass Card Component with lightweight GPU-friendly styling
export const LiquidGlassCard = React.forwardRef(({ children, style, ...props }, ref) => (
  <div
    ref={ref}
    style={{
      background: 'rgba(255, 255, 255, 0.92)',
      borderRadius: '20px',
      border: '1px solid rgba(255, 255, 255, 0.95)',
      boxShadow: '0 10px 30px rgba(15, 35, 80, 0.07)',
      padding: '24px',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      ...style,
    }}
    {...props}
  >
    {children}
  </div>
));

LiquidGlassCard.displayName = 'LiquidGlassCard';

// Gradient Text Component
export const GradientText = ({ children, ...props }) => (
  <span
    style={{
      background: 'linear-gradient(135deg, #1b365d, #ffc344)',
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      fontWeight: 700,
      ...props.style,
    }}
    {...props}
  >
    {children}
  </span>
);

// Animated Counter Component
export const AnimatedCounter = ({ value, prefix = '', suffix = '', duration = 2 }) => {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    let start = 0;
    const increment = Math.max(1, value / (duration * 60));
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [value, duration]);

  return (
    <span>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
};

// Lightweight Card wrapper (no heavy 3D perspective/blur lag)
export const FloatingCard3D = ({ children, ...props }) => (
  <div
    style={{
      transition: 'transform 0.2s ease',
    }}
    {...props}
  >
    {children}
  </div>
);

// Shimmer Loading Effect
export const ShimmerEffect = () => (
  <motion.div
    style={{
      background: 'linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0.08) 100%)',
      backgroundSize: '200% 100%',
      borderRadius: '10px',
      minHeight: '10px',
    }}
    animate={{
      backgroundPosition: ['200% 0', '-200% 0'],
    }}
    transition={{
      duration: 1.6,
      repeat: Infinity,
      ease: 'linear',
    }}
  />
);

// Enterprise Button
export const NeonButton = ({ children, ...props }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    style={{
      background: 'linear-gradient(135deg, #1b365d, #3b67a7)',
      color: '#ffffff',
      border: 'none',
      padding: '12px 28px',
      borderRadius: '13px',
      fontWeight: 700,
      fontSize: '0.95rem',
      cursor: 'pointer',
      boxShadow: '0 18px 32px rgba(27, 54, 93, 0.22)',
      textTransform: 'none',
      transition: 'all 0.25s ease',
    }}
    {...props}
  >
    {children}
  </motion.button>
);

// Clean HD Background Gradient (static GPU layer for zero-lag rendering)
export const AnimatedBackgroundGradient = ({ darkMode }) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: -1,
      background: darkMode
        ? 'radial-gradient(circle at 20% 20%, rgba(59, 164, 255, 0.12) 0%, transparent 35%), ' +
          'radial-gradient(circle at 80% 80%, rgba(239, 25, 60, 0.1) 0%, transparent 35%), ' +
          'linear-gradient(135deg, #07101f 0%, #121f3b 100%)'
        : 'radial-gradient(circle at 12% 18%, rgba(255, 255, 255, 0.95) 0%, transparent 40%), ' +
          'radial-gradient(circle at 85% 15%, rgba(191, 219, 254, 0.55) 0%, transparent 42%), ' +
          'radial-gradient(circle at 15% 88%, rgba(254, 205, 211, 0.42) 0%, transparent 42%), ' +
          'radial-gradient(circle at 88% 88%, rgba(254, 205, 211, 0.35) 0%, transparent 38%), ' +
          'linear-gradient(135deg, #eef4ff 0%, #f8fbff 50%, #e5efff 100%)',
      pointerEvents: 'none',
    }}
  />
);

// Glass Morphism Container
export const GlassMorphismContainer = ({ children }) => (
  <div
    style={{
      background: 'rgba(255, 255, 255, 0.88)',
      backdropFilter: 'blur(18px)',
      WebkitBackdropFilter: 'blur(18px)',
      border: '1px solid rgba(27, 54, 93, 0.08)',
      borderRadius: '22px',
      padding: '32px',
      boxShadow: '0 20px 45px rgba(27, 54, 93, 0.12)',
    }}
  >
    {children}
  </div>
);

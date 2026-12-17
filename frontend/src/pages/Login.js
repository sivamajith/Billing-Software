import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  Alert,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  MailOutline,
  LockOutlined,
  Bolt,
  VerifiedUser,
  TrendingUp,
  Login as LoginIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const DotGrid = ({ sx }) => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'absolute',
      display: { xs: 'none', sm: 'grid' },
      gridTemplateColumns: 'repeat(10, 6px)',
      gap: '8px',
      pointerEvents: 'none',
      zIndex: 1,
      ...sx,
    }}
  >
    {Array.from({ length: 40 }).map((_, i) => {
      const col = i % 10;
      const opacity = Math.max(0.08, 0.55 - col * 0.05);
      return (
        <Box
          key={i}
          sx={{
            width: 5,
            height: 5,
            borderRadius: '50%',
            backgroundColor: `rgba(37, 117, 252, ${opacity})`,
          }}
        />
      );
    })}
  </Box>
);

const BillingProLogo = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 1.75 } }}>
    <Box
      component="img"
      src="/images/billingpro-logo.jpg"
      alt="BillingPro Logo"
      sx={{
        width: { xs: 48, sm: 56, md: 60 },
        height: { xs: 48, sm: 56, md: 60 },
        borderRadius: '14px',
        objectFit: 'cover',
        boxShadow: '0 4px 14px rgba(10, 27, 62, 0.14)',
        flexShrink: 0,
      }}
    />
    <Box sx={{ textAlign: 'left' }}>
      <Typography
        sx={{
          fontSize: { xs: '1.65rem', sm: '2rem', md: '2.1rem', lg: '2.25rem' },
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          color: '#0A1B3E',
        }}
      >
        Billing
        <Box component="span" sx={{ color: '#1472FF' }}>
          Pro
        </Box>
      </Typography>
      <Typography
        sx={{
          fontSize: { xs: '0.74rem', sm: '0.82rem' },
          fontWeight: 600,
          color: '#334155',
          letterSpacing: '0.02em',
          mt: 0.3,
        }}
      >
        Smart &bull; Simple &bull; Secure.
      </Typography>
    </Box>
  </Box>
);

const DeskIllustration = () => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'relative',
      width: '100%',
      maxWidth: { md: 380, lg: 460 },
      mt: { md: 2.5, lg: 3 },
      userSelect: 'none',
    }}
  >
    <svg viewBox="0 0 520 220" width="100%" height="auto" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="deskTop" x1="0" y1="180" x2="520" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6F1FF" />
          <stop offset="50%" stopColor="#F5F9FF" />
          <stop offset="100%" stopColor="#CBE0FF" />
        </linearGradient>
        <linearGradient id="laptopBezel" x1="130" y1="30" x2="335" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#263B5E" />
          <stop offset="100%" stopColor="#0E1B33" />
        </linearGradient>
        <linearGradient id="laptopBase" x1="95" y1="158" x2="355" y2="178" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8CEE8" />
          <stop offset="50%" stopColor="#EBF3FF" />
          <stop offset="100%" stopColor="#8AAAD1" />
        </linearGradient>
        <linearGradient id="printerBody" x1="355" y1="98" x2="465" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2C4975" />
          <stop offset="55%" stopColor="#162A4C" />
          <stop offset="100%" stopColor="#0B172E" />
        </linearGradient>
        <linearGradient id="potGrad" x1="34" y1="126" x2="104" y2="184" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#C4D7ED" />
        </linearGradient>
        <linearGradient id="leafDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
        <linearGradient id="leafMid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Glossy Desk Surface */}
      <ellipse cx="260" cy="192" rx="255" ry="26" fill="url(#deskTop)" />
      <ellipse cx="215" cy="178" rx="135" ry="10" fill="#6488B8" fillOpacity="0.18" />
      <ellipse cx="412" cy="192" rx="68" ry="11" fill="#0B172E" fillOpacity="0.2" />
      <ellipse cx="68" cy="184" rx="45" ry="8" fill="#0B172E" fillOpacity="0.16" />

      {/* Potted Plant */}
      <g>
        {/* Back leaves */}
        <path d="M68 128 C55 95, 22 86, 16 74 C36 74, 58 92, 68 124 Z" fill="url(#leafDark)" />
        <path d="M68 126 C72 86, 62 48, 69 32 C82 54, 80 92, 72 126 Z" fill="url(#leafMid)" />
        <path d="M71 128 C86 92, 114 78, 126 70 C106 90, 88 106, 74 128 Z" fill="url(#leafDark)" />
        {/* Front leaves */}
        <path d="M64 130 C44 112, 22 110, 12 106 C32 98, 54 108, 68 128 Z" fill="url(#leafMid)" />
        <path d="M72 130 C92 108, 116 108, 126 104 C108 94, 86 104, 70 128 Z" fill="url(#leafMid)" />
        <path d="M67 128 C54 96, 40 66, 38 50 C54 66, 62 94, 70 126 Z" fill="url(#leafDark)" />
        <path d="M71 128 C86 94, 102 64, 106 48 C88 64, 78 94, 70 126 Z" fill="url(#leafMid)" />
        {/* Pot */}
        <path d="M36 128 H102 L92 178 C91 182 86 184 69 184 C52 184 47 182 46 178 L36 128 Z" fill="url(#potGrad)" />
        <ellipse cx="69" cy="128" rx="33" ry="6" fill="#E2EEFA" stroke="#B7CDE4" strokeWidth="1.5" />
        <ellipse cx="69" cy="128" rx="28" ry="4" fill="#3B2F2F" />
      </g>

      {/* Open Laptop */}
      <g>
        {/* Lid / Screen Bezel */}
        <path d="M138 34 C138 28 142 24 148 24 H324 C330 24 334 28 334 34 L322 152 H126 L138 34 Z" fill="url(#laptopBezel)" />
        {/* Screen */}
        <path d="M145 34 H324 L313 144 H134 L145 34 Z" fill="#FFFFFF" />
        {/* Screen Top Accent */}
        <path d="M145 34 H324 L323 41 H144 L145 34 Z" fill="#EBF4FF" />
        {/* Invoice Text & Left Column */}
        <text x="155" y="60" fill="#0F295C" fontSize="15" fontWeight="800" fontFamily="sans-serif">
          Invoice
        </text>
        <rect x="155" y="70" width="66" height="9" rx="2.5" fill="#1B75FF" />
        <rect x="155" y="86" width="62" height="5" rx="2" fill="#93C5FD" />
        <rect x="155" y="96" width="52" height="5" rx="2" fill="#BFDBFE" />
        <rect x="155" y="106" width="58" height="5" rx="2" fill="#BFDBFE" />
        <rect x="155" y="116" width="46" height="5" rx="2" fill="#DBEAFE" />
        {/* Right Column Bar Chart */}
        <rect x="235" y="112" width="11" height="22" rx="2" fill="#60A5FA" />
        <rect x="251" y="98" width="11" height="36" rx="2" fill="#3B82F6" />
        <rect x="267" y="82" width="11" height="52" rx="2" fill="#2563EB" />
        <rect x="283" y="64" width="11" height="70" rx="2" fill="#1D4ED8" />
        {/* Laptop Keyboard Base */}
        <path d="M126 152 H322 L352 169 C356 172 354 176 348 176 H102 C96 176 94 172 98 169 L126 152 Z" fill="url(#laptopBase)" />
        <path d="M132 155 H316 L332 165 H116 L132 155 Z" fill="#8FA8C8" fillOpacity="0.45" />
        <rect x="196" y="167" width="46" height="5" rx="2" fill="#94ACC9" fillOpacity="0.7" />
      </g>

      {/* Thermal Receipt Printer */}
      <g>
        {/* Paper Receipt */}
        <path
          d="M388 58 C398 54, 424 54, 434 62 L428 112 H380 L388 58 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1"
        />
        <rect x="394" y="68" width="26" height="3.5" rx="1.5" fill="#94A3B8" />
        <rect x="392" y="76" width="28" height="3" rx="1.5" fill="#CBD5E1" />
        <rect x="391" y="83" width="22" height="3" rx="1.5" fill="#CBD5E1" />
        <rect x="389" y="90" width="27" height="3" rx="1.5" fill="#94A3B8" />

        {/* Printer Top & Front */}
        <path d="M366 106 C368 98 375 94 384 94 H444 C452 94 459 99 462 108 L468 158 C469 169 462 178 450 182 L390 192 C376 194 364 186 361 172 L355 138 C353 124 358 114 366 106 Z" fill="url(#printerBody)" />
        {/* Printer Slot */}
        <path d="M376 108 H434 L431 114 H373 L376 108 Z" fill="#050D1E" />
        {/* Printer Front Face Highlight */}
        <path d="M362 132 H446 C453 132 458 137 458 144 V168 C458 175 452 181 444 182 L374 188 C366 189 360 183 359 174 L356 144 C355 137 358 132 362 132 Z" fill="#1E3A68" />
        <circle cx="441" cy="145" r="3" fill="#38BDF8" />
        <rect x="374" y="143" width="44" height="4" rx="2" fill="#0F2347" />
      </g>
    </svg>
  </Box>
);

const Login = () => {
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) {
      setError('Email and password are required');
      return;
    }
    setLoading(true);
    try {
      const normalizedEmail = form.email.trim().toLowerCase();
      const data = await login(normalizedEmail, form.password);
      navigate(getDashboardPath(data.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: {
          xs: `linear-gradient(135deg, rgba(241, 246, 255, 0.84) 0%, rgba(255, 255, 255, 0.82) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`,
          sm: `linear-gradient(135deg, rgba(241, 246, 255, 0.78) 0%, rgba(255, 255, 255, 0.74) 50%, rgba(224, 237, 255, 0.80) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`,
          md: `linear-gradient(135deg, rgba(241, 246, 255, 0.74) 0%, rgba(255, 255, 255, 0.68) 45%, rgba(220, 235, 255, 0.76) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`,
          lg: `linear-gradient(135deg, rgba(241, 246, 255, 0.70) 0%, rgba(255, 255, 255, 0.64) 45%, rgba(220, 235, 255, 0.72) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`,
        },
        backgroundSize: { xs: 'cover', sm: 'cover', md: 'cover', lg: 'cover' },
        backgroundPosition: { xs: '72% center', sm: '65% center', md: 'center center', lg: 'center center' },
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: { xs: 'scroll', sm: 'scroll', md: 'fixed', lg: 'fixed' },
        px: { xs: 2, sm: 3.5, md: 4.5, lg: 8 },
        py: { xs: 3.5, sm: 4.5, md: 4, lg: 5 },
        zIndex: 2,
      }}
    >
      {/* Soft Bright Office Architectural Backdrop on Left */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `
            radial-gradient(circle at 15% 22%, rgba(255,255,255,0.95) 0%, rgba(235,245,255,0.6) 40%, transparent 65%),
            radial-gradient(circle at 82% 20%, rgba(0, 119, 255, 0.16) 0%, transparent 45%),
            radial-gradient(circle at 75% 88%, rgba(0, 92, 230, 0.2) 0%, transparent 45%)
          `,
        }}
      />

      {/* Left Window Frame Accent */}
      <Box
        aria-hidden="true"
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'absolute',
          left: 0,
          top: '8%',
          width: '7%',
          height: '62%',
          borderRight: '3px solid rgba(147, 197, 253, 0.35)',
          background: 'linear-gradient(90deg, rgba(219, 234, 254, 0.55), rgba(255, 255, 255, 0.25))',
          pointerEvents: 'none',
        }}
      />

      {/* Sweeping 3D Blue & Gold Ribbons */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <svg
          viewBox="0 0 1440 810"
          preserveAspectRatio="xMidYMid slice"
          width="100%"
          height="100%"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="ribbonBlue1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="45%" stopColor="#0052D4" />
              <stop offset="100%" stopColor="#061E54" />
            </linearGradient>
            <linearGradient id="ribbonBlue2" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#1D6FF2" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#082461" />
            </linearGradient>
            <linearGradient id="goldEdge" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#E5A93B" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FEF08A" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          {/* Upper-right sweeping wave behind card */}
          <path
            d="M740 -20 C670 110, 620 260, 740 310 C860 360, 1220 120, 1460 180 L1460 -20 Z"
            fill="url(#ribbonBlue1)"
            opacity="0.9"
          />
          <path
            d="M742 -18 C672 112, 624 260, 742 308"
            stroke="url(#goldEdge)"
            strokeWidth="3.5"
            fill="none"
          />

          {/* Mid-right to bottom-left sweeping ribbon */}
          <path
            d="M280 820 C510 610, 960 440, 1460 310 L1460 820 Z"
            fill="url(#ribbonBlue2)"
            opacity="0.88"
          />
          <path
            d="M285 818 C512 608, 962 438, 1460 308"
            stroke="url(#goldEdge)"
            strokeWidth="4"
            fill="none"
          />

          {/* Deep corner wave bottom-right */}
          <path
            d="M840 820 C1040 650, 1260 560, 1460 520 L1460 820 Z"
            fill="#071D4E"
            opacity="0.72"
          />

          {/* Subtle translucent light-blue wave bottom-left */}
          <path
            d="M-20 640 C160 620, 320 690, 480 820 L-20 820 Z"
            fill="#60A5FA"
            opacity="0.22"
          />
        </svg>
      </Box>

      {/* Halftone Dot Patterns */}
      <DotGrid sx={{ top: { xs: 16, md: 28 }, left: { xs: 16, md: 32 } }} />
      <DotGrid sx={{ bottom: { xs: 16, md: 28 }, right: { xs: 16, md: 32 }, transform: 'rotate(180deg)' }} />

      {/* Main Content Container */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 1240,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr', lg: '1.1fr 0.9fr' },
          alignItems: 'center',
          gap: { xs: 4, sm: 5, md: 4, lg: 6 },
        }}
      >
        {/* LEFT COLUMN: Branding, Headline, Features & Desk Illustration */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: { xs: 'center', md: 'flex-start' },
            textAlign: { xs: 'center', md: 'left' },
          }}
        >
          <BillingProLogo />

          {/* Main Headline */}
          <Box sx={{ mt: { xs: 2.5, sm: 3, md: 3, lg: 4 }, mb: { xs: 1.5, sm: 2 } }}>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: '1.9rem', sm: '2.45rem', md: '2.6rem', lg: '3.25rem' },
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: '-0.025em',
                color: '#0A1938',
              }}
            >
              Modern Billing,
              <Box
                component="span"
                sx={{
                  display: 'block',
                  background: 'linear-gradient(90deg, #136BF2 0%, #0095FF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Smarter Business.
              </Box>
            </Typography>
            {/* Glowing Blue Underline Swoop */}
            <Box
              sx={{
                mt: 0.75,
                mx: { xs: 'auto', md: 0 },
                width: { xs: 185, sm: 250, md: 270, lg: 320 },
                height: 4,
                borderRadius: '999px',
                background: 'linear-gradient(90deg, rgba(19,107,242,0.05) 0%, #1D82FF 45%, rgba(0,168,255,0.05) 100%)',
                boxShadow: '0 2px 12px rgba(29, 130, 255, 0.4)',
              }}
            />
          </Box>

          {/* Subtitle */}
          <Typography
            sx={{
              fontSize: { xs: '0.94rem', sm: '1.05rem', md: '1.05rem', lg: '1.15rem' },
              fontWeight: 500,
              color: '#1E293B',
              lineHeight: 1.55,
              maxWidth: { xs: 360, sm: 440, md: 400, lg: 420 },
              mb: { xs: 2.5, sm: 3, md: 3, lg: 3.5 },
            }}
          >
            Streamline your billing process with speed, security and ease.
          </Typography>

          {/* 3 Feature Highlights */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: { xs: 'space-between', sm: 'center', md: 'flex-start' },
              gap: { xs: 1, sm: 2.5, md: 2, lg: 3 },
              width: { xs: '100%', sm: 'auto' },
              maxWidth: { xs: 340, sm: 'none' },
            }}
          >
            {[
              { icon: <Bolt sx={{ fontSize: { xs: 22, sm: 25, md: 26 }, color: '#1472FF' }} />, label: 'Fast & Reliable' },
              { icon: <VerifiedUser sx={{ fontSize: { xs: 20, sm: 23, md: 24 }, color: '#1472FF' }} />, label: 'Secure Access' },
              { icon: <TrendingUp sx={{ fontSize: { xs: 21, sm: 24, md: 25 }, color: '#1472FF' }} />, label: 'Real-Time Insights' },
            ].map((item, idx) => (
              <React.Fragment key={item.label}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: { xs: 0.75, sm: 1 } }}>
                  <Box
                    sx={{
                      width: { xs: 44, sm: 50, md: 48, lg: 52 },
                      height: { xs: 44, sm: 50, md: 48, lg: 52 },
                      borderRadius: { xs: '12px', sm: '14px' },
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(145deg, rgba(255,255,255,0.92), rgba(219,234,254,0.8))',
                      border: '1px solid rgba(147, 197, 253, 0.55)',
                      boxShadow: '0 8px 20px rgba(20, 114, 255, 0.12)',
                    }}
                  >
                    {item.icon}
                  </Box>
                  <Typography
                    sx={{
                      fontSize: { xs: '0.72rem', sm: '0.8rem', md: '0.78rem', lg: '0.82rem' },
                      fontWeight: 600,
                      color: '#0F172A',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.label}
                  </Typography>
                </Box>
                {idx < 2 && (
                  <Box
                    sx={{
                      display: { xs: 'none', sm: 'block' },
                      width: '1px',
                      height: 50,
                      backgroundColor: 'rgba(100, 116, 139, 0.25)',
                    }}
                  />
                )}
              </React.Fragment>
            ))}
          </Box>

          {/* Bottom-Left Desk Illustration */}
          <Box sx={{ display: { xs: 'none', md: 'block' }, width: '100%' }}>
            <DeskIllustration />
          </Box>
        </Box>

        {/* RIGHT COLUMN: Frosted Glass Login Card */}
        <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              maxWidth: { xs: '100%', sm: 450, md: 430, lg: 470 },
              mt: { xs: 2.5, sm: 3, md: 2 },
              borderRadius: { xs: '24px', sm: '28px' },
              background: 'linear-gradient(160deg, rgba(255, 255, 255, 0.88) 0%, rgba(235, 244, 255, 0.82) 100%)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1.5px solid rgba(218, 178, 92, 0.55)',
              boxShadow: '0 28px 65px rgba(8, 30, 82, 0.22), inset 0 1px 1px rgba(255,255,255,0.9)',
              px: { xs: 2.5, sm: 4, md: 3.5, lg: 4.5 },
              pt: { xs: 5.5, sm: 6.5 },
              pb: { xs: 3, sm: 3.5 },
            }}
          >
            {/* Top Overlapping Circular Calculator Badge + Gold Divider Lines */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: 'translateY(-28%)',
                px: { xs: 3, sm: 4 },
              }}
            >
              <Box
                sx={{
                  flex: 1,
                  height: '1.5px',
                  background: 'linear-gradient(90deg, transparent, rgba(202, 158, 72, 0.7))',
                  mt: { xs: 2.6, sm: 3.2 },
                }}
              />
              <Box
                sx={{
                  width: { xs: 58, sm: 68 },
                  height: { xs: 58, sm: 68 },
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'radial-gradient(circle at 30% 30%, #16449C 0%, #071D4D 100%)',
                  border: '2.5px solid #DFB15B',
                  boxShadow: '0 10px 24px rgba(7, 29, 77, 0.35), 0 0 0 4px rgba(255,255,255,0.55)',
                  mx: 1.5,
                  flexShrink: 0,
                }}
              >
                {/* Crisp White Calculator SVG */}
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="2" width="16" height="20" rx="3" fill="white" />
                  <rect x="6.5" y="4.5" width="11" height="4" rx="1" fill="#0B2763" />
                  <circle cx="8" cy="11.5" r="1.15" fill="#0B2763" />
                  <circle cx="12" cy="11.5" r="1.15" fill="#0B2763" />
                  <circle cx="16" cy="11.5" r="1.15" fill="#0B2763" />
                  <circle cx="8" cy="15" r="1.15" fill="#0B2763" />
                  <circle cx="12" cy="15" r="1.15" fill="#0B2763" />
                  <circle cx="16" cy="15" r="1.15" fill="#0B2763" />
                  <circle cx="8" cy="18.5" r="1.15" fill="#0B2763" />
                  <circle cx="12" cy="18.5" r="1.15" fill="#0B2763" />
                  <circle cx="16" cy="18.5" r="1.15" fill="#0B2763" />
                </svg>
              </Box>
              <Box
                sx={{
                  flex: 1,
                  height: '1.5px',
                  background: 'linear-gradient(90deg, rgba(202, 158, 72, 0.7), transparent)',
                  mt: { xs: 2.6, sm: 3.2 },
                }}
              />
            </Box>

            {/* Card Title */}
            <Box sx={{ textAlign: 'center', mb: { xs: 2.25, sm: 3 } }}>
              <Typography
                sx={{
                  fontSize: { xs: '1.55rem', sm: '1.85rem', md: '1.85rem', lg: '2rem' },
                  fontWeight: 800,
                  color: '#0A1938',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                }}
              >
                Welcome Back!
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: '0.88rem', sm: '0.96rem' },
                  fontWeight: 500,
                  color: '#334155',
                  mt: 0.5,
                }}
              >
                Login to your billing account
              </Typography>
            </Box>

            {error && (
              <Alert
                severity="error"
                sx={{
                  mb: 2.25,
                  borderRadius: '14px',
                  backgroundColor: 'rgba(254, 226, 226, 0.92)',
                  color: '#991B1B',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  '& .MuiAlert-icon': { color: '#DC2626' },
                }}
              >
                {error}
              </Alert>
            )}

            {/* Login Form */}
            <Box component="form" onSubmit={handleLogin}>
              <TextField
                fullWidth
                placeholder="Email Address *"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutline sx={{ color: '#0F2654', fontSize: 21 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '9999px',
                    backgroundColor: 'rgba(255, 255, 255, 0.85)',
                    color: '#0F172A',
                    fontSize: '0.96rem',
                    height: 52,
                    px: 1,
                    boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
                    '& fieldset': {
                      borderColor: 'rgba(148, 163, 184, 0.38)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(37, 99, 235, 0.5)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1A73E8',
                      borderWidth: '1.5px',
                      boxShadow: '0 0 0 3px rgba(26, 115, 232, 0.14)',
                    },
                  },
                  '& input::placeholder': {
                    color: '#64748B',
                    opacity: 1,
                  },
                }}
              />

              <TextField
                fullWidth
                placeholder="Password *"
                name="password"
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: '#0F2654', fontSize: 21 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPass(!showPass)}
                        edge="end"
                        aria-label={showPass ? 'Hide password' : 'Show password'}
                        sx={{ color: '#1E3A68', mr: 0.25 }}
                      >
                        {showPass ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: 1.25,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '9999px',
                    backgroundColor: 'rgba(255, 255, 255, 0.85)',
                    color: '#0F172A',
                    fontSize: '0.96rem',
                    height: 52,
                    px: 1,
                    boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
                    '& fieldset': {
                      borderColor: 'rgba(148, 163, 184, 0.38)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(37, 99, 235, 0.5)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1A73E8',
                      borderWidth: '1.5px',
                      boxShadow: '0 0 0 3px rgba(26, 115, 232, 0.14)',
                    },
                  },
                  '& input::placeholder': {
                    color: '#64748B',
                    opacity: 1,
                  },
                }}
              />
              {/* Demo Account Card */}
              <Box
                sx={{
                  mt: 0.5,
                  mb: { xs: 2, sm: 2.25, md: 2.25, lg: 2.5 },
                  p: { xs: 1.35, sm: 1.65, md: 1.75, lg: 1.85 },
                  borderRadius: { xs: '14px', sm: '16px', md: '16px', lg: '18px' },
                  background: 'linear-gradient(135deg, rgba(239, 246, 255, 0.95) 0%, rgba(219, 234, 254, 0.78) 100%)',
                  border: '1px solid rgba(59, 130, 246, 0.26)',
                  boxShadow: '0 4px 14px rgba(20, 114, 255, 0.08)',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: { xs: 0.75, sm: 1, md: 1, lg: 1.25 },
                    mb: { xs: 1, sm: 1.1, md: 1, lg: 1.15 },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: '0.72rem', sm: '0.76rem', md: '0.76rem', lg: '0.78rem' },
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: '#1D4ED8',
                    }}
                  >
                    Demo Account
                  </Typography>
                  <Button
                    type="button"
                    size="small"
                    onClick={() => setForm({ email: 'Demo@gmail.com', password: 'Demo123' })}
                    sx={{
                      minWidth: 0,
                      px: { xs: 1.35, sm: 1.5, md: 1.5, lg: 1.75 },
                      py: { xs: 0.25, sm: 0.3, md: 0.3, lg: 0.35 },
                      borderRadius: '9999px',
                      textTransform: 'none',
                      fontSize: { xs: '0.72rem', sm: '0.74rem', md: '0.74rem', lg: '0.76rem' },
                      fontWeight: 700,
                      color: '#FFFFFF',
                      background: 'linear-gradient(90deg, #1472FF 0%, #00A8FF 100%)',
                      boxShadow: '0 2px 8px rgba(20, 114, 255, 0.25)',
                      '&:hover': {
                        background: 'linear-gradient(90deg, #0F62E6 0%, #0095E6 100%)',
                      },
                    }}
                  >
                    Use Demo
                  </Button>
                </Box>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: 'minmax(0, 1.35fr) minmax(0, 1fr)',
                      md: '1fr',
                      lg: 'minmax(0, 1.35fr) minmax(0, 1fr)',
                    },
                    alignItems: 'center',
                    gap: { xs: 0.75, sm: 1.25, md: 0.85, lg: 1.25 },
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: { xs: 'space-between', sm: 'flex-start', md: 'space-between', lg: 'flex-start' },
                      gap: { xs: 0.75, sm: 0.6, md: 0.75, lg: 0.6 },
                      minWidth: 0,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: { xs: '0.75rem', sm: '0.78rem', md: '0.78rem', lg: '0.8rem' },
                        fontWeight: 600,
                        color: '#475569',
                        flexShrink: 0,
                      }}
                    >
                      Email:
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: { xs: '0.78rem', sm: '0.8rem', md: '0.8rem', lg: '0.82rem' },
                        fontWeight: 700,
                        color: '#0A1938',
                        backgroundColor: 'rgba(255, 255, 255, 0.88)',
                        px: { xs: 0.9, sm: 1, md: 1, lg: 1.1 },
                        py: { xs: 0.25, sm: 0.25, md: 0.25, lg: 0.3 },
                        borderRadius: '8px',
                        border: '1px solid rgba(148, 163, 184, 0.28)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: '100%',
                      }}
                    >
                      Demo@gmail.com
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: { xs: 'space-between', sm: 'flex-end', md: 'space-between', lg: 'flex-end' },
                      gap: { xs: 0.75, sm: 0.6, md: 0.75, lg: 0.6 },
                      minWidth: 0,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: { xs: '0.75rem', sm: '0.78rem', md: '0.78rem', lg: '0.8rem' },
                        fontWeight: 600,
                        color: '#475569',
                        flexShrink: 0,
                      }}
                    >
                      Password:
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: { xs: '0.78rem', sm: '0.8rem', md: '0.8rem', lg: '0.82rem' },
                        fontWeight: 700,
                        color: '#0A1938',
                        backgroundColor: 'rgba(255, 255, 255, 0.88)',
                        px: { xs: 0.9, sm: 1, md: 1, lg: 1.1 },
                        py: { xs: 0.25, sm: 0.25, md: 0.25, lg: 0.3 },
                        borderRadius: '8px',
                        border: '1px solid rgba(148, 163, 184, 0.28)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Demo123
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={loading}
                startIcon={<LoginIcon />}
                sx={{
                  height: 52,
                  borderRadius: '9999px',
                  textTransform: 'none',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  background: 'linear-gradient(90deg, #0052D4 0%, #1472FF 55%, #00A8FF 100%)',
                  boxShadow: '0 10px 26px rgba(20, 114, 255, 0.35)',
                  '&:hover': {
                    background: 'linear-gradient(90deg, #0046B8 0%, #0F62E6 55%, #0095E6 100%)',
                    boxShadow: '0 12px 30px rgba(20, 114, 255, 0.45)',
                  },
                  '&.Mui-disabled': {
                    color: 'rgba(255,255,255,0.75)',
                    background: 'linear-gradient(90deg, #6096E6 0%, #7BB4F8 100%)',
                  },
                }}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>

            </Box>

            {/* Footer Security Notice */}
            <Box
              sx={{
                mt: 2.75,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.75,
              }}
            >
              <VerifiedUser sx={{ fontSize: 17, color: '#1472FF' }} />
              <Typography sx={{ fontSize: '0.83rem', fontWeight: 500, color: '#1E293B' }}>
                Your data is safe with us
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;

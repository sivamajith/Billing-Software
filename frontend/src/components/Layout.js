import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Box,
  Chip,
  CircularProgress,
  ClickAwayListener,
  Divider,
  Drawer,
  IconButton,
  InputBase,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  AccountBalance,
  Analytics,
  ArrowForward,
  Assessment,
  Close,
  Dashboard,
  DarkMode,
  Group,
  Inventory,
  Inventory2Outlined,
  KeyboardArrowDown,
  LightMode,
  LocalShipping,
  Logout,
  Menu as MenuIcon,
  NotificationsNone,
  People,
  PersonOutline,
  PointOfSale,
  Receipt,
  ReceiptLong,
  Schedule,
  Search,
  Settings,
  ShoppingCart,
  Store,
  VerifiedUser,
  Warning,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { customersAPI, invoicesAPI, productsAPI, shopsAPI } from '../services/api';

const drawerWidth = 248;

const BillingProSidebarLogo = ({ shopName, isAdmin }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.25, pt: 2.25, pb: 1.5 }}>
    <Box
      component="img"
      src="/images/billingpro-logo.jpg"
      alt="BillingPro Logo"
      sx={{
        width: 44,
        height: 44,
        borderRadius: '12px',
        objectFit: 'cover',
        border: '1px solid rgba(13, 27, 62, 0.12)',
        boxShadow: '0 2px 8px rgba(13, 27, 62, 0.08)',
        flexShrink: 0,
      }}
    />
    <Box sx={{ minWidth: 0 }}>
      <Typography
        noWrap
        sx={{
          fontSize: '1.35rem',
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          color: '#0d1b3e',
        }}
      >
        {isAdmin ? (
          'AdminPanel'
        ) : (
          <>
            Billing
            <Box component="span" sx={{ color: '#ef193c' }}>
              Pro
            </Box>
          </>
        )}
      </Typography>
      <Typography
        noWrap
        sx={{
          fontSize: '0.68rem',
          fontWeight: 600,
          color: '#64748b',
          mt: 0.25,
        }}
      >
        {shopName || 'Smart • Simple • Secure'}
      </Typography>
    </Box>
  </Box>
);

const Layout = ({ children, title, toggleTheme, darkMode, lowStockCount = 0 }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [activeResultIdx, setActiveResultIdx] = useState(-1);
  const [searchCache, setSearchCache] = useState({
    loadedFor: null,
    products: [],
    customers: [],
    invoices: [],
    shops: [],
  });
  const searchInputRef = useRef(null);
  const mobileSearchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, shop, logout } = useAuth();

  const isDark = theme.palette.mode === 'dark';
  const role = user?.role;

  const shopMenus = [
    { text: 'Dashboard', icon: <Dashboard fontSize="small" />, path: role === 'cashier' ? '/cashier' : '/shop-owner' },
    { text: 'POS System', icon: <PointOfSale fontSize="small" />, path: '/pos' },
    { text: 'Products', icon: <ShoppingCart fontSize="small" />, path: '/products' },
    { text: 'Inventory', icon: <Inventory fontSize="small" />, path: '/inventory', badge: lowStockCount },
    { text: 'Invoices', icon: <Receipt fontSize="small" />, path: '/invoices' },
    { text: 'Customers', icon: <People fontSize="small" />, path: '/customers' },
    { text: 'Analytics', icon: <Analytics fontSize="small" />, path: '/analytics' },
    { text: 'Reports', icon: <Assessment fontSize="small" />, path: '/reports' },
    { text: 'Expenses', icon: <AccountBalance fontSize="small" />, path: '/expenses' },
    { text: 'Suppliers', icon: <LocalShipping fontSize="small" />, path: '/suppliers' },
    { text: 'Employees', icon: <Group fontSize="small" />, path: '/employees' },
    { text: 'Settings', icon: <Settings fontSize="small" />, path: '/settings' },
  ];

  const adminPath = process.env.REACT_APP_ADMIN_SECRET_PATH || 'x7k9-super-admin-portal';
  const adminMenus = [
    { text: 'Platform Dashboard', icon: <Dashboard fontSize="small" />, path: `/${adminPath}` },
    { text: 'All Shops', icon: <Store fontSize="small" />, path: `/${adminPath}/shops` },
    { text: 'All Users', icon: <Group fontSize="small" />, path: `/${adminPath}/users` },
    { text: 'Audit Logs', icon: <Warning fontSize="small" />, path: `/${adminPath}/audit` },
    { text: 'Settings', icon: <Settings fontSize="small" />, path: '/settings' },
  ];

  const cashierMenus = [
    { text: 'Cashier Dashboard', icon: <Dashboard fontSize="small" />, path: '/cashier' },
    { text: 'POS System', icon: <PointOfSale fontSize="small" />, path: '/pos' },
    { text: 'Invoices', icon: <Receipt fontSize="small" />, path: '/invoices' },
    { text: 'Customers', icon: <People fontSize="small" />, path: '/customers' },
  ];

  const menus = useMemo(
    () => (role === 'website_owner' ? adminMenus : role === 'cashier' ? cashierMenus : shopMenus),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [role, lowStockCount, adminPath]
  );

  const quickActions = useMemo(() => {
    if (role === 'website_owner') {
      return [
        { text: 'Manage Shops', subtitle: 'View & manage all registered shops', path: `/${adminPath}/shops`, icon: <Store fontSize="small" /> },
        { text: 'Manage Users', subtitle: 'View platform users & roles', path: `/${adminPath}/users`, icon: <Group fontSize="small" /> },
      ];
    }
    const base = [
      { text: 'New Bill / Create Invoice', subtitle: 'Open POS billing screen', path: '/pos', icon: <PointOfSale fontSize="small" /> },
      { text: 'View All Invoices', subtitle: 'Search & download bills', path: '/invoices', icon: <Receipt fontSize="small" /> },
      { text: 'Add / Search Customer', subtitle: 'Customer directory', path: '/customers', icon: <People fontSize="small" /> },
    ];
    if (role !== 'cashier') {
      base.push(
        { text: 'Add / Manage Products', subtitle: 'Product catalog & pricing', path: '/products', icon: <ShoppingCart fontSize="small" /> },
        { text: 'Low Stock Alerts', subtitle: 'Check inventory levels', path: '/inventory', icon: <Inventory fontSize="small" /> },
        { text: 'Business Settings', subtitle: 'Shop profile, logo & GST', path: '/settings', icon: <Settings fontSize="small" /> }
      );
    }
    return base;
  }, [role, adminPath]);

  const loadSearchData = useCallback(async () => {
    const cacheKey = role === 'website_owner' ? 'admin' : shop?._id;
    if (!cacheKey || searchCache.loadedFor === cacheKey) return;
    setSearchLoading(true);
    try {
      if (role === 'website_owner') {
        const res = await shopsAPI.getAll();
        const shopsList = Array.isArray(res.data) ? res.data : res.data?.shops || [];
        setSearchCache({ loadedFor: cacheKey, products: [], customers: [], invoices: [], shops: shopsList });
      } else {
        const [prodRes, custRes, invRes] = await Promise.allSettled([
          productsAPI.getByShop(shop._id),
          customersAPI.getByShop(shop._id),
          invoicesAPI.getByShop(shop._id),
        ]);
        const products =
          prodRes.status === 'fulfilled'
            ? Array.isArray(prodRes.value.data)
              ? prodRes.value.data
              : prodRes.value.data?.products || []
            : [];
        const customers =
          custRes.status === 'fulfilled'
            ? Array.isArray(custRes.value.data)
              ? custRes.value.data
              : custRes.value.data?.customers || []
            : [];
        const invoices =
          invRes.status === 'fulfilled'
            ? Array.isArray(invRes.value.data)
              ? invRes.value.data
              : invRes.value.data?.invoices || []
            : [];
        setSearchCache({ loadedFor: cacheKey, products, customers, invoices, shops: [] });
      }
    } catch {
      // Keep page & quick action search working even if API fails
    } finally {
      setSearchLoading(false);
    }
  }, [role, shop?._id, searchCache.loadedFor]);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth < 600) {
          setMobileSearchOpen(true);
          setTimeout(() => mobileSearchInputRef.current?.focus(), 50);
        } else {
          searchInputRef.current?.focus();
        }
        setSearchOpen(true);
        loadSearchData();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [loadSearchData]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const results = [];

    if (!q) {
      menus.slice(0, 5).forEach((m) =>
        results.push({
          id: `page-${m.path}`,
          category: 'Pages',
          title: m.text,
          subtitle: 'Navigate to page',
          path: m.path,
          icon: m.icon,
        })
      );
      quickActions.slice(0, 3).forEach((a) =>
        results.push({
          id: `action-${a.text}`,
          category: 'Quick Actions',
          title: a.text,
          subtitle: a.subtitle,
          path: a.path,
          icon: a.icon,
        })
      );
      return results;
    }

    menus
      .filter((m) => m.text.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((m) =>
        results.push({
          id: `page-${m.path}`,
          category: 'Pages',
          title: m.text,
          subtitle: 'Navigate to page',
          path: m.path,
          icon: m.icon,
        })
      );

    quickActions
      .filter((a) => a.text.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((a) => {
        if (!results.some((r) => r.path === a.path && r.title === a.text)) {
          results.push({
            id: `action-${a.text}`,
            category: 'Quick Actions',
            title: a.text,
            subtitle: a.subtitle,
            path: a.path,
            icon: a.icon,
          });
        }
      });

    searchCache.products
      .filter((p) =>
        [p.name, p.sku, p.barcode, p.category].some((val) => String(val || '').toLowerCase().includes(q))
      )
      .slice(0, 4)
      .forEach((p) =>
        results.push({
          id: `prod-${p._id}`,
          category: 'Products',
          title: p.name,
          subtitle: `₹${p.sellingPrice ?? p.price ?? 0} • Stock: ${p.stock ?? 0}${p.sku ? ` • SKU: ${p.sku}` : ''}`,
          path: '/products',
          icon: <Inventory2Outlined fontSize="small" />,
        })
      );

    searchCache.customers
      .filter((c) =>
        [c.name, c.phone, c.email].some((val) => String(val || '').toLowerCase().includes(q))
      )
      .slice(0, 4)
      .forEach((c) =>
        results.push({
          id: `cust-${c._id}`,
          category: 'Customers',
          title: c.name,
          subtitle: [c.phone, c.email].filter(Boolean).join(' • ') || 'Customer',
          path: '/customers',
          icon: <PersonOutline fontSize="small" />,
        })
      );

    searchCache.invoices
      .filter((inv) =>
        [inv.invoiceNumber, inv.customerName, inv.customer?.name, inv.customerPhone].some((val) =>
          String(val || '').toLowerCase().includes(q)
        )
      )
      .slice(0, 4)
      .forEach((inv) =>
        results.push({
          id: `inv-${inv._id}`,
          category: 'Invoices',
          title: inv.invoiceNumber || `Invoice #${String(inv._id || '').slice(-6)}`,
          subtitle: `${inv.customerName || inv.customer?.name || 'Walk-in'} • ₹${inv.grandTotal ?? inv.totalAmount ?? 0}`,
          path: '/invoices',
          icon: <ReceiptLong fontSize="small" />,
        })
      );

    searchCache.shops
      .filter((s) => [s.name, s.email, s.city].some((val) => String(val || '').toLowerCase().includes(q)))
      .slice(0, 4)
      .forEach((s) =>
        results.push({
          id: `shop-${s._id}`,
          category: 'Shops',
          title: s.name,
          subtitle: [s.city, s.email].filter(Boolean).join(' • ') || 'Shop',
          path: `/${adminPath}/shops`,
          icon: <Store fontSize="small" />,
        })
      );

    return results;
  }, [searchQuery, menus, quickActions, searchCache, adminPath]);

  const handleSelectSearchResult = (item) => {
    if (!item) return;
    navigate(item.path);
    setSearchQuery('');
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setActiveResultIdx(-1);
  };

  const handleSearchKeyDown = (e) => {
    if (!searchOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setSearchOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveResultIdx((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveResultIdx((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
      setMobileSearchOpen(false);
      setActiveResultIdx(-1);
    }
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const target = activeResultIdx >= 0 ? searchResults[activeResultIdx] : searchResults[0];
    if (target) {
      handleSelectSearchResult(target);
    }
  };

  const lastLoginText = user?.lastLogin
    ? new Date(user.lastLogin).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: isDark ? 'rgba(13, 23, 44, 0.98)' : 'rgba(255, 255, 255, 0.94)',
        borderRadius: { md: '22px' },
        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(255, 255, 255, 0.95)',
        boxShadow: isDark ? 'none' : '0 14px 36px rgba(15, 35, 80, 0.08)',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ overflowY: 'auto', flex: 1 }}>
        <BillingProSidebarLogo
          shopName={role === 'website_owner' ? 'Platform Admin' : shop?.name}
          isAdmin={role === 'website_owner'}
        />

        <List sx={{ px: 1.5, py: 0.5 }}>
          {menus.map((item) => {
            const selected = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.4 }}>
                <ListItemButton
                  selected={selected}
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) setMobileOpen(false);
                  }}
                  sx={{
                    borderRadius: '9999px',
                    py: 0.85,
                    px: 1.75,
                    transition: 'background-color 0.15s ease, transform 0.15s ease',
                    ...(selected
                      ? {
                          background: 'linear-gradient(90deg, #ff173d 0%, #ff5a76 100%) !important',
                          color: '#ffffff',
                          boxShadow: '0 8px 20px rgba(239, 25, 60, 0.28)',
                        }
                      : {
                          color: isDark ? '#cbd5e1' : '#1e293b',
                          '&:hover': {
                            backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(20, 114, 255, 0.06)',
                          },
                        }),
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 34,
                      color: selected ? '#ffffff' : isDark ? '#94a3b8' : '#334155',
                    }}
                  >
                    {item.badge ? (
                      <Badge badgeContent={item.badge} color="error">
                        {item.icon}
                      </Badge>
                    ) : (
                      item.icon
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.88rem',
                      fontWeight: selected ? 700 : 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Bottom Promo Card matching Reference Image */}
      <Box sx={{ p: 1.5 }}>
        <Box
          onClick={() => navigate(role === 'website_owner' ? `/${adminPath}` : '/analytics')}
          sx={{
            cursor: 'pointer',
            p: 1.5,
            borderRadius: '18px',
            background: isDark
              ? 'linear-gradient(135deg, rgba(239,25,60,0.2), rgba(20,114,255,0.16))'
              : 'linear-gradient(135deg, #fff1f3 0%, #ffe4ea 100%)',
            border: '1px solid rgba(239, 25, 60, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            transition: 'transform 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)' },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                color: '#fff',
                fontSize: '1rem',
                flexShrink: 0,
              }}
            >
              👑
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#f8fafc' : '#0f172a', lineHeight: 1.2 }}>
                Grow Your Business
              </Typography>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#ef193c', lineHeight: 1.2 }}>
                with BillingPro
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#ef193c',
              color: '#ffffff',
              flexShrink: 0,
            }}
          >
            <ArrowForward sx={{ fontSize: 15 }} />
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        position: 'relative',
        backgroundImage: {
          xs: isDark
            ? `linear-gradient(135deg, rgba(8, 13, 36, 0.86) 0%, rgba(15, 23, 42, 0.84) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`
            : `linear-gradient(135deg, rgba(244, 247, 255, 0.84) 0%, rgba(255, 255, 255, 0.80) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`,
          sm: isDark
            ? `linear-gradient(135deg, rgba(8, 13, 36, 0.82) 0%, rgba(15, 23, 42, 0.78) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`
            : `linear-gradient(135deg, rgba(244, 247, 255, 0.80) 0%, rgba(255, 255, 255, 0.74) 55%, rgba(230, 239, 255, 0.80) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`,
          md: isDark
            ? `linear-gradient(135deg, rgba(8, 13, 36, 0.78) 0%, rgba(15, 23, 42, 0.74) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`
            : `linear-gradient(135deg, rgba(244, 247, 255, 0.76) 0%, rgba(255, 255, 255, 0.70) 55%, rgba(230, 239, 255, 0.76) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`,
          lg: isDark
            ? `linear-gradient(135deg, rgba(8, 13, 36, 0.76) 0%, rgba(15, 23, 42, 0.72) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`
            : `linear-gradient(135deg, rgba(244, 247, 255, 0.74) 0%, rgba(255, 255, 255, 0.68) 55%, rgba(230, 239, 255, 0.74) 100%), url(${process.env.PUBLIC_URL}/images/billing-retail-bg.jpg)`,
        },
        backgroundSize: { xs: 'cover', sm: 'cover', md: 'cover', lg: 'cover' },
        backgroundPosition: { xs: '72% center', sm: '65% center', md: 'center center', lg: 'center center' },
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: { xs: 'scroll', sm: 'scroll', md: 'fixed', lg: 'fixed' },
      }}
    >
      {/* Navigation Sidebar */}
      <Box
        component="nav"
        sx={{
          width: { md: drawerWidth + 24 },
          flexShrink: { md: 0 },
          p: { md: 1.5 },
        }}
      >
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={isMobile ? mobileOpen : true}
          onClose={() => setMobileOpen(false)}
          PaperProps={{
            sx: {
              width: drawerWidth,
              border: 'none',
              background: 'transparent',
              boxShadow: 'none',
              position: isMobile ? 'fixed' : 'sticky',
              top: isMobile ? 0 : 12,
              height: isMobile ? '100%' : 'calc(100vh - 24px)',
              overflow: 'visible',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          px: { xs: 1.5, sm: 2.5, md: 3 },
          pt: { xs: 1.5, md: 2 },
          pb: 2,
        }}
      >
        {/* Clean Top Header Bar */}
        <Box
          component="header"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            mb: 2.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton
              onClick={() => setMobileOpen(!mobileOpen)}
              sx={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.85)',
                border: '1px solid rgba(203, 213, 225, 0.5)',
                display: { md: 'none' },
              }}
            >
              <MenuIcon />
            </IconButton>
            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '1.2rem', sm: '1.45rem' },
                  color: isDark ? '#f8fafc' : '#0a1938',
                  lineHeight: 1.15,
                }}
              >
                {title}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  color: isDark ? '#94a3b8' : '#475569',
                }}
              >
                Welcome back, {user?.name || 'User'}! 👋
              </Typography>
            </Box>
          </Box>

          {/* Right Header Controls: Search + Bell + Theme + Avatar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.25 } }}>
            {/* Mobile (xs) Search Trigger Button */}
            <IconButton
              onClick={() => {
                const next = !mobileSearchOpen;
                setMobileSearchOpen(next);
                if (next) {
                  setSearchOpen(true);
                  loadSearchData();
                  setTimeout(() => mobileSearchInputRef.current?.focus(), 60);
                } else {
                  setSearchOpen(false);
                }
              }}
              aria-label="Open search"
              sx={{
                display: { xs: 'flex', sm: 'none' },
                width: 40,
                height: 40,
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
                border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: '0 4px 14px rgba(15, 35, 80, 0.05)',
              }}
            >
              <Search sx={{ fontSize: 20, color: isDark ? '#e2e8f0' : '#1e293b' }} />
            </IconButton>

            {/* Desktop / Tablet (sm, md, lg) Global Search Bar with Dropdown */}
            <ClickAwayListener
              onClickAway={() => {
                if (!mobileSearchOpen) setSearchOpen(false);
              }}
            >
              <Box sx={{ position: 'relative', display: { xs: 'none', sm: 'block' } }}>
                <Box
                  component="form"
                  onSubmit={handleQuickSearch}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 1.75,
                    py: 0.55,
                    borderRadius: '9999px',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.94)',
                    border: searchOpen
                      ? '1.5px solid #2563eb'
                      : isDark
                      ? '1px solid rgba(255,255,255,0.14)'
                      : '1px solid rgba(226, 232, 240, 0.95)',
                    boxShadow: searchOpen
                      ? '0 8px 24px rgba(37, 99, 235, 0.16)'
                      : '0 4px 14px rgba(15, 35, 80, 0.05)',
                    width: { sm: 220, md: 270, lg: 320 },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Search sx={{ fontSize: 18, color: searchOpen ? '#2563eb' : '#64748b', mr: 1, flexShrink: 0 }} />
                  <InputBase
                    inputRef={searchInputRef}
                    placeholder="Search anything..."
                    value={searchQuery}
                    onFocus={() => {
                      setSearchOpen(true);
                      loadSearchData();
                    }}
                    onKeyDown={handleSearchKeyDown}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                      setActiveResultIdx(-1);
                    }}
                    sx={{ fontSize: '0.85rem', width: '100%' }}
                  />
                  {searchLoading && <CircularProgress size={14} sx={{ mr: 0.75, flexShrink: 0 }} />}
                  {searchQuery ? (
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveResultIdx(-1);
                        searchInputRef.current?.focus();
                      }}
                      sx={{ p: 0.25 }}
                    >
                      <Close sx={{ fontSize: 15, color: '#64748b' }} />
                    </IconButton>
                  ) : (
                    <Chip
                      label="Ctrl+K"
                      size="small"
                      sx={{
                        display: { sm: 'none', md: 'inline-flex' },
                        height: 20,
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        color: isDark ? '#94a3b8' : '#64748b',
                        bgcolor: isDark ? 'rgba(255,255,255,0.08)' : '#f1f5f9',
                      }}
                    />
                  )}
                </Box>

                {searchOpen && (
                  <Paper
                    elevation={8}
                    sx={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: { sm: 320, md: 360, lg: 400 },
                      maxHeight: 380,
                      overflowY: 'auto',
                      borderRadius: '16px',
                      zIndex: 1400,
                      background: isDark ? 'rgba(15, 23, 42, 0.98)' : 'rgba(255, 255, 255, 0.98)',
                      backdropFilter: 'blur(16px)',
                      border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(203, 213, 225, 0.8)',
                      boxShadow: '0 18px 40px rgba(15, 23, 42, 0.16)',
                      p: 1,
                    }}
                  >
                    {searchResults.length === 0 ? (
                      <Box sx={{ py: 3, px: 2, textAlign: 'center' }}>
                        <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: isDark ? '#94a3b8' : '#475569' }}>
                          No results found for "{searchQuery}"
                        </Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: '#64748b', mt: 0.5 }}>
                          Try searching pages, products, customers, or invoice numbers.
                        </Typography>
                      </Box>
                    ) : (
                      <List dense disablePadding>
                        {searchResults.map((item, idx) => {
                          const prevCat = idx > 0 ? searchResults[idx - 1].category : null;
                          const showCat = item.category !== prevCat;
                          const isSelected = idx === activeResultIdx;
                          return (
                            <React.Fragment key={item.id}>
                              {showCat && (
                                <Typography
                                  sx={{
                                    px: 1.5,
                                    pt: idx === 0 ? 0.5 : 1.25,
                                    pb: 0.4,
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.06em',
                                    color: '#64748b',
                                  }}
                                >
                                  {item.category}
                                </Typography>
                              )}
                              <ListItem disablePadding>
                                <ListItemButton
                                  selected={isSelected}
                                  onClick={() => handleSelectSearchResult(item)}
                                  sx={{
                                    borderRadius: '10px',
                                    py: 0.75,
                                    px: 1.25,
                                    mb: 0.25,
                                    '&.Mui-selected': {
                                      backgroundColor: isDark ? 'rgba(37, 99, 235, 0.24)' : 'rgba(37, 99, 235, 0.10)',
                                    },
                                  }}
                                >
                                  <ListItemIcon sx={{ minWidth: 32, color: '#2563eb' }}>{item.icon}</ListItemIcon>
                                  <ListItemText
                                    primary={item.title}
                                    secondary={item.subtitle}
                                    primaryTypographyProps={{
                                      fontSize: '0.84rem',
                                      fontWeight: 600,
                                      noWrap: true,
                                    }}
                                    secondaryTypographyProps={{
                                      fontSize: '0.72rem',
                                      noWrap: true,
                                    }}
                                  />
                                  <ArrowForward sx={{ fontSize: 14, color: '#94a3b8', ml: 1 }} />
                                </ListItemButton>
                              </ListItem>
                            </React.Fragment>
                          );
                        })}
                      </List>
                    )}
                  </Paper>
                )}
              </Box>
            </ClickAwayListener>

            <IconButton
              onClick={() => navigate('/inventory')}
              sx={{
                width: 40,
                height: 40,
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
                border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: '0 4px 14px rgba(15, 35, 80, 0.05)',
              }}
            >
              <Badge badgeContent={lowStockCount || 0} color="error">
                <NotificationsNone sx={{ fontSize: 20, color: isDark ? '#e2e8f0' : '#1e293b' }} />
              </Badge>
            </IconButton>

            {toggleTheme && (
              <IconButton
                onClick={toggleTheme}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                sx={{
                  width: 40,
                  height: 40,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
                  border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.9)',
                  boxShadow: '0 4px 14px rgba(15, 35, 80, 0.05)',
                }}
              >
                {darkMode ? <LightMode sx={{ fontSize: 19 }} /> : <DarkMode sx={{ fontSize: 19, color: '#1e293b' }} />}
              </IconButton>
            )}

            <Box
              onClick={(e) => setAnchorEl(e.currentTarget)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                pl: 0.5,
                pr: 1,
                py: 0.4,
                borderRadius: '9999px',
                cursor: 'pointer',
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
                border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: '0 4px 14px rgba(15, 35, 80, 0.05)',
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)',
                }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </Avatar>
              <KeyboardArrowDown sx={{ fontSize: 18, color: '#64748b' }} />
            </Box>

            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem disabled>
                <Typography variant="body2" fontWeight={600}>
                  {user?.name} ({user?.role?.replace('_', ' ')})
                </Typography>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/settings'); }}>
                <ListItemIcon><Settings fontSize="small" /></ListItemIcon> Settings
              </MenuItem>
              <MenuItem onClick={() => { logout(); navigate('/login'); }}>
                <ListItemIcon><Logout fontSize="small" /></ListItemIcon> Logout
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {/* Mobile (xs) Expandable Search Bar + Results */}
        {mobileSearchOpen && (
          <ClickAwayListener
            onClickAway={() => {
              setMobileSearchOpen(false);
              setSearchOpen(false);
            }}
          >
            <Box sx={{ display: { xs: 'block', sm: 'none' }, position: 'relative', mb: 2 }}>
              <Box
                component="form"
                onSubmit={handleQuickSearch}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  px: 1.75,
                  py: 0.7,
                  borderRadius: '9999px',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.95)',
                  border: '1.5px solid #2563eb',
                  boxShadow: '0 8px 24px rgba(37, 99, 235, 0.14)',
                }}
              >
                <Search sx={{ fontSize: 18, color: '#2563eb', mr: 1 }} />
                <InputBase
                  inputRef={mobileSearchInputRef}
                  placeholder="Search pages, products, customers, invoices..."
                  value={searchQuery}
                  onFocus={() => {
                    setSearchOpen(true);
                    loadSearchData();
                  }}
                  onKeyDown={handleSearchKeyDown}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                    setActiveResultIdx(-1);
                  }}
                  sx={{ fontSize: '0.88rem', width: '100%' }}
                />
                {searchLoading && <CircularProgress size={14} sx={{ mr: 0.75 }} />}
                <IconButton
                  size="small"
                  onClick={() => {
                    setSearchQuery('');
                    setMobileSearchOpen(false);
                    setSearchOpen(false);
                  }}
                  sx={{ p: 0.25 }}
                >
                  <Close sx={{ fontSize: 16, color: '#64748b' }} />
                </IconButton>
              </Box>

              {searchOpen && (
                <Paper
                  elevation={8}
                  sx={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    right: 0,
                    maxHeight: 320,
                    overflowY: 'auto',
                    borderRadius: '16px',
                    zIndex: 1400,
                    background: isDark ? 'rgba(15, 23, 42, 0.98)' : 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(16px)',
                    border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(203, 213, 225, 0.8)',
                    p: 1,
                  }}
                >
                  {searchResults.length === 0 ? (
                    <Typography sx={{ py: 2.5, textAlign: 'center', fontSize: '0.84rem', color: '#64748b' }}>
                      No results found for "{searchQuery}"
                    </Typography>
                  ) : (
                    <List dense disablePadding>
                      {searchResults.map((item, idx) => (
                        <ListItem key={item.id} disablePadding>
                          <ListItemButton
                            selected={idx === activeResultIdx}
                            onClick={() => handleSelectSearchResult(item)}
                            sx={{ borderRadius: '10px', py: 0.75, px: 1.25 }}
                          >
                            <ListItemIcon sx={{ minWidth: 32, color: '#2563eb' }}>{item.icon}</ListItemIcon>
                            <ListItemText
                              primary={item.title}
                              secondary={`${item.category} • ${item.subtitle}`}
                              primaryTypographyProps={{ fontSize: '0.84rem', fontWeight: 600, noWrap: true }}
                              secondaryTypographyProps={{ fontSize: '0.72rem', noWrap: true }}
                            />
                          </ListItemButton>
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Paper>
              )}
            </Box>
          </ClickAwayListener>
        )}

        {/* Page Body */}
        <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
          {children}
        </Box>

        {/* Bottom Status Footer Bar */}
        <Box
          component="footer"
          sx={{
            mt: 3,
            px: 2.5,
            py: 1.25,
            borderRadius: '16px',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.88)',
            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(226, 232, 240, 0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <VerifiedUser sx={{ fontSize: 17, color: '#16a34a' }} />
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 500, color: isDark ? '#cbd5e1' : '#334155' }}>
              Your data is safe and secure
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Schedule sx={{ fontSize: 16, color: '#64748b' }} />
              <Typography sx={{ fontSize: '0.78rem', color: isDark ? '#94a3b8' : '#475569' }}>
                Last Login: {lastLoginText}
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.78rem', color: '#94a3b8', display: { xs: 'none', sm: 'inline' } }}>
              |
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: isDark ? '#cbd5e1' : '#334155' }}>
              Version 1.0.0
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;

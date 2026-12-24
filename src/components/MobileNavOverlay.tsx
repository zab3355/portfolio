import { useEffect, useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CloseRounded } from '@mui/icons-material';
import { NAV_ITEMS } from '../shared/config/navItems';
import { softGlow } from '../shared/styles/softGlow';

interface MobileNavOverlayProps {
  open: boolean;
  onClose: () => void;
  selectedRoute: string;
}

const OverlayContainer = styled(motion.div)({
  position: 'fixed',
  inset: 0,
  backgroundColor: '#07070f',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'flex-start',
  paddingLeft: 32,
  overflow: 'hidden',
});

const NavContainer = styled(motion.nav)({
  position: 'relative',
  zIndex: 2,
  width: '100%',
});

const Glow = styled('div', {
  shouldForwardProp: (prop) => prop !== 'color',
})<{ color: string }>(({ color }) => ({
  position: 'absolute',
  borderRadius: '50%',
  background: softGlow(color),
  opacity: 0.35,
  pointerEvents: 'none',
}));

const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];
const easeIn: [number, number, number, number] = [0.7, 0, 0.84, 0];

// Transform and opacity only, so the reveal stays on the compositor.
const overlayVariants = {
  hidden: {
    y: '-100%',
    opacity: 0,
    transition: { duration: 0.35, ease: easeIn },
    transitionEnd: { visibility: 'hidden' as const },
  },
  visible: {
    visibility: 'visible' as const,
    y: '0%',
    opacity: 1,
    transition: { duration: 0.45, ease: easeOut },
  },
};

const linkContainerVariants = {
  hidden: { transition: { staggerChildren: 0.04, staggerDirection: -1 as const } },
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } },
};

const linkVariants = {
  hidden: { opacity: 0, x: -40, transition: { duration: 0.12 } },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: 'spring' as const, stiffness: 240, damping: 26 },
  },
};

const closeVariants = {
  hidden: { opacity: 0, rotate: -90, scale: 0.6, transition: { duration: 0.15 } },
  visible: {
    opacity: 1,
    rotate: 0,
    scale: 1,
    transition: { delay: 0.35, type: 'spring' as const, stiffness: 300, damping: 22 },
  },
};

const MobileNavOverlay = ({ open, onClose, selectedRoute }: MobileNavOverlayProps) => {
  const theme = useTheme();
  const { orb1 } = theme.palette.custom.splash;
  const accent = theme.palette.custom.orangePalette.background;

  // Build the overlay once the page is idle (or on first open) and keep it
  // mounted, so opening the menu only runs the animation.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (mounted) return;
    if (open) {
      setMounted(true);
      return;
    }
    const mount = () => setMounted(true);
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(mount, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = globalThis.setTimeout(mount, 1500);
    return () => globalThis.clearTimeout(id);
  }, [open, mounted]);

  if (!mounted) return null;

  return (
        <OverlayContainer
          variants={overlayVariants}
          initial={open ? 'hidden' : false}
          animate={open ? 'visible' : 'hidden'}
          inert={!open}
          aria-hidden={!open}
          style={{ zIndex: theme.zIndex.appBar + 10 }}
        >
          <Glow color={orb1} style={{ width: 520, height: 520, top: '-20%', right: '-30%' }} />
          <Glow color={accent} style={{ width: 320, height: 320, bottom: '-5%', left: '-20%' }} />

          {/* Close button */}
          <Box
            component={motion.div}
            variants={closeVariants}
            sx={{ position: 'absolute', top: 20, right: 20, zIndex: 10 }}
          >
            <motion.div
              whileHover={{ scale: 1.15, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              style={{ display: 'inline-flex' }}
            >
              <IconButton
                onClick={onClose}
                aria-label="Close navigation"
                sx={{
                  color: 'rgba(255,255,255,0.85)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '50%',
                  width: 44,
                  height: 44,
                  transition: 'background-color 0.2s, border-color 0.2s, color 0.2s',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    borderColor: accent,
                    color: accent,
                  },
                }}
              >
                <CloseRounded />
              </IconButton>
            </motion.div>
          </Box>

          {/* Nav links */}
          <NavContainer variants={linkContainerVariants}>
            {NAV_ITEMS.map(({ path, label }) => {
              const isActive = selectedRoute === path;
              return (
                <motion.div key={path} variants={linkVariants}>
                  <Box
                    component={Link}
                    to={path}
                    onClick={onClose}
                    sx={{
                      display: 'block',
                      textDecoration: 'none',
                      mb: 2,
                      position: 'relative',
                      width: 'fit-content',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: -2,
                        left: 0,
                        height: 2,
                        width: '100%',
                        background: accent,
                        transform: 'scaleX(0)',
                        transformOrigin: 'left',
                        transition: 'transform 0.3s cubic-bezier(0.16,1,0.3,1)',
                      },
                      '&:hover::after': { transform: 'scaleX(1)' },
                    }}
                  >
                    <motion.span
                      whileHover={{ x: 8 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      style={{ display: 'block' }}
                    >
                      <Typography
                        sx={{
                          fontFamily: 'Poppins',
                          fontWeight: 700,
                          fontSize: { xs: '44px', sm: '56px' },
                          color: isActive ? accent : 'rgba(255,255,255,0.92)',
                          lineHeight: 1.1,
                          transition: 'color 0.2s',
                          '&:hover': { color: accent },
                        }}
                      >
                        {label}
                      </Typography>
                    </motion.span>
                  </Box>
                </motion.div>
              );
            })}
          </NavContainer>
        </OverlayContainer>
  );
};

export default MobileNavOverlay;

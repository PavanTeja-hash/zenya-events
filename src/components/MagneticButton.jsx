import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * A button that leans toward the pointer with spring physics.
 * The label drifts slightly further than the shell for a layered, tactile feel.
 *
 * variant: 'solid' (berry fill) | 'ghost' (hairline outline) | 'ink'
 */
const VARIANTS = {
  solid: 'bg-berry text-alabaster hover:bg-berry-deep',
  ghost: 'border border-hairline bg-alabaster/60 text-ink hover:border-berry hover:text-berry backdrop-blur',
  ink: 'bg-ink text-alabaster hover:bg-berry-deep',
};

export default function MagneticButton({
  children,
  variant = 'solid',
  strength = 0.35,
  className = '',
  href,
  ...props
}) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 15, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 15, mass: 0.4 });
  const lx = useTransform(sx, (v) => v * 0.45);
  const ly = useTransform(sy, (v) => v * 0.45);

  const onMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const Comp = href ? motion.a : motion.button;

  return (
    <Comp
      ref={ref}
      href={href}
      type={href ? undefined : 'button'}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      className={`group relative inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold tracking-wide transition-colors duration-300 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      <motion.span style={{ x: lx, y: ly }} className="relative inline-flex items-center gap-2.5">
        {children}
      </motion.span>
    </Comp>
  );
}

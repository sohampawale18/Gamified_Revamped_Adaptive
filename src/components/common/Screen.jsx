import React from 'react';
import { motion } from 'framer-motion';

// Full-viewport page wrapper with a consistent enter/exit transition.
export default function Screen({ children, style }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100dvh',
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

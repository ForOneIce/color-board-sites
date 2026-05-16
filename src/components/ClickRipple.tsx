import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Ripple {
  id: number;
  x: number;
  y: number;
  color: string;
}

let rippleId = 0;

export const useClickRipple = () => {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const addRipple = (x: number, y: number, color: string) => {
    const id = ++rippleId;
    setRipples((prev) => [...prev, { id, x, y, color }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 800);
  };

  return { ripples, addRipple };
};

export const RippleContainer: React.FC<{ ripples: Ripple[] }> = ({ ripples }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-30">
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.div
            key={ripple.id}
            className="absolute rounded-full"
            style={{
              left: ripple.x - 25,
              top: ripple.y - 25,
              width: 50,
              height: 50,
              backgroundColor: ripple.color,
            }}
            initial={{ scale: 0, opacity: 0.7 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

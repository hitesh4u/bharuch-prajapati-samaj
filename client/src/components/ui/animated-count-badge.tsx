import { motion, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface AnimatedCountBadgeProps {
  count: number;
  maxCount?: number; // Optional maximum count for color scaling
  className?: string;
}

export default function AnimatedCountBadge({ 
  count, 
  maxCount = 100,
  className = "" 
}: AnimatedCountBadgeProps) {
  const [prevCount, setPrevCount] = useState(count);
  const [direction, setDirection] = useState<'increase' | 'decrease' | null>(null);

  // Animate the number changing
  const springConfig = { damping: 18, stiffness: 230 };
  const springValue = useSpring(count, springConfig);

  // Update spring value when count changes
  useEffect(() => {
    if (count > prevCount) {
      setDirection('increase');
    } else if (count < prevCount) {
      setDirection('decrease');
    }
    setPrevCount(count);
    springValue.set(count);
  }, [count, prevCount, springValue]);

  // Reset direction after animation
  useEffect(() => {
    if (direction) {
      const timer = setTimeout(() => setDirection(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [direction]);

  // Transform count to gradient colors
  const gradientFrom = useTransform(
    springValue,
    [0, maxCount / 3, maxCount / 1.5, maxCount],
    [
      "rgb(79, 70, 229)", // indigo-600 for very low
      "rgb(37, 99, 235)", // blue-600 for low
      "rgb(234, 88, 12)", // orange-600 for medium
      "rgb(225, 29, 72)"  // rose-600 for high
    ]
  );

  const gradientTo = useTransform(
    springValue,
    [0, maxCount / 3, maxCount / 1.5, maxCount],
    [
      "rgb(139, 92, 246)", // violet-500 for very low
      "rgb(59, 130, 246)", // blue-500 for low
      "rgb(249, 115, 22)", // orange-500 for medium
      "rgb(244, 63, 94)"   // rose-500 for high
    ]
  );

  const textColor = useTransform(
    springValue,
    [0, maxCount],
    ["rgb(255, 255, 255)", "rgb(255, 255, 255)"]
  );

  // Pulse animation on change
  const scale = useSpring(
    direction ? (direction === 'increase' ? 1.2 : 0.9) : 1, 
    { damping: 10, stiffness: 200 }
  );

  return (
    <motion.div
      className={`inline-flex items-center justify-center min-w-[32px] px-2.5 py-1 rounded-full text-sm font-bold shadow-sm ${className}`}
      style={{
        background: `linear-gradient(to right, ${gradientFrom.get()}, ${gradientTo.get()})`,
        color: textColor.get(),
        scale,
      }}
      initial={{ scale: 1 }}
      animate={{ scale: 1 }}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={count}
          initial={{ opacity: 0, y: direction === 'increase' ? 10 : -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: direction === 'increase' ? -10 : 10 }}
          transition={{ duration: 0.3 }}
        >
          {Math.round(springValue.get())}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
}

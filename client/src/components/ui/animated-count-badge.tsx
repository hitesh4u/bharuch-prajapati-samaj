import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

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
  // Animate the number changing
  const springConfig = { damping: 15, stiffness: 200 };
  const springValue = useSpring(count, springConfig);

  // Update spring value when count changes
  useEffect(() => {
    springValue.set(count);
  }, [count, springValue]);

  // Transform count to a color on a gradient scale
  const backgroundColor = useTransform(
    springValue,
    [0, maxCount / 2, maxCount],
    [
      "rgb(74, 222, 128)", // green-400 for low numbers
      "rgb(250, 204, 21)", // yellow-400 for medium numbers
      "rgb(248, 113, 113)"  // red-400 for high numbers
    ]
  );

  return (
    <motion.div
      className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-sm font-medium ${className}`}
      style={{
        backgroundColor,
        color: "white",
      }}
    >
      <motion.span>{Math.round(springValue.get())}</motion.span>
    </motion.div>
  );
}

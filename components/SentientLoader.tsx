import React from 'react';
import { motion } from 'motion/react';
import { JincxLogo } from './JincxLogo';

const SentientLoader: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[9999] bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 cursor-wait select-none"
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="flex flex-col items-center justify-center text-center space-y-4"
      >
        {/* Minimal Animated Mascot */}
        <motion.div
          animate={{ 
            y: [-3, 3, -3],
            scale: [0.99, 1.01, 0.99]
          }}
          transition={{ 
            duration: 2.8, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="relative filter drop-shadow-xl"
        >
          <JincxLogo size={88} />
        </motion.div>

        {/* Minimal Theme-matching Loading Indicator */}
        <div className="flex items-center gap-1.5 pt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse [animation-delay:200ms]"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse [animation-delay:400ms]"></span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SentientLoader;

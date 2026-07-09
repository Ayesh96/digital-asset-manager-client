import { useState, useEffect } from "react";
import { Loader2, Server } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function LoadingScreen() {
  const [showSlowMessage, setShowSlowMessage] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSlowMessage(true);
    }, 5000); // Show message after 5 seconds

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
      <div className="relative mb-8">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 bg-primary/20 rounded-full blur-xl"
        />
        <Loader2 className="h-12 w-12 animate-spin text-primary relative z-10" />
      </div>

      <AnimatePresence mode="wait">
        {!showSlowMessage ? (
          <motion.div
            key="initial"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-center"
          >
            <h2 className="text-xl font-semibold tracking-tight">Initializing</h2>
            <p className="text-muted-foreground mt-2">Connecting to Digital Asset Manager...</p>
          </motion.div>
        ) : (
          <motion.div
            key="slow"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-sm"
          >
              <div className="flex items-center justify-center gap-2 text-primary mb-2 font-semibold  text-xs">
              <Server className="h-4 w-4" />
              Server Cold Start
            </div>
              <h2 className="text-xl font-semibold tracking-tight">Waking up servers</h2>
            <p className="text-muted-foreground mt-2 leading-relaxed">
              We're starting up our instances on Render. This can take up to 40 seconds on the first load. Thank you for your patience!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-12 flex gap-4 opacity-50">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.2,
            }}
            className="h-1.5 w-1.5 rounded-full bg-primary"
          />
        ))}
      </div>
    </div>
  );
}

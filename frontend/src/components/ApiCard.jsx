import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionTemplate, useMotionValue } from 'framer-motion';
import { Code2, CheckCircle, ChevronDown } from 'lucide-react';

const ApiCard = ({ api, index }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const { left, top } = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(api.codeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1, type: "spring", bounce: 0.4 }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className="relative rounded-2xl overflow-hidden mb-6 border border-zinc-800 bg-[#0c0c0e] shadow-2xl group"
    >
      {/* Spotlight Effect */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              400px circle at ${mouseX}px ${mouseY}px,
              rgba(139, 92, 246, 0.15),
              transparent 80%
            )
          `,
        }}
      />

      <div 
        className="p-6 cursor-pointer flex justify-between items-center relative z-10"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="absolute inset-0 bg-violet-600 blur-xl opacity-20 group-hover:opacity-50 transition-opacity duration-500 rounded-full" />
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700/50 flex items-center justify-center relative z-10 group-hover:scale-110 group-hover:border-violet-500/50 transition-all duration-300">
              <api.icon className="text-zinc-300 group-hover:text-violet-400 w-7 h-7 transition-colors duration-300" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-zinc-100 group-hover:text-white transition-colors">{api.title}</h3>
            <p className="text-zinc-500 text-sm mt-1 max-w-md leading-relaxed">{api.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline-block px-4 py-1.5 text-xs font-semibold bg-zinc-800/80 text-violet-300 rounded-full border border-violet-900/30 shadow-[0_0_10px_rgba(139,92,246,0.1)]">
            {api.endpoints} Endpoints
          </span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0, backgroundColor: isOpen ? "rgba(139,92,246,0.2)" : "rgba(39,39,42,0.5)" }}
            transition={{ duration: 0.4, type: "spring", stiffness: 200 }}
            className="w-10 h-10 rounded-full flex items-center justify-center border border-zinc-700/50"
          >
            <ChevronDown className={`w-5 h-5 ${isOpen ? 'text-violet-400' : 'text-zinc-400'}`} />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} // Custom easing for premium feel
            className="border-t border-zinc-800/50 bg-[#09090b]/80 relative z-10"
          >
            <div className="p-6 grid md:grid-cols-2 gap-8">
              {/* Features and Info */}
              <div className="space-y-5">
                <h4 className="text-xs font-bold text-violet-500 uppercase tracking-widest">Capacidades Principales</h4>
                <ul className="space-y-4">
                  {api.features.map((feature, i) => (
                    <motion.li 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + (i * 0.1), type: "spring", stiffness: 150 }}
                      key={i} 
                      className="flex items-start gap-3 text-zinc-300 group/item"
                    >
                      <div className="mt-0.5 relative">
                        <div className="absolute inset-0 bg-emerald-500 blur-sm opacity-20 group-hover/item:opacity-60 transition-opacity" />
                        <CheckCircle className="w-5 h-5 text-emerald-500 relative z-10" />
                      </div>
                      <span className="text-sm leading-relaxed group-hover/item:text-white transition-colors">{feature}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Code Snippet */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="relative rounded-xl overflow-hidden bg-[#0d0d0d] border border-zinc-800 shadow-2xl"
              >
                {/* Mac OS Style Window Controls */}
                <div className="absolute top-0 left-0 right-0 px-4 py-3 bg-zinc-900/80 flex justify-between items-center border-b border-zinc-800/80 backdrop-blur-md">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-xs font-mono text-zinc-400 flex items-center gap-2">
                    <Code2 className="w-3 h-3" />
                    {api.method}
                  </span>
                  <button 
                    onClick={handleCopy}
                    className="text-xs px-3 py-1 bg-zinc-800 hover:bg-violet-600 hover:text-white text-zinc-300 rounded-md transition-all font-medium"
                  >
                    {copied ? '¡Copiado!' : 'Copiar'}
                  </button>
                </div>
                <div className="p-5 pt-14 overflow-x-auto">
                  <pre className="text-[13px] text-zinc-300 font-mono leading-relaxed">
                    <code>{api.codeSnippet}</code>
                  </pre>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ApiCard;

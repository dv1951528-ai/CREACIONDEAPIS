import React, { useState, useEffect } from 'react';
import { BreakableCard } from './kinetic-shatter-box-section';

interface Option {
  id: string;
  title: string;
  description: string;
  image: string;
  icon: React.ReactNode;
  method?: string;
  endpoints?: number;
  features?: string[];
  codeSnippet?: string;
}

interface InteractiveSelectorProps {
  options: Option[];
  onSelect?: (index: number) => void;
}

const InteractiveSelector: React.FC<InteractiveSelectorProps> = ({ options, onSelect }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [animatedOptions, setAnimatedOptions] = useState<number[]>([]);

  const handleOptionClick = (index: number) => {
    if (index !== activeIndex) {
      setActiveIndex(index);
      onSelect?.(index);
    }
  };

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    
    options.forEach((_, i) => {
      const timer = setTimeout(() => {
        setAnimatedOptions(prev => [...prev, i]);
      }, 180 * i);
      timers.push(timer);
    });
    
    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [options]);

  return (
    <div className="relative flex flex-col items-center justify-center py-24 bg-transparent font-sans text-white z-10"> 
      {/* Header Section */}
      <div className="w-full max-w-2xl px-6 mb-12 text-center">
        <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-3 tracking-tight drop-shadow-lg">Selecciona una API</h2>
        <p className="text-lg md:text-xl text-zinc-400 font-medium max-w-xl mx-auto">Explora el catálogo de APIs disponibles y descubre sus capacidades técnicas.</p>
      </div>

      {/* Options Container */}
      <div className="flex w-full max-w-6xl min-w-[300px] md:min-w-[800px] h-[500px] mx-auto items-stretch overflow-hidden relative px-4 gap-2">
        {options.map((option, index) => (
          <div
            key={index}
            className={`
              relative flex flex-col justify-end overflow-hidden transition-all duration-700 ease-in-out
              ${activeIndex === index ? 'active' : ''} rounded-3xl
            `}
            style={{
              backgroundImage: `url('${option.image}')`,
              backgroundSize: activeIndex === index ? 'auto 100%' : 'auto 120%',
              backgroundPosition: 'center',
              backfaceVisibility: 'hidden',
              opacity: animatedOptions.includes(index) ? 1 : 0,
              transform: animatedOptions.includes(index) ? 'translateX(0)' : 'translateX(-60px)',
              minWidth: '60px',
              minHeight: '100px',
              margin: 0,
              borderWidth: '2px',
              borderStyle: 'solid',
              borderColor: activeIndex === index ? 'rgba(139, 92, 246, 0.8)' : '#292929',
              cursor: 'pointer',
              backgroundColor: '#18181b',
              boxShadow: activeIndex === index 
                ? '0 20px 60px rgba(139, 92, 246, 0.30)' 
                : '0 10px 30px rgba(0,0,0,0.50)',
              flex: activeIndex === index ? '7 1 0%' : '1 1 0%',
              zIndex: activeIndex === index ? 10 : 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              position: 'relative',
              overflow: 'hidden',
              willChange: 'flex-grow, box-shadow, background-size, background-position'
            }}
            onClick={() => handleOptionClick(index)}
          >
            {/* Shadow effect */}
            <div 
              className="absolute left-0 right-0 pointer-events-none transition-all duration-700 ease-in-out"
              style={{
                bottom: activeIndex === index ? '0' : '-40px',
                height: '250px',
                background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 50%, transparent 100%)'
              }}
            ></div>
            
            {/* Label with icon and info */}
            <div className="absolute left-0 right-0 bottom-5 flex items-center justify-start h-16 z-2 pointer-events-none px-4 gap-4 w-full">
              <div className="min-w-[48px] max-w-[48px] h-[48px] flex items-center justify-center rounded-2xl bg-zinc-900/80 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-violet-500/30 flex-shrink-0 flex-grow-0 transition-all duration-200">
                {option.icon}
              </div>
              <div className="text-white whitespace-pre relative">
                <div 
                  className="font-bold text-xl md:text-2xl transition-all duration-700 ease-in-out text-violet-100"
                  style={{
                    opacity: activeIndex === index ? 1 : 0,
                    transform: activeIndex === index ? 'translateX(0)' : 'translateX(25px)'
                  }}
                >
                  {option.title}
                </div>
                <div 
                  className="text-sm md:text-base text-zinc-300 transition-all duration-700 ease-in-out mt-1 whitespace-normal max-w-sm"
                  style={{
                    opacity: activeIndex === index ? 1 : 0,
                    transform: activeIndex === index ? 'translateX(0)' : 'translateX(25px)'
                  }}
                >
                  {option.description}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Kinetic Shatter Box Details */}
      <div className="w-full max-w-5xl mx-auto mt-12 min-h-[500px] px-4 hidden md:block">
        <p className="text-center text-sm text-zinc-500 font-mono mb-4">Mueve la tarjeta con el mouse y agítala contra los bordes para destruirla</p>
        {options[activeIndex] && (
          <BreakableCard
            key={options[activeIndex].id} // Force re-render when switching APIs
            title={options[activeIndex].title}
            description={options[activeIndex].description}
            method={options[activeIndex].method}
            endpoints={options[activeIndex].endpoints}
            features={options[activeIndex].features}
            codeSnippet={options[activeIndex].codeSnippet}
          />
        )}
      </div>
    </div>
  );
};

export default InteractiveSelector;

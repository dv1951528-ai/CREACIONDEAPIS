import React from 'react';
import Hero from "@/components/ui/animated-shader-hero";

const HeroDemo: React.FC = () => {
  const handlePrimaryClick = () => {
    // Scroll to APIs
    document.getElementById('apis')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSecondaryClick = () => {
    document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full relative z-10">
      <Hero
        trustBadge={{
          text: "7 APIs Públicas · Tiempo Real · Zero Backend",
          icons: ["🌐"]
        }}
        headline={{
          line1: "El Ecosistema",
          line2: "Interactivo"
        }}
        subtitle="Explora, juega y conecta 7 APIs públicas del mundo real sin salir de esta página. PokéAPI, Rick & Morty, OpenWeatherMap, NASA, REST Countries, CoinGecko y JSONPlaceholder — todo en tiempo real."
        buttons={{
          primary: {
            text: "Explorar APIs",
            onClick: handlePrimaryClick
          },
          secondary: {
            text: "Ir al Playground",
            onClick: handleSecondaryClick
          }
        }}
        className="border-b border-zinc-800"
      />
    </div>
  );
};

export default HeroDemo;

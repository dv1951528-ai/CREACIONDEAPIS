import React, { useState } from 'react';
import { motion } from 'framer-motion';
import HeroDemo from './components/demo';
import InteractiveSelector from './components/ui/interactive-selector';
import ApiPlayground from './components/ApiPlayground';
import EcosystemFlow from './components/EcosystemFlow';
import { Zap, Ghost, CloudSun, Telescope, User, Coins, FileText, BrainCircuit } from 'lucide-react';

const apisData = [
  {
    id: 'pokeapi',
    title: 'PokéAPI',
    description: 'Explora el universo Pokémon. Busca cualquier Pokémon y obtén sus tipos, estadísticas, sprites y habilidades.',
    endpoints: 100,
    method: 'GET /api/v2/pokemon/{name}',
    icon: Zap,
    features: [
      'Sin autenticación — acceso libre y gratuito.',
      'Datos completos: sprites, tipos, estadísticas, evoluciones.',
      'Búsqueda por nombre o número de Pokédex.',
      'Más de 1,300 Pokémon disponibles.'
    ],
    codeSnippet: `// Buscar un Pokémon
const response = await fetch(
  'https://pokeapi.co/api/v2/pokemon/pikachu'
);
const pokemon = await response.json();

console.log(pokemon.name);    // "pikachu"
console.log(pokemon.types);   // [{type: {name: "electric"}}]
console.log(pokemon.stats);   // [{base_stat: 55, ...}]`
  },
  {
    id: 'rickandmorty',
    title: 'Rick & Morty API',
    description: 'Accede al multiverso. Filtra personajes, episodios y ubicaciones de la serie animada.',
    endpoints: 3,
    method: 'GET /api/character',
    icon: Ghost,
    features: [
      'API REST + GraphQL disponibles.',
      'Filtros por nombre, status, especie y género.',
      'Paginación automática con metadata (info.next, info.prev).',
      'Imágenes de alta calidad de cada personaje.'
    ],
    codeSnippet: `// Buscar personajes
const response = await fetch(
  'https://rickandmortyapi.com/api/character/?name=rick'
);
const data = await response.json();

console.log(data.info.count);  // Total encontrados
console.log(data.results);     // Array de personajes`
  },
  {
    id: 'openweather',
    title: 'OpenWeatherMap',
    description: 'Clima en tiempo real. Consulta temperatura, humedad, viento y condiciones de cualquier ciudad.',
    endpoints: 5,
    method: 'GET /data/2.5/weather?q={city}',
    icon: CloudSun,
    features: [
      'Datos meteorológicos en tiempo real de cualquier ciudad.',
      'Requiere API Key gratuita (o key de demo para pruebas).',
      'Soporte para unidades métricas e imperiales.',
      'Iconos de condición climática incluidos.'
    ],
    codeSnippet: `// Consultar clima por ciudad
const API_KEY = "tu_api_key_aqui";
const response = await fetch(
  \`https://api.openweathermap.org/data/2.5/weather\` +
  \`?q=Madrid&appid=\${API_KEY}&units=metric\`
);
const weather = await response.json();
console.log(\`\${weather.main.temp}°C\`);`
  },
  {
    id: 'nasa',
    title: 'NASA APOD',
    description: 'Imagen Astronómica del Día. La NASA publica una nueva foto del cosmos diariamente con explicación científica.',
    endpoints: 1,
    method: 'GET /planetary/apod',
    icon: Telescope,
    features: [
      'Una imagen astronómica nueva cada día.',
      'Explicación científica detallada incluida.',
      'Soporte para imágenes HD y videos.',
      'API Key DEMO_KEY gratuita (30 req/hora).'
    ],
    codeSnippet: `// Imagen del Día de la NASA
const response = await fetch(
  'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY'
);
const apod = await response.json();

console.log(apod.title);
console.log(apod.url);
console.log(apod.explanation);`
  },
  {
    id: 'randomuser',
    title: 'Random User',
    description: 'Genera perfiles de usuario aleatorios. Obtén nombres, fotos, ubicaciones y datos de contacto realistas.',
    endpoints: 1,
    method: 'GET /api/',
    icon: User,
    features: [
      'Generación de datos procedimentales rápidos y fiables.',
      'Soporte para múltiples nacionalidades y géneros.',
      'Incluye avatares/fotos en varias resoluciones.',
      '100% gratuito, sin límites ni autenticación.'
    ],
    codeSnippet: `// Generar un usuario aleatorio
const response = await fetch(
  'https://randomuser.me/api/'
);
const data = await response.json();
const user = data.results[0];

console.log(user.name.first);    // Nombre
console.log(user.location.city); // Ciudad
console.log(user.picture.large); // URL de Foto`
  },
  {
    id: 'coingecko',
    title: 'CoinGecko',
    description: 'Datos del mercado crypto. Precios en tiempo real, capitalización, cambio 24h de miles de criptomonedas.',
    endpoints: 25,
    method: 'GET /api/v3/coins/markets',
    icon: Coins,
    features: [
      'Sin autenticación para tier gratuito.',
      'Precios en USD, EUR, y 30+ monedas fiat.',
      'Datos de más de 10,000 criptomonedas.',
      'Historial de precios, volumen y market cap.'
    ],
    codeSnippet: `// Top 5 criptomonedas
const response = await fetch(
  'https://api.coingecko.com/api/v3/coins/markets' +
  '?vs_currency=usd&order=market_cap_desc' +
  '&per_page=5&page=1'
);
const coins = await response.json();

coins.forEach(coin => {
  console.log(\`\${coin.name}: $\${coin.current_price}\`);
});`
  },
  {
    id: 'jsonplaceholder',
    title: 'JSONPlaceholder',
    description: 'API fake para prototipado. CRUD completo de posts, comentarios, álbumes, fotos, todos y usuarios.',
    endpoints: 6,
    method: 'GET /posts · POST /posts',
    icon: FileText,
    features: [
      'Sin autenticación — ideal para prototipos rápidos.',
      'Soporta GET, POST, PUT, PATCH, DELETE.',
      'Datos consistentes: 100 posts, 500 comentarios, etc.',
      'Respuestas simuladas realistas (POST retorna ID 101).'
    ],
    codeSnippet: `// Obtener posts y crear uno nuevo
const response = await fetch(
  'https://jsonplaceholder.typicode.com/posts?_limit=5'
);
const posts = await response.json();

// Crear un post
const newPost = await fetch(
  'https://jsonplaceholder.typicode.com/posts',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Mi post',
      body: 'Contenido...',
      userId: 1
    })
  }
);`
  }
];

function App() {
  const [selectedApi, setSelectedApi] = useState(apisData[0]);

  const selectorImages = [
    "https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1534996858221-380b92700493?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1561470508-fd4df1ed90b2?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
  ];

  const selectorOptions = apisData.map((api, index) => ({
    ...api,
    image: selectorImages[index],
    icon: <api.icon size={24} className="text-violet-400" />,
  }));

  const handleApiSelect = (index) => {
    setSelectedApi(apisData[index]);
    // Scroll to playground after a short delay
    setTimeout(() => {
      document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
  };

  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100 selection:bg-violet-500/30 overflow-hidden relative">

      {/* ===== 1. Hero Section (Animated Shader Hero) ===== */}
      <div className="w-full">
        <HeroDemo />
      </div>

      {/* ===== 2. Selector Interactivo ===== */}
      <main id="apis" className="relative z-10 w-full pt-16 pb-16 bg-[#060608]">
        <InteractiveSelector options={selectorOptions} onSelect={handleApiSelect} />
      </main>

      {/* ===== 3. Playground (Split-Screen) ===== */}
      <section id="playground" className="relative z-10 w-full py-24 bg-[#060608]">
        {/* Decorative gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.06)_0%,transparent_50%)] pointer-events-none" />
        <ApiPlayground selectedApi={selectedApi} apisData={apisData} />
      </section>

      {/* ===== 4. Flujo del Ecosistema ===== */}
      <section id="ecosystem" className="relative z-10 w-full py-24 bg-[#060608]">
        {/* Decorative gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(139,92,246,0.04)_0%,transparent_50%)] pointer-events-none" />
        <EcosystemFlow />
      </section>

      {/* ===== Footer ===== */}
      <footer className="relative z-10 border-t border-zinc-800/50 bg-[#060608]/80 backdrop-blur-md py-12 text-center">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <div className="w-12 h-12 mx-auto bg-violet-500/10 rounded-full flex items-center justify-center mb-4">
            <BrainCircuit className="text-violet-400 w-6 h-6" />
          </div>
          <p className="text-zinc-500 font-medium">El Ecosistema Interactivo — 7 APIs Públicas en Tiempo Real</p>
          <p className="mt-2 text-zinc-600 text-sm">
            PokéAPI · Rick & Morty · OpenWeatherMap · NASA · REST Countries · CoinGecko · JSONPlaceholder
          </p>
          <p className="mt-2 text-zinc-700 text-xs">Animaciones con Framer Motion • Glassmorphism • WebGL Shaders</p>
        </motion.div>
      </footer>
    </div>
  );
}

export default App;

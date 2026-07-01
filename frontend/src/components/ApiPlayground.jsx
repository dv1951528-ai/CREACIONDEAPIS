import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Copy, Check, Loader2, AlertTriangle, Search, Sparkles } from 'lucide-react';

// ============================
// API CONFIGURATIONS
// ============================
const API_CONFIGS = {
  pokeapi: {
    defaultQuery: 'pikachu',
    placeholder: 'Busca un Pokémon (ej: charizard, mewtwo)...',
    buildUrl: (query) => `https://pokeapi.co/api/v2/pokemon/${query.toLowerCase().trim()}`,
    buildCode: (query) => `// Buscar un Pokémon por nombre
const response = await fetch(
  'https://pokeapi.co/api/v2/pokemon/${query.toLowerCase().trim()}'
);
const pokemon = await response.json();

console.log(pokemon.name);       // "${query.toLowerCase().trim()}"
console.log(pokemon.types);      // [{type: {name: "..."}}]
console.log(pokemon.stats);      // [{base_stat: 55, stat: {name: "hp"}}]
console.log(pokemon.sprites);    // {front_default: "https://..."}`,
    transformResponse: (data) => ({
      name: data.name,
      id: data.id,
      types: data.types?.map(t => t.type.name),
      stats: data.stats?.map(s => ({ name: s.stat.name, value: s.base_stat })),
      sprite: data.sprites?.other?.['official-artwork']?.front_default || data.sprites?.front_default,
      height: data.height / 10,
      weight: data.weight / 10,
    }),
    renderWidget: (data, isLoading) => <PokemonWidget data={data} isLoading={isLoading} />,
  },

  rickandmorty: {
    defaultQuery: '',
    placeholder: 'Filtra personajes (ej: rick, morty, beth)...',
    buildUrl: (query) => query
      ? `https://rickandmortyapi.com/api/character/?name=${query.trim()}`
      : `https://rickandmortyapi.com/api/character`,
    buildCode: (query) => query
      ? `// Buscar personajes de Rick and Morty
const response = await fetch(
  'https://rickandmortyapi.com/api/character/?name=${query.trim()}'
);
const data = await response.json();

console.log(data.results);  // Array de personajes
// Cada personaje: { name, status, species, image, ... }`
      : `// Obtener todos los personajes
const response = await fetch(
  'https://rickandmortyapi.com/api/character'
);
const data = await response.json();

console.log(data.info.count);  // Total de personajes
console.log(data.results);     // Array de personajes (pag. 1)`,
    transformResponse: (data) => ({
      info: data.info,
      characters: (data.results || []).slice(0, 6).map(c => ({
        id: c.id, name: c.name, status: c.status,
        species: c.species, image: c.image, origin: c.origin?.name,
      })),
    }),
    renderWidget: (data, isLoading) => <RickMortyWidget data={data} isLoading={isLoading} />,
  },

  openweather: {
    defaultQuery: 'London',
    placeholder: 'Escribe una ciudad (ej: Madrid, Tokyo, Mexico City)...',
    buildUrl: (query) => `https://wttr.in/${encodeURIComponent(query.trim())}?format=j1`,
    buildCode: (query) => `// Consultar el clima de una ciudad (vía wttr.in)
const city = "${query.trim()}";

const response = await fetch(
  \`https://wttr.in/\${encodeURIComponent(city)}?format=j1\`
);
const weather = await response.json();

console.log(weather.current_condition[0].temp_C);      // Temperatura en °C
console.log(weather.current_condition[0].weatherDesc[0].value); // Descripción`,
    transformResponse: (data) => {
      const current = data.current_condition?.[0];
      const area = data.nearest_area?.[0];
      return {
        city: area?.areaName?.[0]?.value,
        country: area?.country?.[0]?.value,
        temp: current?.temp_C,
        feels_like: current?.FeelsLikeC,
        humidity: current?.humidity,
        description: current?.lang_es?.[0]?.value || current?.weatherDesc?.[0]?.value,
        icon: null,
        wind: current?.windspeedKmph,
      };
    },
    renderWidget: (data, isLoading) => <WeatherWidget data={data} isLoading={isLoading} />,
  },

  nasa: {
    defaultQuery: '',
    placeholder: 'Presiona "Ejecutar" para ver la imagen del día...',
    buildUrl: () => `https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY`,
    buildCode: () => `// Imagen Astronómica del Día (NASA APOD)
const API_KEY = "DEMO_KEY"; // Registra tu key en api.nasa.gov

const response = await fetch(
  \`https://api.nasa.gov/planetary/apod?api_key=\${API_KEY}\`
);
const apod = await response.json();

console.log(apod.title);        // Título de la imagen
console.log(apod.explanation);   // Explicación científica
console.log(apod.url);           // URL de la imagen
console.log(apod.date);          // Fecha`,
    transformResponse: (data) => ({
      title: data.title,
      explanation: data.explanation?.substring(0, 200) + '...',
      url: data.url,
      date: data.date,
      media_type: data.media_type,
      hdurl: data.hdurl,
    }),
    renderWidget: (data, isLoading) => <NasaWidget data={data} isLoading={isLoading} />,
  },

  randomuser: {
    defaultQuery: '',
    placeholder: 'Presiona "Ejecutar" para generar un usuario...',
    buildUrl: () => `https://randomuser.me/api/`,
    buildCode: () => `// Generar un usuario aleatorio
const response = await fetch('https://randomuser.me/api/');
const data = await response.json();
const user = data.results[0];

console.log(user.name.first);    // Nombre
console.log(user.location.city); // Ciudad
console.log(user.email);         // Correo
console.log(user.picture.large); // Foto de perfil`,
    transformResponse: (data) => {
      const u = data.results[0];
      return {
        name: `${u.name.first} ${u.name.last}`,
        email: u.email,
        location: `${u.location.city}, ${u.location.country}`,
        phone: u.phone,
        picture: u.picture.large,
        age: u.dob.age,
      };
    },
    renderWidget: (data, isLoading) => <RandomUserWidget data={data} isLoading={isLoading} />,
  },

  coingecko: {
    defaultQuery: '',
    placeholder: 'Presiona "Ejecutar" para ver el top 5 criptos...',
    buildUrl: () => `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=5&page=1&sparkline=false`,
    buildCode: () => `// Top 5 criptomonedas por capitalización
const response = await fetch(
  'https://api.coingecko.com/api/v3/coins/markets?' +
  'vs_currency=usd&order=market_cap_desc&per_page=5' +
  '&page=1&sparkline=false'
);
const coins = await response.json();

coins.forEach(coin => {
  console.log(\`\${coin.name}: $\${coin.current_price}\`);
  console.log(\`24h: \${coin.price_change_percentage_24h}%\`);
});`,
    transformResponse: (data) => ({
      coins: (Array.isArray(data) ? data : []).map(c => ({
        id: c.id, name: c.name, symbol: c.symbol?.toUpperCase(),
        price: c.current_price, change24h: c.price_change_percentage_24h?.toFixed(2),
        image: c.image, marketCap: c.market_cap,
      })),
    }),
    renderWidget: (data, isLoading) => <CryptoWidget data={data} isLoading={isLoading} />,
  },

  jsonplaceholder: {
    defaultQuery: '',
    placeholder: 'Escribe un título para el post...',
    buildUrl: () => `https://jsonplaceholder.typicode.com/posts?_limit=5`,
    buildCode: (query) => query
      ? `// Crear un nuevo post (simulado)
const response = await fetch(
  'https://jsonplaceholder.typicode.com/posts',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: "${query}",
      body: "Contenido del post...",
      userId: 1
    })
  }
);
const newPost = await response.json();
console.log(newPost); // { id: 101, title: "...", ... }`
      : `// Obtener los últimos 5 posts
const response = await fetch(
  'https://jsonplaceholder.typicode.com/posts?_limit=5'
);
const posts = await response.json();

posts.forEach(post => {
  console.log(\`#\${post.id}: \${post.title}\`);
});`,
    transformResponse: (data) => ({
      posts: Array.isArray(data)
        ? data.slice(0, 5).map(p => ({ id: p.id, title: p.title, body: p.body?.substring(0, 80) + '...' }))
        : [{ id: data.id, title: data.title, body: data.body }],
      isNew: !Array.isArray(data),
    }),
    renderWidget: (data, isLoading) => <PostsWidget data={data} isLoading={isLoading} />,
  },
};

// ============================
// MINI-WIDGETS POR API
// ============================

const WidgetSkeleton = () => (
  <div className="space-y-4 p-4">
    {[1,2,3].map(i => (
      <div key={i} className="h-12 rounded-xl shimmer" />
    ))}
  </div>
);

const PokemonWidget = ({ data, isLoading }) => {
  if (isLoading) return <WidgetSkeleton />;
  if (!data) return <WidgetPlaceholder text="Busca un Pokémon para comenzar" emoji="⚡" />;
  
  const typeColors = {
    fire: '#f97316', water: '#3b82f6', grass: '#22c55e', electric: '#eab308',
    psychic: '#ec4899', ice: '#06b6d4', dragon: '#8b5cf6', dark: '#71717a',
    fairy: '#f472b6', fighting: '#ef4444', normal: '#a8a29e', poison: '#a855f7',
    ground: '#d97706', flying: '#60a5fa', bug: '#84cc16', rock: '#78716c',
    ghost: '#7c3aed', steel: '#94a3b8',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4"
    >
      {data.sprite && (
        <motion.img
          src={data.sprite}
          alt={data.name}
          className="w-36 h-36 object-contain drop-shadow-[0_0_20px_rgba(139,92,246,0.3)]"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        />
      )}
      <div className="text-center">
        <h3 className="text-xl font-bold capitalize text-white">{data.name}</h3>
        <span className="text-xs text-zinc-500 font-mono">#{String(data.id).padStart(3, '0')}</span>
      </div>
      <div className="flex gap-2">
        {data.types?.map(t => (
          <span key={t} className="px-3 py-1 rounded-full text-xs font-bold text-white capitalize"
            style={{ background: typeColors[t] || '#6b7280' }}>
            {t}
          </span>
        ))}
      </div>
      <div className="w-full space-y-2 mt-2">
        {data.stats?.slice(0, 4).map(stat => (
          <div key={stat.name} className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-400 w-12 uppercase truncate">{stat.name.replace('special-', 'sp.')}</span>
            <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full stat-bar-fill"
                style={{
                  width: `${Math.min(100, (stat.value / 255) * 100)}%`,
                  background: stat.value > 100 ? '#22c55e' : stat.value > 60 ? '#eab308' : '#ef4444'
                }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (stat.value / 255) * 100)}%` }}
                transition={{ delay: 0.2, duration: 0.8 }}
              />
            </div>
            <span className="text-xs font-mono text-zinc-300 w-8 text-right">{stat.value}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-4 text-xs text-zinc-500 mt-1">
        <span>📏 {data.height}m</span>
        <span>⚖️ {data.weight}kg</span>
      </div>
    </motion.div>
  );
};

const RickMortyWidget = ({ data, isLoading }) => {
  if (isLoading) return <WidgetSkeleton />;
  if (!data) return <WidgetPlaceholder text="Cargando personajes..." emoji="🛸" />;

  const statusColor = { Alive: '#22c55e', Dead: '#ef4444', unknown: '#71717a' };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
      {data.info && (
        <p className="text-xs text-zinc-500 font-mono text-center">
          {data.info.count} personajes encontrados
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        {data.characters?.map(c => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-2 flex items-center gap-2 hover:border-violet-500/30 transition-all cursor-default"
          >
            <img src={c.image} alt={c.name} className="w-10 h-10 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-zinc-200 truncate">{c.name}</p>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor[c.status] || '#71717a' }} />
                <span className="text-[10px] text-zinc-400">{c.status} · {c.species}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

const WeatherWidget = ({ data, isLoading }) => {
  if (isLoading) return <WidgetSkeleton />;
  if (!data) return <WidgetPlaceholder text="Busca una ciudad para ver el clima" emoji="🌤️" />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-3">
        {data.icon && (
          <img src={`https://openweathermap.org/img/wn/${data.icon}@2x.png`} alt="" className="w-20 h-20" />
        )}
        <div className="text-center">
          <p className="text-4xl font-black text-white">{data.temp}°C</p>
          <p className="text-sm text-zinc-400 capitalize">{data.description}</p>
        </div>
      </div>
      <h3 className="text-lg font-bold text-zinc-200">
        {data.city}{data.country ? `, ${data.country}` : ''}
      </h3>
      <div className="grid grid-cols-3 gap-4 w-full mt-2">
        <div className="glass-card rounded-xl p-3 text-center">
          <p className="text-lg font-bold text-zinc-200">{data.feels_like}°</p>
          <p className="text-[10px] text-zinc-500 uppercase">Sensación</p>
        </div>
        <div className="glass-card rounded-xl p-3 text-center">
          <p className="text-lg font-bold text-zinc-200">{data.humidity}%</p>
          <p className="text-[10px] text-zinc-500 uppercase">Humedad</p>
        </div>
        <div className="glass-card rounded-xl p-3 text-center">
          <p className="text-lg font-bold text-zinc-200">{data.wind}</p>
          <p className="text-[10px] text-zinc-500 uppercase">Viento m/s</p>
        </div>
      </div>
    </motion.div>
  );
};

const NasaWidget = ({ data, isLoading }) => {
  if (isLoading) return <WidgetSkeleton />;
  if (!data) return <WidgetPlaceholder text="Presiona Ejecutar para cargar la imagen del día" emoji="🔭" />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
      {data.media_type === 'image' ? (
        <div className="relative rounded-xl overflow-hidden border border-zinc-800">
          <img src={data.url} alt={data.title} className="w-full h-44 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <p className="text-xs text-zinc-400 font-mono">{data.date}</p>
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-xl p-4">
          <p className="text-xs text-zinc-400">Video del día disponible en:</p>
          <a href={data.url} target="_blank" rel="noopener noreferrer" className="text-violet-400 text-sm underline">{data.url}</a>
        </div>
      )}
      <h3 className="text-sm font-bold text-zinc-200">{data.title}</h3>
      <p className="text-xs text-zinc-400 leading-relaxed">{data.explanation}</p>
    </motion.div>
  );
};

const RandomUserWidget = ({ data, isLoading }) => {
  if (isLoading) return <WidgetSkeleton />;
  if (!data) return <WidgetPlaceholder text="Presiona Ejecutar para generar un usuario" emoji="👤" />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-3">
      {data.picture && (
        <img src={data.picture} alt={data.name} className="w-24 h-24 rounded-full shadow-lg border border-zinc-700 object-cover" />
      )}
      <div className="text-center">
        <h3 className="text-xl font-bold text-white">{data.name}</h3>
        <p className="text-xs text-zinc-500">{data.email}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 w-full mt-1">
        {[
          { label: 'Ubicación', value: data.location },
          { label: 'Teléfono', value: data.phone },
          { label: 'Edad', value: data.age + ' años' },
        ].map(item => (
          <div key={item.label} className="glass-card rounded-xl p-2">
            <p className="text-[10px] text-zinc-500 uppercase">{item.label}</p>
            <p className="text-xs font-semibold text-zinc-200 truncate">{item.value || 'N/A'}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const CryptoWidget = ({ data, isLoading }) => {
  if (isLoading) return <WidgetSkeleton />;
  if (!data || !data.coins) return <WidgetPlaceholder text="Presiona Ejecutar para ver el mercado" emoji="📈" />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
      {data.coins.map((coin, i) => (
        <motion.div
          key={coin.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
          className="glass-card rounded-xl p-3 flex items-center gap-3 hover:border-violet-500/30 transition-all"
        >
          <img src={coin.image} alt={coin.name} className="w-8 h-8" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-zinc-200">{coin.symbol}</span>
              <span className="text-xs text-zinc-500">{coin.name}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-white">${coin.price?.toLocaleString()}</p>
            <p className={`text-xs font-mono ${parseFloat(coin.change24h) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {parseFloat(coin.change24h) >= 0 ? '+' : ''}{coin.change24h}%
            </p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

const PostsWidget = ({ data, isLoading }) => {
  if (isLoading) return <WidgetSkeleton />;
  if (!data) return <WidgetPlaceholder text="Carga o crea posts" emoji="📝" />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
      {data.isNew && (
        <div className="glass-card rounded-xl p-3 border-emerald-500/30 border mb-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-emerald-400 text-xs font-bold">✓ POST Creado</span>
          </div>
          <p className="text-sm text-zinc-200 font-semibold">{data.posts[0]?.title}</p>
          <p className="text-xs text-zinc-500 font-mono mt-1">ID: {data.posts[0]?.id}</p>
        </div>
      )}
      {!data.isNew && data.posts?.map((post, i) => (
        <motion.div
          key={post.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="glass-card rounded-xl p-3"
        >
          <div className="flex items-start gap-2">
            <span className="text-xs font-mono text-violet-400 mt-0.5">#{post.id}</span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-200 line-clamp-1">{post.title}</p>
              <p className="text-[10px] text-zinc-500 mt-1 line-clamp-2">{post.body}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

const WidgetPlaceholder = ({ text, emoji }) => (
  <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-center gap-3 p-4">
    <span className="text-4xl animate-float">{emoji}</span>
    <p className="text-sm text-zinc-500">{text}</p>
  </div>
);

// ============================
// TYPEWRITER JSON DISPLAY
// ============================

const TypewriterJSON = ({ jsonString }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!jsonString) return;
    setDisplayedText('');
    setIsDone(false);
    let idx = 0;
    const chars = jsonString;
    const speed = Math.max(2, Math.min(8, 800 / chars.length));

    const interval = setInterval(() => {
      if (idx < chars.length) {
        setDisplayedText(chars.substring(0, idx + 1));
        idx++;
      } else {
        setIsDone(true);
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [jsonString]);

  if (!jsonString) return null;

  return (
    <pre className="terminal text-[12px] leading-relaxed whitespace-pre-wrap break-all">
      <code>{colorizeJSON(displayedText)}</code>
      {!isDone && <span className="typewriter-cursor" />}
    </pre>
  );
};

// JSON colorizer for syntax highlighting
function colorizeJSON(text) {
  const parts = [];
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    if (ch === '"') {
      // Find closing quote
      let end = text.indexOf('"', i + 1);
      if (end === -1) end = text.length - 1;
      const str = text.substring(i, end + 1);

      // Check if it's a key (followed by colon)
      const afterQuote = text.substring(end + 1).trimStart();
      if (afterQuote.startsWith(':')) {
        parts.push(<span key={i} className="json-key">{str}</span>);
      } else {
        parts.push(<span key={i} className="json-string">{str}</span>);
      }
      i = end + 1;
    } else if (/[0-9.-]/.test(ch) && (i === 0 || /[:\s,[\{]/.test(text[i - 1]))) {
      let numStr = '';
      while (i < text.length && /[0-9.eE+-]/.test(text[i])) {
        numStr += text[i];
        i++;
      }
      parts.push(<span key={`n${i}`} className="json-number">{numStr}</span>);
    } else if (text.substring(i, i + 4) === 'true' || text.substring(i, i + 5) === 'false') {
      const word = text.substring(i, i + (text[i] === 't' ? 4 : 5));
      parts.push(<span key={i} className="json-boolean">{word}</span>);
      i += word.length;
    } else if (text.substring(i, i + 4) === 'null') {
      parts.push(<span key={i} className="json-null">null</span>);
      i += 4;
    } else if ('[]{}'.includes(ch)) {
      parts.push(<span key={i} className="json-bracket">{ch}</span>);
      i++;
    } else if (ch === ',') {
      parts.push(<span key={i} className="json-comma">{ch}</span>);
      i++;
    } else {
      parts.push(<span key={i}>{ch}</span>);
      i++;
    }
  }
  return parts;
}


// ============================
// MAIN PLAYGROUND COMPONENT
// ============================

const ApiPlayground = ({ selectedApi, apisData }) => {
  const [query, setQuery] = useState('');
  const [responseData, setResponseData] = useState(null);
  const [rawJSON, setRawJSON] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('code');
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  const config = API_CONFIGS[selectedApi?.id];
  const apiInfo = apisData?.find(a => a.id === selectedApi?.id);

  // Reset state when API changes
  useEffect(() => {
    setResponseData(null);
    setRawJSON('');
    setError(null);
    setIsLoading(false);
    setQuery(config?.defaultQuery || '');
    setActiveTab('code');
  }, [selectedApi?.id]);

  const executeRequest = useCallback(async () => {
    if (!config) return;
    setIsLoading(true);
    setError(null);
    setResponseData(null);
    setRawJSON('');
    setActiveTab('response');

    try {
      let url;
      // Special case for JSONPlaceholder POST
      if (selectedApi?.id === 'jsonplaceholder' && query.trim()) {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: query, body: 'Contenido generado desde el Playground', userId: 1 }),
        });
        const data = await response.json();
        setRawJSON(JSON.stringify(data, null, 2));
        setResponseData(config.transformResponse(data));
      } else {
        url = config.buildUrl(query);
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
        const data = await response.json();
        setRawJSON(JSON.stringify(data, null, 2).substring(0, 3000));
        setResponseData(config.transformResponse(data));
      }
    } catch (err) {
      setError(err.message || 'Error al conectar con la API');
    } finally {
      setIsLoading(false);
    }
  }, [config, query, selectedApi?.id]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') executeRequest();
  };

  const handleCopy = () => {
    const code = config?.buildCode(query || config.defaultQuery) || '';
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!config || !selectedApi) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-zinc-500">Selecciona una API arriba para comenzar</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-10"
      >
        <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-3 tracking-tight">
          <Sparkles className="inline w-8 h-8 text-violet-400 mr-2 mb-1" />
          Playground
        </h2>
        <p className="text-zinc-400 text-lg max-w-xl mx-auto">
          Interactúa con la API en tiempo real. Ejecuta peticiones y ve el JSON de respuesta.
        </p>
      </motion.div>

      {/* API Title Bar */}
      <motion.div
        key={selectedApi.id}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 mb-6 glass-card rounded-2xl p-4"
      >
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center border border-violet-500/20">
          {(() => {
            const IconComp = selectedApi.icon;
            if (!IconComp) return null;
            if (typeof IconComp === 'object' && IconComp.$$typeof) {
              return <IconComp size={20} className="text-violet-400" />;
            }
            if (typeof IconComp === 'function') {
              return <IconComp size={20} className="text-violet-400" />;
            }
            return IconComp;
          })()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-white">{apiInfo?.title || selectedApi.title}</h3>
          <p className="text-xs text-zinc-500 font-mono truncate">{apiInfo?.method || ''}</p>
        </div>
        <span className="px-3 py-1 text-xs font-semibold bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20">
          Pública
        </span>
      </motion.div>

      {/* Input + Execute */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={config.placeholder}
            className="playground-input pl-11"
          />
        </div>
        <button
          onClick={executeRequest}
          disabled={isLoading}
          className="playground-btn"
        >
          {isLoading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Ejecutando...</>
          ) : (
            <><Play className="w-4 h-4" /> Ejecutar</>
          )}
        </button>
      </div>

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-300">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Split Screen */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* LEFT: Widget */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card rounded-2xl p-5 min-h-[380px] overflow-y-auto max-h-[500px]"
        >
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-zinc-800">
            <div className="w-2 h-2 rounded-full bg-violet-500" />
            <span className="text-xs font-mono text-zinc-400 uppercase">Vista Previa</span>
          </div>
          {config.renderWidget(responseData, isLoading)}
        </motion.div>

        {/* RIGHT: Terminal */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card rounded-2xl overflow-hidden min-h-[380px] max-h-[500px] flex flex-col"
        >
          {/* Terminal Header */}
          <div className="terminal-header flex items-center justify-between px-4 py-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-zinc-900/60 rounded-lg p-0.5">
              <button
                onClick={() => setActiveTab('code')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all ${
                  activeTab === 'code'
                    ? 'bg-violet-500/20 text-violet-300'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Código
              </button>
              <button
                onClick={() => setActiveTab('response')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all ${
                  activeTab === 'response'
                    ? 'bg-violet-500/20 text-violet-300'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Respuesta {rawJSON ? '●' : ''}
              </button>
            </div>

            {/* Copy Button */}
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md transition-all"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>

          {/* Terminal Content */}
          <div className="flex-1 overflow-y-auto p-4">
            <AnimatePresence mode="wait">
              {activeTab === 'code' ? (
                <motion.div
                  key="code"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <pre className="terminal text-[12px] leading-relaxed whitespace-pre-wrap">
                    <code>{colorizeCode(config.buildCode(query || config.defaultQuery))}</code>
                  </pre>
                </motion.div>
              ) : (
                <motion.div
                  key="response"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-3 text-zinc-500">
                      <div className="loading-spinner" />
                      <span className="text-sm font-mono">Esperando respuesta...</span>
                    </div>
                  ) : rawJSON ? (
                    <TypewriterJSON jsonString={rawJSON} />
                  ) : (
                    <p className="text-zinc-500 text-sm font-mono">
                      // Ejecuta una petición para ver la respuesta aquí
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Code syntax highlighter (simple version)
function colorizeCode(code) {
  if (!code) return null;
  const lines = code.split('\n');
  return lines.map((line, lineIdx) => {
    if (line.trim().startsWith('//')) {
      return <span key={lineIdx}><span className="code-comment">{line}</span>{'\n'}</span>;
    }

    const parts = [];
    let remaining = line;
    let partKey = 0;

    // Keywords
    const keywords = ['const', 'let', 'var', 'await', 'async', 'function', 'return', 'if', 'else', 'for', 'while', 'new', 'method', 'headers', 'body'];
    const builtins = ['fetch', 'console', 'JSON', 'localStorage'];

    let wordBuffer = '';
    for (let i = 0; i < remaining.length; i++) {
      const ch = remaining[i];

      if (ch === '"' || ch === "'") {
        if (wordBuffer) { parts.push(<span key={`w${lineIdx}_${partKey++}`}>{wordBuffer}</span>); wordBuffer = ''; }
        let end = remaining.indexOf(ch, i + 1);
        if (end === -1) end = remaining.length - 1;
        parts.push(<span key={`s${lineIdx}_${partKey++}`} className="code-string">{remaining.substring(i, end + 1)}</span>);
        i = end;
      } else if (ch === '`') {
        if (wordBuffer) { parts.push(<span key={`w${lineIdx}_${partKey++}`}>{wordBuffer}</span>); wordBuffer = ''; }
        let end = remaining.indexOf('`', i + 1);
        if (end === -1) end = remaining.length - 1;
        parts.push(<span key={`t${lineIdx}_${partKey++}`} className="code-string">{remaining.substring(i, end + 1)}</span>);
        i = end;
      } else if (/[a-zA-Z_$]/.test(ch)) {
        let word = '';
        let j = i;
        while (j < remaining.length && /[a-zA-Z0-9_$]/.test(remaining[j])) { word += remaining[j]; j++; }

        if (wordBuffer) { parts.push(<span key={`w${lineIdx}_${partKey++}`}>{wordBuffer}</span>); wordBuffer = ''; }

        if (keywords.includes(word)) {
          parts.push(<span key={`k${lineIdx}_${partKey++}`} className="code-keyword">{word}</span>);
        } else if (builtins.includes(word)) {
          parts.push(<span key={`f${lineIdx}_${partKey++}`} className="code-function">{word}</span>);
        } else if (remaining[j] === '(') {
          parts.push(<span key={`fn${lineIdx}_${partKey++}`} className="code-function">{word}</span>);
        } else if (remaining[j] === ':' || remaining[j] === '.') {
          parts.push(<span key={`p${lineIdx}_${partKey++}`} className="code-property">{word}</span>);
        } else {
          parts.push(<span key={`v${lineIdx}_${partKey++}`}>{word}</span>);
        }
        i = j - 1;
      } else {
        wordBuffer += ch;
      }
    }
    if (wordBuffer) parts.push(<span key={`w${lineIdx}_${partKey++}`}>{wordBuffer}</span>);

    return <span key={lineIdx}>{parts}{'\n'}</span>;
  });
}

export default ApiPlayground;

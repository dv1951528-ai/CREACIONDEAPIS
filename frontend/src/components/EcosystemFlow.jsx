import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, CheckCircle2, Loader2, User, CloudSun, Zap, Coins, FileText, ArrowRight } from 'lucide-react';

const FLOW_STEPS = [
  {
    id: 'user',
    title: 'Usuario Random',
    icon: User,
    description: 'RandomUser API',
    color: '#3b82f6',
    api: 'https://randomuser.me/api/',
    extract: (data) => {
      const user = data.results[0];
      return { 
        name: `${user.name.first} ${user.name.last}`, 
        city: user.location.city, 
        country: user.location.country,
        picture: user.thumbnail || user.picture?.thumbnail
      };
    },
  },
  {
    id: 'weather',
    title: 'Ver Clima',
    icon: CloudSun,
    description: 'Wttr.in API',
    color: '#f59e0b',
    api: null, // Dynamic: uses capital from step 1
    buildUrl: (prevData) => {
      const city = prevData?.user?.city || 'Tokyo';
      return `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
    },
    extract: (data) => ({
      temp: data.current_condition[0].temp_C,
      description: data.current_condition[0].lang_es?.[0]?.value || data.current_condition[0].weatherDesc[0].value,
      icon: null,
    }),
  },
  {
    id: 'pokemon',
    title: 'Pokémon Random',
    icon: Zap,
    description: 'PokéAPI',
    color: '#8b5cf6',
    api: null,
    buildUrl: () => {
      const id = Math.floor(Math.random() * 151) + 1;
      return `https://pokeapi.co/api/v2/pokemon/${id}`;
    },
    extract: (data) => ({
      name: data.name,
      sprite: data.sprites?.other?.['official-artwork']?.front_default || data.sprites?.front_default,
      types: data.types?.map(t => t.type.name),
    }),
  },
  {
    id: 'crypto',
    title: 'Precio BTC',
    icon: Coins,
    description: 'CoinGecko API',
    color: '#22c55e',
    api: 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd',
    extract: (data) => ({
      btcPrice: data.bitcoin?.usd,
    }),
  },
  {
    id: 'post',
    title: 'Guardar Log',
    icon: FileText,
    description: 'JSONPlaceholder API',
    color: '#ec4899',
    api: 'https://jsonplaceholder.typicode.com/posts',
    method: 'POST',
    buildBody: (allData) => ({
      title: `Flujo completado: ${allData?.country?.country || 'País'}`,
      body: `Clima: ${allData?.weather?.temp}°C, Pokémon: ${allData?.pokemon?.name}, BTC: $${allData?.crypto?.btcPrice}`,
      userId: 1,
    }),
    extract: (data) => ({ postId: data.id, title: data.title }),
  },
];

const EcosystemFlow = () => {
  const [currentStep, setCurrentStep] = useState(-1);
  const [stepResults, setStepResults] = useState({});
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const resetFlow = useCallback(() => {
    setCurrentStep(-1);
    setStepResults({});
    setIsRunning(false);
    setIsDone(false);
  }, []);

  const runFlow = useCallback(async () => {
    resetFlow();
    setIsRunning(true);
    const results = {};

    for (let i = 0; i < FLOW_STEPS.length; i++) {
      setCurrentStep(i);
      const step = FLOW_STEPS[i];

      // Small delay for visual effect
      await new Promise(r => setTimeout(r, 600));

      try {
        let url = step.api;
        let options = {};

        if (step.buildUrl) {
          url = step.buildUrl(results);
        }

        if (step.method === 'POST') {
          options = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(step.buildBody(results)),
          };
        }

        const response = await fetch(url, options);
        if (!response.ok) throw new Error(`Error ${response.status}`);
        const data = await response.json();
        const extracted = step.extract(data);
        results[step.id] = extracted;

        setStepResults(prev => ({ ...prev, [step.id]: { success: true, data: extracted } }));
      } catch (err) {
        results[step.id] = { error: err.message };
        setStepResults(prev => ({ ...prev, [step.id]: { success: false, error: err.message } }));
      }

      // Pause between steps for visual effect
      await new Promise(r => setTimeout(r, 400));
    }

    setCurrentStep(FLOW_STEPS.length);
    setIsRunning(false);
    setIsDone(true);
  }, [resetFlow]);

  return (
    <div className="w-full max-w-6xl mx-auto px-4">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-14"
      >
        <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-3 tracking-tight">
          Flujo del Ecosistema
        </h2>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
          Mira cómo 5 APIs se conectan en una transacción real. Cada paso usa datos del anterior.
        </p>
      </motion.div>

      {/* Timeline */}
      <div className="relative mb-12">
        {/* Connection line */}
        <div className="absolute top-12 left-0 right-0 h-0.5 bg-zinc-800 hidden md:block" style={{ left: '10%', right: '10%' }}>
          <motion.div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-500 to-purple-500"
            initial={{ width: '0%' }}
            animate={{ width: currentStep >= 0 ? `${Math.min(100, ((currentStep) / (FLOW_STEPS.length - 1)) * 100)}%` : '0%' }}
            transition={{ duration: 0.5 }}
          />
        </div>

        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 md:gap-2 relative z-10">
          {FLOW_STEPS.map((step, idx) => {
            const StepIcon = step.icon;
            const result = stepResults[step.id];
            const isActive = idx === currentStep;
            const isCompleted = result?.success;
            const isFailed = result && !result.success;
            const isPending = idx > currentStep;

            return (
              <div key={step.id} className="flex flex-col items-center text-center w-full md:w-1/5 relative">
                {/* Node */}
                <motion.div
                  animate={{
                    scale: isActive ? 1.15 : 1,
                    borderColor: isCompleted ? step.color : isActive ? '#8b5cf6' : '#27272a',
                  }}
                  className={`
                    relative w-24 h-24 rounded-2xl flex items-center justify-center border-2 transition-colors duration-300 mb-3
                    ${isCompleted ? 'glass-strong' : isActive ? 'glass-strong' : 'bg-zinc-900/60'}
                    ${isActive ? 'timeline-node-active' : ''}
                  `}
                  style={{
                    borderColor: isCompleted ? step.color : undefined,
                    boxShadow: isCompleted ? `0 0 20px ${step.color}30, 0 0 40px ${step.color}10` : undefined,
                  }}
                >
                  {isActive && isRunning ? (
                    <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                  ) : isCompleted ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="relative"
                    >
                      <StepIcon className="w-8 h-8" style={{ color: step.color }} />
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute -top-1 -right-1" />
                    </motion.div>
                  ) : (
                    <StepIcon className={`w-8 h-8 ${isPending ? 'text-zinc-600' : 'text-zinc-400'}`} />
                  )}
                </motion.div>

                {/* Label */}
                <h4 className={`text-sm font-bold mb-1 transition-colors ${
                  isCompleted ? 'text-white' : isActive ? 'text-violet-300' : 'text-zinc-500'
                }`}>
                  {step.title}
                </h4>
                <p className="text-[10px] text-zinc-600 font-mono">{step.description}</p>

                {/* Result Data */}
                <AnimatePresence>
                  {result?.success && (
                    <motion.div
                      initial={{ opacity: 0, y: -5, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      className="mt-2 glass-card rounded-lg p-2 text-left w-full max-w-[180px]"
                    >
                      {step.id === 'user' && result.data && (
                        <div className="flex items-center gap-2">
                          {result.data.picture && <img src={result.data.picture} alt="" className="w-6 h-6 rounded-full" />}
                          <span className="text-xs text-zinc-300 truncate">{result.data.name}</span>
                        </div>
                      )}
                      {step.id === 'weather' && result.data && (
                        <div className="flex items-center gap-2">
                          {result.data.icon && <img src={`https://openweathermap.org/img/wn/${result.data.icon}.png`} alt="" className="w-6 h-6" />}
                          <span className="text-xs text-zinc-300">{result.data.temp}°C</span>
                        </div>
                      )}
                      {step.id === 'pokemon' && result.data && (
                        <div className="flex items-center gap-2">
                          {result.data.sprite && <img src={result.data.sprite} alt="" className="w-8 h-8" />}
                          <span className="text-xs text-zinc-300 capitalize">{result.data.name}</span>
                        </div>
                      )}
                      {step.id === 'crypto' && result.data && (
                        <span className="text-xs text-emerald-400 font-mono">${result.data.btcPrice?.toLocaleString()}</span>
                      )}
                      {step.id === 'post' && result.data && (
                        <span className="text-xs text-pink-400 font-mono">Post #{result.data.postId}</span>
                      )}
                    </motion.div>
                  )}
                  {isFailed && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-2 text-xs text-red-400 font-mono"
                    >
                      Error
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Arrow between nodes (mobile) */}
                {idx < FLOW_STEPS.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-zinc-700 mt-2 md:hidden" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-center gap-4">
        {!isRunning && !isDone && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={runFlow}
            className="px-10 py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-2xl font-bold text-lg transition-all shadow-lg shadow-violet-500/20 cursor-pointer flex items-center gap-3"
          >
            <Play className="w-5 h-5" />
            Simular Flujo de Compra Completo
          </motion.button>
        )}
        {isRunning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 px-8 py-4 glass-card rounded-2xl"
          >
            <div className="loading-spinner" />
            <span className="text-zinc-300 font-medium">Ejecutando paso {currentStep + 1} de {FLOW_STEPS.length}...</span>
          </motion.div>
        )}
        {isDone && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="flex items-center gap-3 px-8 py-4 glass-card rounded-2xl border-emerald-500/30 border">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span className="text-emerald-300 font-medium">
                ¡Flujo completado! 5 APIs conectadas exitosamente.
              </span>
            </div>
            <button
              onClick={resetFlow}
              className="flex items-center gap-2 px-6 py-2 text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reiniciar
            </button>
          </motion.div>
        )}
      </div>

      {/* Summary Card (after completion) */}
      <AnimatePresence>
        {isDone && Object.keys(stepResults).length === FLOW_STEPS.length && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-10 glass-card rounded-2xl p-6"
          >
            <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Resumen del Flujo</h4>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-center">
              {FLOW_STEPS.map(step => {
                const result = stepResults[step.id];
                return (
                  <div key={step.id} className="glass rounded-xl p-3">
                    <step.icon className="w-5 h-5 mx-auto mb-1" style={{ color: result?.success ? step.color : '#ef4444' }} />
                    <p className="text-xs font-semibold text-zinc-300">{step.title}</p>
                    <p className="text-[10px] text-zinc-500 mt-1">
                      {result?.success ? '✓ OK' : '✗ Error'}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Log output */}
            <div className="mt-4 glass rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-mono text-zinc-400">Log de Transacción</span>
              </div>
              <pre className="terminal text-[11px] text-zinc-400 whitespace-pre-wrap">
{stepResults.country?.data?.country && `✓ País encontrado: ${stepResults.country.data.country} (${stepResults.country.data.capital})\n`}
{stepResults.weather?.data && `✓ Clima en ${stepResults.country?.data?.capital}: ${stepResults.weather.data.temp}°C, ${stepResults.weather.data.description}\n`}
{stepResults.pokemon?.data && `✓ Pokémon capturado: ${stepResults.pokemon.data.name} [${stepResults.pokemon.data.types?.join(', ')}]\n`}
{stepResults.crypto?.data && `✓ Bitcoin price: $${stepResults.crypto.data.btcPrice?.toLocaleString()}\n`}
{stepResults.post?.data && `✓ Log guardado como Post #${stepResults.post.data.postId}\n`}
{`\n═══ Flujo completado en ${FLOW_STEPS.length} pasos ═══`}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EcosystemFlow;

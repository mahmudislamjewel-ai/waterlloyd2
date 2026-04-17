import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import GlobalChart from './components/GlobalChart';
import UserSearch from './components/UserSearch';
import WorldMap from './components/Map';
import { Droplets, Activity, ListChecks } from 'lucide-react';

export default function App() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Determine the base URL dynamically depending on whether it's preview or production
    const baseUrl = window.location.origin;
    
    fetch(`${baseUrl}/api/data`)
      .then(res => res.json())
      .then(fetchedData => {
        setData(fetchedData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch data", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-charcoal text-soft-ivory selection:bg-accent-gray selection:text-soft-ivory flex flex-col font-serif overflow-x-hidden">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-cool-gray border-b border-accent-gray px-8 py-4 flex flex-col sm:flex-row justify-between items-center z-10 w-full"
      >
        <div className="flex items-center gap-3">
          <Droplets size={36} className="text-soft-ivory" />
          <h1 className="text-3xl font-anton tracking-widest text-soft-ivory m-0">WATERLLOYD</h1>
        </div>
        <div className="text-center sm:text-right">
           <span className="font-anton uppercase tracking-wider text-soft-ivory">Admin View</span>
           <p className="text-xs opacity-70 mt-1 max-w-sm font-sans tracking-wide">
             Monitoring pH, TDS, Turbidity, and Temperature
           </p>
        </div>
      </motion.header>

      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Map and Global Chart */}
        <div className="lg:col-span-2 space-y-8">
          <motion.section 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-anton flex items-center gap-2">
                <Activity size={24} className="text-green-400"/> Live Quality Map
              </h2>
              <div className="flex gap-4 text-sm font-serif">
                 <span className="flex items-center gap-2"><div className="w-4 h-4 rounded-full glow-red"></div> Bad</span>
                 <span className="flex items-center gap-2"><div className="w-4 h-4 rounded-full glow-yellow"></div> Usable</span>
                 <span className="flex items-center gap-2"><div className="w-4 h-4 rounded-full glow-blue"></div> Fresh</span>
              </div>
            </div>
            {loading ? (
               <div className="w-full h-96 flex items-center justify-center bg-[#1a1a1a] rounded-[8px] animate-pulse border border-accent-gray">
                  <p className="text-cool-gray">Loading map data...</p>
               </div>
            ) : (
               <div className="w-full h-96 bg-[#1a1a1a] rounded-[8px] border border-accent-gray overflow-hidden relative p-0">
                  <WorldMap data={data} />
               </div>
            )}
          </motion.section>

          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
             {loading ? (
                <div className="w-full h-80 bg-cool-gray rounded-[4px] animate-pulse border border-accent-gray p-4"></div>
             ) : (
                <div className="w-full bg-cool-gray rounded-[4px] border border-accent-gray p-5">
                   <GlobalChart data={data} />
                </div>
             )}
          </motion.section>
        </div>

        {/* Right Column: User Search & Information */}
        <div className="space-y-6">
          
          <motion.section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-cool-gray p-5 rounded-[4px] border border-accent-gray"
          >
             <UserSearch data={data} />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-cool-gray p-5 rounded-[4px] border border-accent-gray"
          >
            <h2 className="text-2xl font-anton mb-4 flex items-center gap-2 text-soft-ivory">
              <ListChecks size={24} className="text-soft-ivory" /> End Water Pollution
            </h2>
            <div className="font-serif text-sm text-[rgba(250,249,246,0.8)] space-y-4 italic leading-relaxed">
              <p>"Water quality largely depends on keeping industrial and domestic waste out of our rivers and lakes. Here is how you can help:"</p>
              
              <ul className="list-disc pl-5 space-y-2 text-soft-ivory not-italic">
                <li><strong>Proper Waste Disposal:</strong> Never throw chemicals, oils, or non-biodegradable items into drains.</li>
                <li><strong>Report Illegal Dumping:</strong> If you see factories releasing untreated water, report them to local authorities.</li>
                <li><strong>Community Cleanups:</strong> Organize and participate in local river banks and lake cleanup initiatives.</li>
                <li><strong>Reduce Plastic Use:</strong> Minimize single-use plastics that often end up in water bodies.</li>
              </ul>
              <p className="pt-2 border-t border-accent-gray mt-4 text-xs italic opacity-70">
                Data sent by ESP32 microcontrollers are analyzed automatically.
                Every reading matters for our future.
              </p>
            </div>
          </motion.section>

        </div>
      </main>

    </div>
  );
}

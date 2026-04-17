import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { Search } from 'lucide-react';
import { motion } from 'motion/react';

export default function UserSearch({ data }: { data: any[] }) {
  const [search, setSearch] = useState('');
  const [userData, setUserData] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = () => {
    setHasSearched(true);
    const filtered = data.filter(d => d.username.toLowerCase() === search.toLowerCase());
    setUserData(filtered.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
  };

  return (
    <div className="bg-transparent">
      <h2 className="text-2xl font-anton mb-4 text-soft-ivory">Search Your Device & Area</h2>
      <p className="text-[rgba(250,249,246,0.7)] text-sm mb-4">Enter your username to view your device's historical quality records.</p>
      
      <div className="flex gap-2 flex-col sm:flex-row mb-6">
        <input 
          type="text" 
          placeholder="SEARCH DEVICE ID OR USERNAME"
          className="flex-1 bg-charcoal text-soft-ivory border border-accent-gray rounded-[4px] px-4 py-2 font-serif focus:outline-none focus:border-soft-ivory transition-all"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button 
          onClick={handleSearch}
          className="bg-soft-ivory text-charcoal px-6 py-2 rounded-[4px] font-bold flex justify-center items-center gap-2 hover:bg-white transition-colors"
        >
          <Search size={18} /> Search
        </button>
      </div>

      {hasSearched && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          {userData.length > 0 ? (
            <div className="w-full h-80">
               <h3 className="text-lg font-anton mb-2 text-soft-ivory">Device Records for: {search}</h3>
               <div className="w-full h-[85%] border-l border-b border-soft-ivory mt-2 pb-2">
                 <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={userData} margin={{ top: 5, right: 20, bottom: -10, left: -20 }}>
                      <XAxis 
                        dataKey="timestamp" 
                        tickFormatter={(tick) => format(new Date(tick), 'MMM dd')} 
                        stroke="transparent"
                        tick={{ fill: '#FAF9F6', fontSize: 10, fontFamily: 'Times New Roman' }}
                      />
                      <YAxis stroke="transparent" tick={{ fill: '#FAF9F6', fontSize: 10, fontFamily: 'Times New Roman' }} domain={[0, 100]} />
                      <Tooltip 
                         contentStyle={{ backgroundColor: '#121212', border: '1px solid #4A4A4A', color: '#FAF9F6', borderRadius: '4px' }}
                         labelFormatter={(label) => format(new Date(label), 'MMM dd, yyyy HH:mm')}
                      />
                      <Line type="monotone" dataKey="qualityScore" stroke="#FAF9F6" strokeWidth={2} dot={{ fill: '#FAF9F6', strokeWidth: 0, r: 3 }} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
               </div>
            </div>
          ) : (
            <p className="text-[rgba(250,249,246,0.5)]">No records found for username "{search}".</p>
          )}
        </motion.div>
      )}
    </div>
  );
}

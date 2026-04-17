import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function GlobalChart({ data }: { data: any[] }) {
  // Process data to calculate average over time
  // For demonstration, let's group by day, or hour. We'll sort by time.
  const sorted = [...data].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  
  return (
    <div className="w-full h-80 bg-transparent">
      <h3 className="text-xl font-anton mb-6 text-soft-ivory tracking-wide">GLOBAL AVERAGE WATER QUALITY</h3>
      <div className="w-full h-[80%] border-l border-b border-soft-ivory p-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sorted} margin={{ top: 5, right: 20, bottom: -5, left: -20 }}>
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={(tick) => format(new Date(tick), 'MMM dd')} 
              stroke="transparent"
              tick={{ fill: '#FAF9F6', fontSize: 10, fontFamily: 'Times New Roman' }}
            />
            <YAxis stroke="transparent" tick={{ fill: '#FAF9F6', fontSize: 10, fontFamily: 'Times New Roman' }} domain={[0, 100]} />
            <Tooltip 
               contentStyle={{ backgroundColor: '#121212', border: '1px solid #4A4A4A', color: '#FAF9F6', borderRadius: '4px' }}
               labelFormatter={(label) => format(new Date(label), 'MMM dd, yyyy HH:mm:ss')}
            />
            <Line type="monotone" dataKey="qualityScore" stroke="#FAF9F6" strokeWidth={2} dot={{ fill: '#FAF9F6', r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

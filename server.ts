import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, query, where, serverTimestamp, orderBy } from 'firebase/firestore';

// Load Firebase Config
const firebaseConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

export interface WaterData {
  id: string;
  username: string;
  lat: number;
  lon: number;
  ph: number;
  tds: number;
  turbidity: number;
  temperature: number;
  timestamp: string;
  qualityScore: number;
}

function calculateQuality(ph: number, tds: number, turb: number, temp: number): number {
  let score = 100;
  if (ph < 6.5 || ph > 8.5) score -= Math.abs(ph - 7.5) * 10;
  if (tds > 300) score -= (tds - 300) / 10;
  if (turb > 1) score -= (turb - 1) * 10;
  return Math.max(0, Math.min(100, Math.round(score)));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  // API Route: Submit Data from ESP32
  app.post('/api/data', async (req, res) => {
    try {
      const { username, lat, lon, ph, tds, turbidity, temperature } = req.body;
      
      const qualityScore = calculateQuality(ph, tds, turbidity, temperature);
      
      const firestoreData = {
        username: username || 'Unknown',
        lat: parseFloat(lat),
        lon: parseFloat(lon),
        ph: parseFloat(ph),
        tds: parseFloat(tds),
        turbidity: parseFloat(turbidity),
        temperature: parseFloat(temperature),
        qualityScore,
        visibility: 'public',
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'waterReadings'), firestoreData);
      console.log('Saved ESP32 data to Firebase with ID:', docRef.id);

      res.status(200).json({ success: true, message: "Data received", dataId: docRef.id });
    } catch (err) {
      console.error("Firebase insertion error:", err);
      res.status(500).json({ error: "Failed to process data" });
    }
  });

  // API Route: Get all data
  app.get('/api/data', async (req, res) => {
    try {
      const q = query(collection(db, 'waterReadings'), where('visibility', '==', 'public'));
      const querySnapshot = await getDocs(q);
      const data: any[] = [];
      querySnapshot.forEach((doc) => {
        const d = doc.data();
        data.push({
          id: doc.id,
          ...d,
          timestamp: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString()
        });
      });
      res.json(data);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed fetching from DB" });
    }
  });

  // API Route: Get user specific data
  app.get('/api/data/user/:username', async (req, res) => {
    try {
      const usernameLower = req.params.username.toLowerCase();
      // Since case-insensitive query isn't native, we fetch all public and filter (or exact case query)
      const q = query(collection(db, 'waterReadings'), where('visibility', '==', 'public'));
      const querySnapshot = await getDocs(q);
      const data: any[] = [];
      querySnapshot.forEach((doc) => {
        const d = doc.data();
        if (d.username.toLowerCase() === usernameLower) {
          data.push({
            id: doc.id,
            ...d,
            timestamp: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString()
          });
        }
      });
      res.json(data);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed fetching from DB" });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.listen(PORT, '0.0.0.0', () => console.log(`Server running on http://localhost:${PORT}`));
}

startServer();

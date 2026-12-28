import { useEffect, useState } from 'react';
import Hero from '../components/landing/Hero.jsx';
import HowItWorks from '../components/landing/HowItWorks.jsx';
import Stats from '../components/landing/Stats.jsx';
import Features from '../components/landing/Features.jsx';
import Benefits from '../components/landing/Benefits.jsx';
import { api } from '../api/client.js';

export default function HomePage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/stats').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <Hero />
      <HowItWorks />
      <Stats stats={stats} />
      <Features />
      <Benefits />
    </>
  );
}
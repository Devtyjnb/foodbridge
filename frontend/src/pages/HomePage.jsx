import Hero from '../components/landing/Hero.jsx';
import HowItWorks from '../components/landing/HowItWorks.jsx';
import Stats from '../components/landing/Stats.jsx';
import Features from '../components/landing/Features.jsx';
import Benefits from '../components/landing/Benefits.jsx';

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Stats />
      <Features />
      <Benefits />
    </>
  );
}
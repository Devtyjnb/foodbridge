import { useState } from 'react';
import Overview from './Overview.jsx';
import NgoReview from './NgoReview.jsx';
import { Users, Donations, Reports } from './Moderation.jsx';

const tabs = { Overview, 'NGO applications': NgoReview, Users, Donations, Reports };

export default function AdminPage() {
  const [tab, setTab] = useState('Overview');
  const Panel = tabs[tab];

  return (
    <>
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <nav className="my-5 flex flex-wrap gap-2">
        {Object.keys(tabs).map((name) => (
          <button key={name} onClick={() => setTab(name)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === name ? 'bg-forest text-white' : 'bg-white'}`}>
            {name}
          </button>
        ))}
      </nav>
      <Panel />
    </>
  );
}
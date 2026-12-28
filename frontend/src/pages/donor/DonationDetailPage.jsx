import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import StatusBadge from '../../components/donation/StatusBadge.jsx';
import PickupCode from '../../components/donation/PickupCode.jsx';
import Timeline from '../../components/donation/Timeline.jsx';
import { getDonation, deleteDonation } from '../../api/donations.js';
import { getErrorMessage } from '../../api/client.js';
import ReportButton from '../../components/donation/ReportButton.jsx';

export default function DonationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [d, setDonation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () => getDonation(id).then(setDonation).catch((e) => setError(getErrorMessage(e)));
    load();
    const timer = setInterval(load, 10000); // shows NGO updates without refreshing
    return () => clearInterval(timer);
  }, [id]);

  async function handleDelete() {
    if (!window.confirm('Delete this donation?')) return;
    try {
      await deleteDonation(id);
      navigate('/donor');
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  if (!d) return <p>{error || 'Loading…'}</p>;

  return (
    <article className="rounded-xl bg-white p-6">
      <StatusBadge status={d.status} />
      <h1 className="mt-3 text-3xl font-bold">{d.foodName}</h1>
      <p className="mt-2">{d.description}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {d.images.map((image) => (
          <img key={image.publicId} src={image.url} alt={d.foodName} className="h-32 rounded-lg" />
        ))}
      </div>
      <ul className="mt-4 space-y-1">
        <li>Quantity: {d.quantity} {d.unit} (about {d.estimatedKg} kg)</li>
        <li>Diet: {d.dietary}. Allergens: {d.allergens}</li>
        <li>Storage: {d.storage}</li>
        <li>Pick up by: {new Date(d.pickupDeadline).toLocaleString()}</li>
        <li>Address: {d.pickupAddress}</li>
      </ul>
      {d.pickupCode && <PickupCode code={d.pickupCode} />}
      <Timeline donation={d} />
      {d.claim && <ReportButton donationId={d._id} about="ngo" />}

      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {d.status === 'available' && (
        <div className="mt-6 flex gap-4">
          <Link to="edit" className="font-semibold underline">Edit</Link>
          <button onClick={handleDelete} className="font-semibold text-red-700 underline">Delete</button>
        </div>
      )}
    </article>
  );
}
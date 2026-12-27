import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import Field from '../../components/ui/Field.jsx';
import LocationPicker from '../../components/map/LocationPicker.jsx';
import { getDonation, saveDonation } from '../../api/donations.js';
import { getErrorMessage } from '../../api/client.js';
import { useAuth } from '../../hooks/useAuth.js';

// Converts a saved date into the format the date input needs
const toInput = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const options = (list) => list.map((value) => <option key={value} value={value}>{value}</option>);

export default function DonationFormPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) getDonation(id).then(setDonation).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get('lat')) return setError('Pin the pickup location on the map');
    const files = data.getAll('images').filter((file) => file.size);
    if (files.length > 3 || files.some((file) => file.size > 3 * 1024 * 1024)) {
      return setError('Choose up to 3 photos, each under 3 MB');
    }
    if (!files.length) data.delete('images');
    for (const key of ['preparedAt', 'pickupDeadline']) {
      data.set(key, new Date(data.get(key)).toISOString());
    }
    setError('');
    setBusy(true);
    try {
      const saved = await saveDonation(data, id);
      navigate(`/donor/donations/${saved._id}`);
    } catch (e) {
      setError(getErrorMessage(e));
      setBusy(false);
    }
  }

  if (id && !donation) return <p>{error || 'Loading…'}</p>;
  const d = donation ?? {};
  const saved = d.location && { lat: d.location.coordinates[1], lng: d.location.coordinates[0] };

  return (
    <>
      <h1 className="text-3xl font-bold">{id ? 'Edit donation' : 'Donate food'}</h1>
      <form key={id ?? 'new'} onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Food name" name="foodName" defaultValue={d.foodName} />
        <Field label="Category" name="category" as="select" defaultValue={d.category}>
          {options(['cooked', 'bakery', 'produce', 'dairy', 'packaged', 'other'])}
        </Field>
        <Field label="Description" name="description" as="textarea" defaultValue={d.description} />
        <Field label="Allergens (or none)" name="allergens" as="textarea" defaultValue={d.allergens} />
        <Field label="Quantity" name="quantity" type="number" min="0.1" step="any" defaultValue={d.quantity} />
        <Field label="Unit" name="unit" as="select" defaultValue={d.unit}>
          {options(['servings', 'kg', 'litres', 'packets', 'pieces'])}
        </Field>
        <Field label="Approximate weight (kg)" name="estimatedKg" type="number" min="0.1" step="any" defaultValue={d.estimatedKg} />
        <Field label="Diet" name="dietary" as="select" defaultValue={d.dietary}>
          {options(['vegetarian', 'vegan', 'non-vegetarian'])}
        </Field>
        <Field label="Prepared at" name="preparedAt" type="datetime-local" defaultValue={toInput(d.preparedAt)} />
        <Field label="Pickup deadline" name="pickupDeadline" type="datetime-local" defaultValue={toInput(d.pickupDeadline)} />
        <Field label="Storage" name="storage" as="select" defaultValue={d.storage}>
          {options(['room', 'refrigerated', 'frozen'])}
        </Field>
        <Field label="Photos (up to 3)" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple required={false} />
        <div className="sm:col-span-2">
          <Field label="Pickup address" name="pickupAddress" as="textarea" minLength={10} defaultValue={d.pickupAddress ?? user.address} />
        </div>
        <div className="sm:col-span-2">
          <LocationPicker initial={saved} />
        </div>
        {error && <p role="alert" className="text-red-700 sm:col-span-2">{error}</p>}
        <button disabled={busy} className="rounded-lg bg-forest py-3 font-semibold text-white disabled:opacity-60 sm:col-span-2">
          {busy ? 'Saving…' : 'Save donation'}
        </button>
      </form>
    </>
  );
}
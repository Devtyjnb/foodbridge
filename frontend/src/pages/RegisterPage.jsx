import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import Field from '../components/ui/Field.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getErrorMessage } from '../api/client.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'ngo' ? 'ngo' : 'donor');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);

    try {
      await register(data);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-12">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <fieldset className="flex gap-6">
          <legend className="mb-1 font-semibold">I am joining as</legend>
          {[['donor', 'Food donor'], ['ngo', 'NGO']].map(([value, label]) => (
            <label key={value} className="flex items-center gap-2">
              <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} />
              {label}
            </label>
          ))}
        </fieldset>

        {role === 'donor' ? (
          <Field label="Donor type" name="donorType" as="select">
            <option value="restaurant">Restaurant</option>
            <option value="hotel">Hotel</option>
            <option value="bakery">Bakery</option>
            <option value="household">Household</option>
          </Field>
        ) : (
          <>
            <Field label="Organisation name" name="organizationName" minLength={2} />
            <Field label="Registration number" name="registrationNumber" minLength={2} />
          </>
        )}

        <Field label="Your name" name="name" minLength={2} autoComplete="name" />
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
        <Field label="Password (8 characters or more)" name="password" type="password" minLength={8} autoComplete="new-password" />

        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-forest py-3 font-semibold text-white disabled:opacity-60">
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-4">Have an account? <Link to="/login" className="underline">Log in</Link></p>
    </section>
  );
}
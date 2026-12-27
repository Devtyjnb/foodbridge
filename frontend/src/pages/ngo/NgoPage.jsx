import { useEffect, useState } from 'react';
import Field from '../../components/ui/Field.jsx';
import { getNgoProfile, resubmitNgo } from '../../api/verification.js';
import { getErrorMessage } from '../../api/client.js';
import NgoDashboard from './NgoDashboard.jsx';

const messages = {
  pending: 'Your application is waiting for admin review. Refresh later to check.',
  verified: 'You’re verified. Food claiming arrives in the next phase.',
  rejected: 'Your application was rejected. Correct the details and send it again.',
};

export default function NgoPage() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getNgoProfile().then(setProfile).catch((e) => setError(getErrorMessage(e)));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    try {
      setProfile(await resubmitNgo(data));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  if (!profile) return <p>{error || 'Loading…'}</p>;
  const { verificationStatus: status } = profile;
    if (status === 'verified') return <NgoDashboard />;

  return (
    <>
      <h1 className="text-3xl font-bold">{profile.organizationName}</h1>
      <p className="mt-3 font-semibold capitalize">Verification: {status}</p>
      <p className="mt-2">{messages[status]}</p>
      {status === 'rejected' && (
        <form onSubmit={handleSubmit} className="mt-6 max-w-md space-y-4">
          <p className="text-red-700">Reason: {profile.rejectionReason}</p>
          <Field label="Organisation name" name="organizationName" defaultValue={profile.organizationName} />
          <Field label="Registration number" name="registrationNumber" defaultValue={profile.registrationNumber} />
          <button className="rounded-lg bg-forest px-5 py-3 font-semibold text-white">Send again</button>
        </form>
      )}
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </>
  );
}
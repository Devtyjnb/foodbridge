import { useState } from 'react';
import Field from '../../components/ui/Field.jsx';
import { api, getErrorMessage } from '../../api/client.js';
import { useAuth } from '../../hooks/useAuth.js';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await api.patch('/auth/me', data);
      setUser(response.data.user);
      setMessage('Profile saved');
    } catch (e) {
      setMessage(getErrorMessage(e));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <h1 className="text-3xl font-bold">Profile</h1>
      <Field label="Name" name="name" defaultValue={user.name} />
      <Field label="Phone" name="phone" defaultValue={user.phone} />
      <Field label="Default pickup address" name="address" as="textarea" required={false} defaultValue={user.address} />
      {message && <p role="status">{message}</p>}
      <button className="rounded-lg bg-forest px-5 py-3 font-semibold text-white">Save profile</button>
    </form>
  );
}
import { useState } from 'react';
import { api, getErrorMessage } from '../../api/client.js';

export default function ReportButton({ donationId, about }) {
  const [message, setMessage] = useState('');

  async function report() {
    const reason = window.prompt('What is the problem?');
    if (reason === null) return;
    try {
      const response = await api.post('/reports', { donationId, about, reason });
      setMessage(response.data.message);
    } catch (e) {
      setMessage(getErrorMessage(e));
    }
  }

  return (
    <p className="mt-2 text-sm">
      <button type="button" onClick={report} className="text-red-700 underline">
        Report {about === 'ngo' ? 'this NGO' : 'listing'}
      </button>
      <span role="status" className="ml-2">{message}</span>
    </p>
  );
}
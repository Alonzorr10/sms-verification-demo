'use client';

import { useState } from 'react';

export default function SendCodePage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');

  const phoneRegex = /^\+\d{10,15}$/;

  async function handleSendCode() {
    if (!phoneRegex.test(phoneNumber)) {
      setMessage('Invalid phone number format. Use E.164 format like +1234567890');
      return;
    }

    setMessage('Sending...');
    try {
      const res = await fetch('/api/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage('Verification code sent! Check your SMS.');
        localStorage.setItem('phoneNumber', phoneNumber); // ✅ Make sure this is included
        window.location.href = '/verify'; // ✅ This line should run if the request succeeds
      } else {
        setMessage(`Error: ${data.message || 'Failed to send code.'}`);
      }
    } catch (error) {
      setMessage('Error sending request.');
      console.error(error);
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: 'auto', padding: 20 }}>
      <h1>Send Verification Code</h1>
      <input
        type="tel"
        placeholder="+1234567890"
        value={phoneNumber}
        onChange={(e) => setPhoneNumber(e.target.value)}
        style={{ width: '100%', padding: 8, fontSize: 16 }}
      />
      <button onClick={handleSendCode} style={{ marginTop: 10, padding: 10, width: '100%' }}>
        Send Code
      </button>
      <p>{message}</p>
    </div>
  );
}

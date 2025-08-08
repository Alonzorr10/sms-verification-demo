'use client';

import { useState, useEffect } from 'react';

export default function Verify() {
  const [code, setCode] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');
  const [canResend, setCanResend] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    const storedPhone = localStorage.getItem('phoneNumber');

    // Redirect to home if no phone number is found
    if (!storedPhone) {
      window.location.href = '/';
      return;
    } else {
    setPhoneNumber(storedPhone);
    }
    // Countdown timer logic
    const interval = setInterval(() => {
      setSecondsLeft((sec) => {
        if (sec <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);

    // Cleanup interval
    return () => clearInterval(interval);
  }, []);

  const handleVerify = async () => {
    if (!code.trim()) {
      setMessage('Please enter the code.');
      return;
    }

    try {
      const res = await fetch('/api/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber, code }),
      });

      const data = await res.json();

      if (res.ok) {
        window.location.href = '/completed';
        console.log('Response from /api/verify-code:', data);
      } else {
        setMessage(data.error || 'Verification failed. Try again.');
      }
    } catch (error) {
      setMessage('Something went wrong. Please try again later.');
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    try {
      const res = await fetch('/api/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber }),
      });

      if (res.ok) {
        setMessage('Code resent.');
        setCanResend(false);
        setSecondsLeft(60);
      } else {
        const data = await res.json();
        setMessage(data.error || 'Failed to resend code.');
      }
    } catch (error) {
      setMessage('Resend failed. Try again later.');
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto mt-10">
      <h2 className="text-xl font-bold mb-2">Enter the verification code</h2>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter code"
        className="w-full border p-2 mb-2 rounded"
      />
      <button
        onClick={handleVerify}
        className="bg-blue-600 text-white px-4 py-2 rounded w-full"
      >
        Verify
      </button>

      {message && (
        <p className={`mt-2 ${message.includes('failed') ? 'text-red-600' : 'text-green-600'}`}>
          {message}
        </p>
      )}

      <button
        onClick={handleResend}
        disabled={!canResend}
        className={`mt-4 w-full py-2 rounded transition ${
          canResend ? 'bg-gray-700 text-white' : 'bg-gray-300 text-gray-600 cursor-not-allowed'
        }`}
      >
        {canResend ? 'Resend Code' : `Resend in ${secondsLeft}s`}
      </button>
    </div>
  );
}

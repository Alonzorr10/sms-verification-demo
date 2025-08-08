// app/verified/page.tsx
'use client';

import { useRouter } from 'next/navigation';

export default function VerifiedPage() {
  const router = useRouter();

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      textAlign: 'center'
    }}>
      <h1>✅ You're Verified!</h1>
      <p>Your phone number has been successfully verified.</p>
      <button 
        onClick={() => router.push('/page')}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          fontSize: '16px',
          cursor: 'pointer',
          borderRadius: '8px',
          border: 'none',
          backgroundColor: '#0070f3',
          color: 'white'
        }}
      >
        Go to Home
      </button>
    </div>
  );
}

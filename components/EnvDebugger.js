'use client';

import { useEffect } from 'react';

export default function EnvDebugger() {
  useEffect(() => {
    console.log('=== Environment Variables Debug ===');
    
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const nodeEnv = process.env.NODE_ENV;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    
    console.log('Environment Variables Status:', {
      supabaseUrl: supabaseUrl ? '✓ SET' : '✗ MISSING',
      supabaseAnonKey: supabaseAnonKey ? '✓ SET' : '✗ MISSING',
      nodeEnv: nodeEnv || 'NOT SET',
      appUrl: appUrl || 'NOT SET',
    });
    
    if (supabaseUrl) {
      console.log('Supabase URL:', supabaseUrl);
    }
    
    console.log('================================');
  }, []);

  return (
    <div style={{ 
      position: 'fixed', 
      top: '10px', 
      right: '10px', 
      background: '#f0f0f0', 
      padding: '10px', 
      border: '1px solid #ccc',
      borderRadius: '5px',
      fontSize: '12px',
      zIndex: 1000
    }}>
      <strong>Env Debugger</strong><br/>
      Check console for details
    </div>
  );
}

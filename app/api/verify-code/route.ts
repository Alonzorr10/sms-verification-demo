  import { NextResponse } from 'next/server';
  import { supabase } from '@/lib/supabaseClient';

  export async function POST(req: Request) {
    const { phoneNumber, code } = await req.json();
    console.log('Verify-code POST body:', { phoneNumber, code });

    // Query using exact column names from your DB
    const { data: user, error } = await supabase
      .from('users')
      .select('phone, verification_code, verified')
      .eq('phone', phoneNumber)
      .single();

    console.log('User query result:', { user, error });
    console.log("Phone:", phoneNumber);

    if (error || !user) {
      return NextResponse.json({ error: 'Phone number not found' }, { status: 404 });
    }

    if (user.verification_code !== code) {
      return NextResponse.json({ error: 'Incorrect code' }, { status: 401 });
    }

    // Mark verified true
    const { error: updateError } = await supabase
      .from('users')
      .update({ verified: true })
      .eq('phone', phoneNumber);

    if (updateError) {
      console.error('Error updating verification:', updateError);
      return NextResponse.json({ error: 'Error updating verification' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  }

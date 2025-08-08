// app/api/send-code/route.ts
import { NextResponse } from 'next/server';
import twilio from 'twilio';
import { createClient } from '@/lib/supabase/server';

const accountSid = process.env.TWILIO_ACCOUNT_SID!;
const authToken = process.env.TWILIO_AUTH_TOKEN!;
const twilioPhone = process.env.TWILIO_PHONE_NUMBER!;

const client = twilio(accountSid, authToken);

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
}

export async function POST(req: Request) {
  try {
    let { phoneNumber } = await req.json();
    console.log("Verify", { phoneNumber });

    if (!phoneNumber) {
      return NextResponse.json({ message: 'Missing phoneNumber' }, { status: 400 });
    }

    // 🔍 Twilio Lookup API to validate number
    let phoneInfo;
    try {
      phoneInfo = await client.lookups.v1   
        .phoneNumbers(phoneNumber)
        .fetch({ type: ['carrier'] });

        phoneNumber = phoneInfo.phoneNumber;
    } catch (err) {
      return NextResponse.json({ message: 'Invalid phone number' }, { status: 400 });
    }
    
    if (!/^\+\d{10,15}$/.test(phoneNumber)) {
        return NextResponse.json({ message: 'Invalid phone format' }, { status: 400 });
    }

    const type = phoneInfo?.carrier?.type;

    if (typeof type !== 'string'|| type !== 'mobile') {
      return NextResponse.json({ message: 'Only mobile numbers are supported' }, { status: 400 });
    }

  const code = generateCode();
  const supabase = createClient();

// Step 1: Delete existing row with matching phone
const {data: deletedRows, error: deleteError } = await (await supabase)
  .from('users')
  .delete()
  .eq('phone', phoneNumber)
  .select();


  console.log('Deleted rows:', deletedRows); // should show the old row

if (deleteError) {
  console.error('Error deleting existing user:', deleteError);
  return NextResponse.json({ message: 'Database error on delete' }, { status: 500 });
}

// Step 2: Insert the new row
const { error: insertError } = await (await supabase)
  .from('users')
  .insert([{ phone: phoneNumber, verification_code: code, verified: false }]);

  console.log("Inserted Number:", phoneNumber);
if (insertError) {
  console.error('Insert error:', insertError);
  return NextResponse.json({ message: 'Database error on insert' }, { status: 500 });
}

    // Send SMS
    const message = await client.messages.create({
      body: `Your verification code is: ${code}`,
      from: twilioPhone,
      to: phoneNumber,
    });

    return NextResponse.json({ message: 'Code sent', sid: message.sid });
  } catch (error: any) {
    console.error('Error:', error);
    return NextResponse.json({ message: 'Failed to send code', error: error.message }, { status: 500 });
  }
}

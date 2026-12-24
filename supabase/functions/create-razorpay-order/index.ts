// Supabase Edge Function: create-razorpay-order
// Deploy: supabase functions deploy create-razorpay-order
// Required Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const keyId = Deno.env.get('RAZORPAY_KEY_ID');
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');

    if (!keyId || !keySecret) {
      return new Response(
        JSON.stringify({
          error: 'Razorpay server credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Supabase Secrets.',
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { amountInr, receipt, notes } = await req.json();
    if (!amountInr || amountInr <= 0) {
      return new Response(JSON.stringify({ error: 'Invalid order amount' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const basicAuth = btoa(`${keyId}:${keySecret}`);
    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100), // Razorpay expects paise
        currency: 'INR',
        receipt: receipt || `ax_${Date.now()}`,
        notes: notes || {},
      }),
    });

    const data = await rzpResponse.json();
    if (!rzpResponse.ok) {
      return new Response(JSON.stringify({ error: data?.error?.description || 'Razorpay order creation failed' }), {
        status: rzpResponse.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

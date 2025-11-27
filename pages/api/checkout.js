import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2022-11-15' });

const priceMap = {
  basic: process.env.STRIPE_BASIC_PLAN_ID,
  pro: process.env.STRIPE_PRO_PLAN_ID,
  studio: process.env.STRIPE_STUDIO_PLAN_ID,
};

const disposableDomains = new Set(['mailinator.com','tempmail.com','10minutemail.com','yopmail.com','guerrillamail.com']);

function isDisposableEmail(email){ return disposableDomains.has(email.split('@')[1]?.toLowerCase()); }

export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({ error: 'Método não permitido.'});
  try{
    const { plan, email } = req.body || {};
    if(!plan) return res.status(400).json({ error: 'Plano é obrigatório.'});
    if(!email) return res.status(400).json({ error: 'Email é obrigatório.'});
    const normalized = email.toLowerCase().trim();
    if(isDisposableEmail(normalized)) return res.status(403).json({ error: 'Emails descartáveis não são permitidos.'});
    const priceId = priceMap[plan];
    if(!priceId) return res.status(400).json({ error: 'Plano inválido.'});
    const origin = req.headers.origin || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer_email: normalized,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}&email=${encodeURIComponent(normalized)}`,
      cancel_url: `${origin}/cancel`,
    });
    return res.status(200).json({ url: session.url });
  }catch(err){
    console.error('checkout error', err);
    return res.status(500).send('A server error occurred');
  }
}

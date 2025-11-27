import redis from '../../lib/redis.js';

const disposableDomains = new Set([
  "mailinator.com","tempmail.com","10minutemail.com","guerrillamail.com",
  "yopmail.com","sharklasers.com","trashmail.com","dispostable.com","fakeinbox.com",
  "getnada.com","maildrop.cc","spamgourmet.com","mohmal.com","linshiyouxiang.net"
]);

function isDisposableEmail(email){
  return disposableDomains.has(email.split('@')[1]?.toLowerCase());
}

export default async function handler(req,res){
  try{
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'Email é obrigatório.' });

    const normalized = email.toLowerCase();

    if (isDisposableEmail(normalized)) return res.status(403).json({ error: 'Emails descartáveis não são permitidos.' });

    const key = `credits:email:${normalized}`;
    let credits = await redis.get(key);

    if (credits === null || credits === undefined) {
      credits = 10;
      await redis.set(key, String(credits));
      await redis.set(`initial_bonus_given:${normalized}`, 'true');
    } else {
      credits = Number(credits);
    }

    return res.status(200).json({ credits });
  }catch(err){
    console.error('credits error', err);
    return res.status(500).send('A server error occurred');
  }
}

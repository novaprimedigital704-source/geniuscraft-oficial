import redis from '../../lib/redis.js';
import { Buffer } from 'buffer';

const MODEL = process.env.HF_MODEL_EDIT || process.env.HF_MODEL || 'stabilityai/stable-diffusion-xl-base-1.0';

export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({ error: 'Método não permitido.'});
  try{
    const { email, prompt, imageBase64, options } = req.body || {};
    if(!email || !prompt || !imageBase64) return res.status(400).json({ error: 'email, prompt e imageBase64 são obrigatórios.'});
    const userEmail = email.toLowerCase();
    const key = `credits:email:${userEmail}`;
    let credits = Number((await redis.get(key)) || 0);
    if(credits <= 0) return res.status(402).json({ error: 'Sem créditos', needCredits: true });
    const HF_TOKEN = process.env.HUGGINGFACE_TOKEN;
    if(!HF_TOKEN) return res.status(500).json({ error: 'HUGGINGFACE_TOKEN não configurado.'});
    // Send to HF as multipart: router may accept base64 in inputs for some models; we'll send inputs with image data in "image" field
    const payload = {
      inputs: { prompt, image: `data:image/png;base64,${imageBase64}` },
      parameters: { width: options?.width||1024, height: options?.height||1024, guidance_scale: options?.guidance_scale||9 }
    };
    const hfRes = await fetch(`https://router.huggingface.co/hf-inference/models/${MODEL}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${HF_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const contentType = hfRes.headers.get('content-type') || '';
    if(contentType.includes('application/json')) {
      const json = await hfRes.json();
      return res.status(500).json({ error: json.error || json });
    }
    if(!hfRes.ok){
      const txt = await hfRes.text();
      return res.status(500).json({ error: 'Erro da HuggingFace: ' + txt });
    }
    const arrayBuffer = await hfRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    await redis.set(key, String(credits - 1));
    return res.status(200).json({ imageUrl: `data:image/png;base64,${base64}`, credits: credits - 1 });
  }catch(err){
    console.error('edit error', err);
    return res.status(500).send('A server error occurred');
  }
}

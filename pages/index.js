import { useState, useEffect } from 'react'

export default function Home() {
  const [email, setEmail] = useState('')
  const [credits, setCredits] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [styleSel, setStyleSel] = useState('Fotorealista')
  const [loading, setLoading] = useState(false)
  const [imageSrc, setImageSrc] = useState(null)
  const [file, setFile] = useState(null)
  const [negative, setNegative] = useState('')

  useEffect(() => {
    const t = setTimeout(()=> {
      if (email) loadCredits()
    }, 500)
    return ()=> clearTimeout(t)
  }, [email])

  async function loadCredits(){
    try {
      const res = await fetch('/api/credits', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ email })
      })
      const data = await res.json()
      if(res.ok) setCredits(data.credits)
      else { setCredits(null); console.error('credits err', data) }
    } catch(e){
      console.error(e)
      setCredits(null)
    }
  }

  async function handleGenerate(){
    if (!email) return alert('Digite seu email.')
    if (!prompt) return alert('Descreva sua ideia.')
    if (!credits || credits <= 0) {
      alert('Sem créditos. Compre um plano.')
      return
    }
    setLoading(true)
    try {
      const body = { prompt: `${styleSel}, ${prompt}${negative? ', negative: '+negative : ''}`, email }
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || 'Erro ao gerar')
      } else {
        setImageSrc(data.imageUrl)
        setCredits(data.credits)
      }
    } catch(e){
      alert('Erro inesperado: '+e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleEdit(){
    if (!email) return alert('Digite seu email.')
    if (!file) return alert('Selecione uma imagem para editar.')
    if (!prompt) return alert('Descreva as mudanças desejadas.')
    if (!credits || credits <= 0) return alert('Sem créditos.')

    setLoading(true)
    try {
      // read file as base64
      const b64 = await new Promise((resolve,reject)=>{
        const reader = new FileReader()
        reader.onload = ()=> resolve(reader.result.split(',')[1])
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      const res = await fetch('/api/edit', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ email, prompt: `${styleSel}, ${prompt}`, imageBase64: b64 })
      })
      const data = await res.json()
      if (!res.ok) alert(data.error || 'Erro ao editar')
      else { setImageSrc(data.imageUrl); setCredits(data.credits) }
    } catch(e){
      alert('Erro inesperado: '+e.message)
    } finally { setLoading(false) }
  }

  async function startCheckout(plan){
    if (!email) return alert('Digite seu email antes de comprar.')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ plan, email })
      })
      const data = await res.json()
      if (res.ok && data.url) window.location.href = data.url
      else alert(data.error || 'Erro iniciando checkout')
    } catch(e){
      alert('Erro inesperado ao iniciar checkout')
    }
  }

  return (
    <main className="page">
      <div className="card">
        <header>
          <img src="/logo.svg" alt="logo" className="logo" />
          <div>
            <h1>GeniusCraft Studio</h1>
            <p>Crie imagens profissionais usando IA</p>
          </div>
        </header>

        <div className="controls">
          <input placeholder="Digite seu email" value={email} onChange={e=>setEmail(e.target.value)} />
          <div className="credits">{credits===null? 'Créditos: --': `Créditos: ${credits}`}</div>

          <textarea placeholder="Descreva sua ideia..." value={prompt} onChange={e=>setPrompt(e.target.value)} />

          <div className="styles">
            {['Fotorealista','Anime','Pintura a óleo','Arte Digital'].map(s=>(
              <button key={s} className={s===styleSel? 'active':''} onClick={()=>setStyleSel(s)}>{s}</button>
            ))}
          </div>

          <div style={{marginTop:8}}>
            <label>Upload imagem (opcional, para edição):</label>
            <input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])} />
          </div>

          <input placeholder="Negative prompt (opcional)" value={negative} onChange={e=>setNegative(e.target.value)} />

          <div style={{display:'flex',gap:8,marginTop:12}}>
            <button className="generate" onClick={handleGenerate} disabled={loading}>{loading? 'Processando...':'Gerar Imagem'}</button>
            <button className="edit" onClick={handleEdit} disabled={loading||!file}>{loading? 'Processando...':'Editar Imagem'}</button>
          </div>

          {imageSrc && <div className="preview"><img src={imageSrc} alt="gerada" /></div>}
        </div>
      </div>

      <aside className="plans">
        <h2>Planos</h2>
        <div className="plan"><h3>Basic</h3><p>100 créditos</p><button onClick={()=>startCheckout('basic')}>Comprar Basic</button></div>
        <div className="plan"><h3>Pro</h3><p>500 créditos</p><button onClick={()=>startCheckout('pro')}>Comprar Pro</button></div>
        <div className="plan"><h3>Studio</h3><p>1500 créditos</p><button onClick={()=>startCheckout('studio')}>Comprar Studio</button></div>
      </aside>

      <style jsx>{`
        .page{min-height:100vh;display:flex;gap:20px;padding:40px;background:linear-gradient(180deg,#070707,#0f0f1a)}
        .card{flex:1;max-width:900px;background:#111;padding:24px;border-radius:14px;border:1px solid #222;color:#eaeef8;box-shadow:0 10px 30px rgba(0,0,0,0.6)}
        header{display:flex;align-items:center;gap:16px}
        .logo{width:56px}
        .controls input, .controls textarea{width:100%;padding:12px;border-radius:8px;border:1px solid #333;background:#0f1217;color:#fff;margin-top:12px}
        .styles{display:flex;gap:8px;margin:12px 0}
        .styles button{background:#222;padding:8px 12px;border-radius:8px;border:1px solid #333;color:#ddd}
        .styles button.active{background:linear-gradient(90deg,#6b46c1,#4f46e5);color:#fff}
        .generate{padding:12px;border-radius:8px;background:linear-gradient(90deg,#4f46e5,#7c3aed);border:none;color:#fff;font-weight:700}
        .edit{padding:12px;border-radius:8px;background:#10b981;border:none;color:#fff;font-weight:700}
        .plans{width:320px}
        .plan{background:#0f1114;padding:12px;border-radius:10px;margin-bottom:12px;border:1px solid #222;color:#ddd}
        .preview img{width:100%;border-radius:8px;margin-top:12px}
        @media (max-width:900px){.page{flex-direction:column;padding:20px}.plans{width:100%}}
      `}</style>
    </main>
  )
}

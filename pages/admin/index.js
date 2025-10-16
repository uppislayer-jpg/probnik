import { useEffect, useState } from 'react'
import Header from '@/components/Header'
import { auth, db, storage, serverTimestamp } from '@/lib/firebase'
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth'
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'

const ALLOWED = (process.env.NEXT_PUBLIC_ALLOWED_ADMINS || '').split(',').map(s=>s.trim()).filter(Boolean)

export default function Admin(){
  const [user, setUser] = useState(null)
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ title:'LED Стрічка 15м', price:2299, oldPrice:2499, badge:'Топ продаж', description:'RGB+W, додаток + пульт', images:[] })
  const [loginForm, setLoginForm] = useState({email:'admin@lumisync.com', password:'12345678'})
  const [err, setErr] = useState('')

  useEffect(()=>{
    const unsubAuth = onAuthStateChanged(auth, (u)=> setUser(u))
    const unsub = onSnapshot(collection(db,'products'), (snap)=>{
      const arr=[]; snap.forEach(d=>arr.push({id:d.id, ...d.data()})); setItems(arr)
    })
    return ()=>{unsub(); unsubAuth()}
  }, [])

  const login = async (e)=>{
    e.preventDefault()
    setErr('')
    try{ await signInWithEmailAndPassword(auth, loginForm.email.trim(), loginForm.password) }
    catch(e){ setErr(e.message) }
  }
  const logout = async ()=>{ await signOut(auth) }

  const canAccess = !!user && (ALLOWED.length===0 || ALLOWED.includes(user.email))

  const uploadImage = async (file)=>{
    const r = ref(storage, 'products/'+ Date.now() + '-' + file.name)
    await uploadBytes(r, file)
    return await getDownloadURL(r)
  }

  const addProduct = async (e)=>{
    e.preventDefault()
    await addDoc(collection(db,'products'), { ...form, price:Number(form.price), oldPrice:form.oldPrice?Number(form.oldPrice):null, createdAt: serverTimestamp(), active:true })
    setForm({ title:'', price:'', oldPrice:'', badge:'', description:'', images:[] })
  }

  const saveField = async (id, field, value)=>{ await updateDoc(doc(db,'products',id), { [field]: value }) }
  const removeProduct = async (id)=>{ if(confirm('Видалити товар?')) await deleteDoc(doc(db,'products',id)) }

  return (<>
    <Header/>
    <main className="container">
      {!user ? (
        <div className="card pad" style={{maxWidth:420, margin:'24px auto'}}>
          <h2>Вхід в адмін-панель</h2>
          <form onSubmit={login}>
            <label>Email<input value={loginForm.email} onChange={e=>setLoginForm({...loginForm, email:e.target.value})} placeholder="admin@lumisync.com"/></label>
            <label>Пароль<input type="password" value={loginForm.password} onChange={e=>setLoginForm({...loginForm, password:e.target.value})} placeholder="12345678"/></label>
            {err && <p className="muted" style={{color:'#b00020'}}>{err}</p>}
            <button className="btn primary" type="submit">Увійти</button>
          </form>
          <p className="muted" style={{marginTop:8}}>Створи цього користувача у Firebase → Authentication → Users → Add user.</p>
        </div>
      ) : !canAccess ? (
        <div className="card pad" style={{maxWidth:520, margin:'24px auto'}}>
          <h3>Доступ обмежено</h3>
          <p className="muted">Ця пошта не в списку адміністраторів. Додай email у <code>NEXT_PUBLIC_ALLOWED_ADMINS</code> у Vercel.</p>
          <button className="btn ghost" onClick={logout}>Вийти</button>
        </div>
      ) : (
        <>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',margin:'12px 0'}}>
            <h2>Керування товарами</h2>
            <button className="btn ghost" onClick={logout}>Вийти ({user.email})</button>
          </div>

          <form onSubmit={addProduct} className="card pad" style={{marginBottom:16}}>
            <h3>Додати товар</h3>
            <input placeholder="Назва" value={form.title} onChange={e=>setForm({...form, title:e.target.value})}/>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              <input type="number" placeholder="Ціна" value={form.price} onChange={e=>setForm({...form, price:e.target.value})}/>
              <input type="number" placeholder="Стара ціна (необов'язково)" value={form.oldPrice||''} onChange={e=>setForm({...form, oldPrice:e.target.value})}/>
            </div>
            <input placeholder="Бейдж (Акція/Топ продаж)" value={form.badge||''} onChange={e=>setForm({...form, badge:e.target.value})}/>
            <textarea placeholder="Опис" value={form.description||''} onChange={e=>setForm({...form, description:e.target.value})}/>
            <div style={{margin:'8px 0'}}>
              <label>Фото: <input type="file" onChange={async (e)=>{
                const file = e.target.files?.[0]; if(!file) return;
                const url = await uploadImage(file);
                setForm({...form, images:[...(form.images||[]), url]});
              }}/></label>
              <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
                {(form.images||[]).map((src,i)=>(<img key={i} src={src} style={{width:80,height:60,objectFit:'cover',borderRadius:8}}/>))}
              </div>
            </div>
            <button className="btn primary" type="submit">Додати</button>
          </form>

          <table className="table">
            <thead><tr><th>Фото</th><th>Назва</th><th>Ціна</th><th>Стара</th><th>Статус</th><th>Дії</th></tr></thead>
            <tbody>
              {items.map(p=>(
                <tr key={p.id}>
                  <td>{p.images?.[0] ? <img src={p.images[0]} style={{width:70,height:50,objectFit:'cover',borderRadius:8}}/> : '-'}</td>
                  <td><input defaultValue={p.title} onBlur={(e)=>saveField(p.id,'title',e.target.value)} /></td>
                  <td><input type="number" defaultValue={p.price} onBlur={(e)=>saveField(p.id,'price',Number(e.target.value))} /></td>
                  <td><input type="number" defaultValue={p.oldPrice||''} onBlur={(e)=>saveField(p.id,'oldPrice', e.target.value?Number(e.target.value):null)} /></td>
                  <td>
                    <select defaultValue={p.active?'true':'false'} onChange={(e)=>saveField(p.id,'active', e.target.value==='true')}>
                      <option value="true">в наявності</option>
                      <option value="false">нема</option>
                    </select>
                  </td>
                  <td style={{display:'flex',gap:8}}>
                    <a className="btn ghost" href={`/product/${p.id}`}>Відкрити</a>
                    <button className="btn ghost" onClick={()=>removeProduct(p.id)}>Видалити</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  </>)
}

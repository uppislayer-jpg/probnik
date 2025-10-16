import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Header from '@/components/Header'
import { db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'

export default function Product(){
  const { id } = useRouter().query
  const [p, setP] = useState(null)
  useEffect(()=>{ if(!id) return; getDoc(doc(db,'products',id)).then(s=>{ if(s.exists()) setP({id:s.id, ...s.data()}) }) },[id])
  return (<>
    <Header/>
    <main className="container">
      {!p ? <p className="muted">Завантаження…</p> : (
        <div className="card" style={{overflow:'hidden'}}>
          <img src={p.images?.[0] || '/hero2.jpg'} style={{width:'100%',height:300,objectFit:'cover'}} alt={p.title}/>
          <div className="pad">
            <div className="badge">{p.badge || 'Акція'}</div>
            <h1 style={{margin:'8px 0'}}>{p.title}</h1>
            <div className="price">{p.oldPrice ? <span className="old">₴{p.oldPrice}</span> : null} <span className="new">₴{p.price}</span></div>
            <p className="muted">{p.description}</p>
          </div>
        </div>
      )}
    </main>
  </>)
}

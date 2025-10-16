import { useEffect, useState } from 'react'
import Link from 'next/link'
import Header from '@/components/Header'
import { db } from '@/lib/firebase'
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore'

export default function Home(){
  const [items, setItems] = useState([])
  useEffect(()=>{
    const q = query(collection(db,'products'), orderBy('createdAt','desc'))
    const unsub = onSnapshot(q, snap=>{
      const arr=[]; snap.forEach(d=>arr.push({id:d.id, ...d.data()})); setItems(arr.filter(x=>x.active!==false))
    }); return ()=>unsub()
  },[])
  return (<>
    <Header/>
    <main className="container">
      <section className="hero">
        <div>
          <h1>Яскраві товари для яскравого життя ✨</h1>
          <p className="muted">Сьогодні — знижки та безкоштовна доставка. Додавай товари в адмінці — і вони з’являться тут миттєво.</p>
          <div style={{display:'flex',gap:10,marginTop:10}}>
            <a href="#order" className="btn primary">Замовити зараз</a>
            <Link className="btn ghost" href="/admin">Керувати товарами</Link>
          </div>
        </div>
        <div className="slider" data-autoplay="3500">
          <div className="slide active"><img src="/hero1.jpg" alt="LumiSync hero"/></div>
          <div className="slide"><img src="/hero2.jpg" alt="LumiSync hero"/></div>
          <div className="slide"><img src="/hero3.jpg" alt="LumiSync hero"/></div>
        </div>
      </section>

      <h2>Каталог</h2>
      <div className="grid">
        {items.map(p=>(
          <article className="card" key={p.id}>
            <img src={p.images?.[0] || '/hero1.jpg'} style={{width:'100%',height:180,objectFit:'cover'}} alt={p.title}/>
            <div className="pad">
              <div className="badge">{p.badge || 'Новинка'}</div>
              <h3 style={{margin:'8px 0'}}>{p.title || 'Товар'}</h3>
              <div className="price">{p.oldPrice ? <span className="old">₴{p.oldPrice}</span> : null} <span className="new">₴{p.price || 0}</span></div>
              <div style={{display:'flex',gap:8,marginTop:8}}>
                <Link className="btn primary" href={`/product/${p.id}`}>Детальніше</Link>
                <a className="btn ghost" href="#order">Купити</a>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section id="order" style={{marginTop:24}}>
        <div className="card pad">
          <h3>Оформлення замовлення</h3>
          <p className="muted">Ми зв'яжемось з вами протягом <b>5 хвилин</b>.</p>
          <form action="https://formspree.io/f/mwprwzgq" method="POST">
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              <label>Ім'я<input name="name" required placeholder="Ім'я"/></label>
              <label>Телефон<input name="phone" required placeholder="+380XXXXXXXXX"/></label>
            </div>
            <label>Email (необов'язково)<input name="email" type="email" placeholder="name@example.com"/></label>
            <label>Коментар<textarea name="message" rows="3" placeholder="Модель, довжина, питання…"></textarea></label>
            <button className="btn primary">Підтвердити</button>
          </form>
        </div>
      </section>
    </main>
    <footer>© {new Date().getFullYear()} LumiSync</footer>
    <script dangerouslySetInnerHTML={{__html:`const s=document.querySelector('.slider');if(s){const slides=[...s.querySelectorAll('.slide')];let i=0;setInterval(()=>{slides[i].classList.remove('active');i=(i+1)%slides.length;slides[i].classList.add('active')},3500)}`}}/>
  </>)
}

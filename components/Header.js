import Link from 'next/link'
export default function Header(){
  return (
    <header>
      <div className="container bar">
        <div className="logo">LumiSync</div>
        <nav style={{display:'flex',gap:10}}>
          <Link className="btn ghost" href="/">Каталог</Link>
          <Link className="btn ghost" href="/admin">Адмін</Link>
        </nav>
      </div>
    </header>
  )
}

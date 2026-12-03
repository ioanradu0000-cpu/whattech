import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ThemeToggle } from './ThemeToggle'
import { SponsoredDeal } from './SponsoredDeal'

export function Layout() {
  const [open,setOpen]=useState(false)
  const location=useLocation()

  useEffect(()=>{
    window.scrollTo({top:0,behavior:'auto'})
  },[location.pathname])
  function closeMenu(){setOpen(false)}

  return <div className="appShell" data-tool={location.pathname.split('/').pop()}>
    <header className="siteHeader simpleHeader">
      <div className="headerInner">
        <Link className="brand" to="/" aria-label="WhatTech home" onClick={closeMenu}><img src="/whattech-logo-v2.png" alt="WhatTech" width="1551" height="1014"/></Link>
        <nav className={open?'siteNav open':'siteNav'} aria-label="Main navigation">
          <NavLink to="/tools" onClick={closeMenu}>Tools</NavLink>
          <NavLink to="/devices" onClick={closeMenu}>Devices</NavLink>
          <NavLink to="/deals" onClick={closeMenu}>Deals</NavLink>
          <NavLink to="/tools/compare" onClick={closeMenu}>Compare</NavLink>
          <NavLink to="/forum" onClick={closeMenu}>Forum</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
        </nav>
        <ThemeToggle/>
        <button type="button" className="navToggle" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} onClick={()=>setOpen(value=>!value)}>{open?<X/>:<Menu/>}</button>
      </div>
    </header>
    <p className="seasonalEdition">Christmas edition</p>
    <div className="routeStage" key={location.pathname}><Outlet/>{location.pathname.startsWith('/tools/') ? <SponsoredDeal placement={location.pathname} compact/> : null}</div>
    <footer className="siteFooter">
      <div className="footerInner">
        <Link className="brand footerBrand" to="/" aria-label="WhatTech home"><img src="/whattech-logo-v2.png" alt="WhatTech" width="1551" height="1014"/></Link>
        <p>A practical toolbox for decisions about your devices.</p>
        <div><b>Tools</b><Link to="/tools">All tools</Link><Link to="/tools/will-it-work">Compatibility</Link><Link to="/tools/fix-my-device">Troubleshooting</Link></div>
        <div><b>Explore</b><Link to="/devices">Device database</Link><Link to="/forum">Community forum</Link><Link to="/tools/compare">Compare</Link><Link to="/about">How it works</Link></div>
      </div>
      <div className="footerBottom"><span>© {new Date().getFullYear()} WhatTech</span><Link to="/privacy">Privacy policy</Link><span>As an Amazon Associate I earn from qualifying purchases.</span><span>Verified data. Clear uncertainty. Useful decisions.</span></div>
    </footer>
  </div>
}

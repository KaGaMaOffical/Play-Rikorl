import ClassicSidebar from "../navSidebar";
import Classic from "./classic";
import ModernSidebar from "../navSidebar/modern";
import {useLayoutYear} from "../../lib/layoutYear";
import React, {useEffect, useRef, useState} from "react";
import AuthenticationStore from "../../stores/authentication";
import NavigationStore from "../../stores/navigation";

import LoggedInArea from "./components/loggedinArea";
import s from "./header.module.css";

const destinations = [
  ["Games", "/games"], ["People", "/search/users"], ["Marketplace", "/catalog"],
  ["Communities", "/search/groups"], ["Creator Store", "/develop"]
];

function Search() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(false);
  const term = query.trim();
  return <form className={s.search} action="/games" onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setActive(false);
  }}>
    <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="8" cy="8" r="6.4"/><path d="M13 13l6 6"/></svg>
    <input name="keyword" aria-label="Search" placeholder="Search" autoComplete="off" value={query}
      onFocus={() => setActive(true)} onChange={e => {setQuery(e.target.value);setActive(true)}}
      onKeyDown={e => {if(e.key === "Escape") setActive(false)}}/>
    {active && term && <div className={s.results}>{destinations.map(([name,path]) =>
      <a key={name} href={path + "?keyword=" + encodeURIComponent(term) + (name === "Creator Store" ? "#library" : "")}>{term} in <b>{name}</b></a>)}</div>}
  </form>;
}

export default function Navbar() {
  const auth = AuthenticationStore.useContainer();
  const nav = NavigationStore.useContainer();
  const ref = useRef(null);
  const [year] = useLayoutYear();

  useEffect(() => {
    const close = e => {if(e.key === "Escape") nav.setIsSidebarOpen(false)};
    document.addEventListener("keydown",close);
    return () => document.removeEventListener("keydown",close);
  },[nav.setIsSidebarOpen]);
  const retro = Number(year) < 2021;
  const panel = typeof window === "undefined" ? null : localStorage.getItem("rikorl.side." + auth.userId);
  const Sidebar = (panel || (retro ? "Classic" : "New")) === "Classic" ? ClassicSidebar : ModernSidebar;
  useEffect(() => {
    const body = document.body;
    body.dataset.rikorlYear = year;
    body.classList.toggle("rikorl-modern", !retro);
    const mode = localStorage.getItem("rbx_theme_v1");
    const accent = localStorage.getItem("rbx_theme_color_v1");
    if(accent) body.style.setProperty("--rk-accent","var(--primary-color)");
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const sync = () => body.classList.toggle("rk-light", mode === "light" || (mode === "system" && media.matches));
    sync();
    const change = () => { if(mode === "system") window.location.reload(); };
    media.addEventListener("change",change);
    return () => {media.removeEventListener("change",change); body.style.removeProperty("--rk-accent"); body.classList.remove("rikorl-modern","rk-light"); delete body.dataset.rikorlYear;};
  }, [year,retro]);
  if(retro) return <Classic Sidebar={Sidebar}/>;
  return <div className={s.space + " navbar-wrapper-main"}>
    <nav className={s.header} id="stylable-nav-bar" ref={ref} aria-label="Main">
      {auth.isAuthenticated && <button className={s.menu} aria-label="Navigation" aria-expanded={nav.isSidebarOpen}
        onClick={()=>nav.setIsSidebarOpen(!nav.isSidebarOpen)}><svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="2"><path d="M1 4h16M1 9h16M1 14h16"/></svg></button>}
      <a className={s.mark} href="/home" aria-label="Rikorl home">R</a>
      <div className={s.links}>
        <a href="/games">Charts</a><a href="/catalog">Marketplace</a>
        <a href="/develop">Create</a><a href="/My/Money.aspx">Robux</a>
      </div>
      <Search/>
      <a href="/download" className={s.download}><svg width="15" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M8 1v10M4 7l4 4 4-4M2 12v2h12v-2"/></svg>Download</a>
      {auth.isAuthenticated ? <LoggedInArea/> : !auth.isPending && <a href="/welcome?mode=login">Log in</a>}
    </nav>
    {auth.isAuthenticated && <Sidebar mainNavBarRef={ref}/>}
  </div>;
}

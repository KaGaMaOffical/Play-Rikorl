import {useRef} from 'react'
import s from './charts.module.css'
function Row({title,token,games,icons}){
 const ref=useRef()
 function slide(dir){ref.current.scrollBy({left:dir*ref.current.clientWidth*.85,behavior:'smooth'})}
 return <section><header><h2>{title}</h2>{token&&<a href={'/games?sortFilter='+encodeURIComponent(token)+'&title='+encodeURIComponent(title)}>See All →</a>}</header>
 <small>Results for all devices and locations</small>
 {!games?.length?<p>{games?'No experiences yet.':'Loading…'}</p>:<div className={s.row}>
 {token&&<button aria-label={'Previous '+title} onClick={()=>slide(-1)}>‹</button>}
 <div className={token?s.track:s.all} ref={ref}>{games.map(g=>{
 const votes=g.totalUpVotes+g.totalDownVotes
 return <a key={g.universeId} href={'/games/'+g.placeId+'/'+encodeURIComponent(g.name)}>
 <div>{icons[g.universeId]?<img loading="lazy" src={icons[g.universeId]} alt=""/>:g.name.slice(0,1)}</div>
 <b>{g.name}</b><span><svg viewBox="0 0 24 24"><path d="M2 10h4v11H2zm7 11V10l5-8q4 0 2 7h6l-2 12z"/></svg>{votes?Math.round(g.totalUpVotes*100/votes)+'%':'—'} <svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="5"/><path d="M3 22q0-18 18 0Z"/></svg>{(g.playerCount||0).toLocaleString()}</span></a>
 })}</div>
 {token&&<button aria-label={'Next '+title} onClick={()=>slide(1)}>›</button>}</div>}</section>
}
export default function Charts({store,query}){
 const list=store.infiniteGamesGrid
 const sorts=[...new Map(store.sorts?.map(v=>[v.token,v])).values()]
 return <div className={s.charts}><h1>Charts</h1>
 {list?<><a href="/games">← All charts</a><Row title={query.keyword||query.title||'Experiences'} games={list.games} icons={store.icons}/></>:
 sorts.length?sorts.map(v=><Row key={v.token} token={v.token} title={v.token==='popular'?'Most Popular':v.displayName} games={store.games?.[v.token]} icons={store.icons}/>):<p>{store.sorts?'No charts available.':'Loading charts…'}</p>}</div>
}

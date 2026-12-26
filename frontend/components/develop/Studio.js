import {useState} from 'react'
import authentication from '../../stores/authentication'
import {developerPages} from './constants'
import s from './studio.module.css'

export default function Studio({id,groups}){
 const {username}=authentication.useContainer()
 const [group,pick]=useState('')
 const [hidden,collapse]=useState(false)
 const [q,search]=useState('')
 const [grid,toggle]=useState(false)
 const avatar=[2,11,12]
 const dev=[10,102,3,24,4,40,62,21,34,101]
 const page=developerPages.find(p=>p.id===id&&!p.disabled)||developerPages[0]
 const tab=avatar.includes(page.id)?1:dev.includes(page.id)?2:0
 const tabs=['Experiences','Avatar items','Development items']
 const types=tab===1?avatar:dev
 return <div className={s.studio}>
 <aside><strong>◩　CREATOR</strong>
 <select aria-label="Creator" value={group} onChange={e=>pick(e.target.value)}><option value="">{username}</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select>
 <a href="/My/CreateGroup.aspx">＋ Create a Group</a>
 <a className={s.selected} href="/develop">▰　Creations</a>
 <a href="/develop?classic=1">More tools</a><a href="/home">Rikorl.com</a></aside>
 {!hidden&&<nav><b>Creations</b>{tabs.map((name,n)=><a key={name} className={tab===n?s.selected:''} href={'/develop?View='+[0,2,10][n]}>{name}</a>)}</nav>}
 <section><header><button aria-label="Toggle navigation" onClick={()=>collapse(!hidden)}>☰</button><h1>{tabs[tab]}</h1><button onClick={()=>document.getElementById('game-rules')?.showModal()}>Game Rules</button><span>{username}</span></header>
 {tab===1&&<><b className={s.pill}>Classics</b><p>Classic Type</p></>}
 <div className={s.tools}>
 {tab!==1&&<input type="search" placeholder="Search" aria-label="Search creations" value={q} onChange={e=>search(e.target.value)}/>}
 {!!tab&&<select aria-label="Item type" value={page.id} onChange={e=>location.assign('/develop?View='+e.target.value)}>{types.map(n=><option key={n} value={n}>{n===10?'Models & Packages':(tab===1?'Classic ':'')+developerPages.find(p=>p.id===n).name}</option>)}</select>}
 {tab===2&&<button onClick={()=>toggle(!grid)}>{grid?'☷ List':'▦ Grid'}</button>}</div>
 <div key={page.id+'-'+group}>{page.element({groupId:Number(group)||null,modern:true,query:q,grid,avatar:tab===1})}</div>
 </section></div>
}

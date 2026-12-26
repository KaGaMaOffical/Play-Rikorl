import {useEffect,useState,useRef} from 'react'
import {useRouter} from 'next/router'
import auth from '../../stores/authentication'
import {searchCatalog2,getAssetDetailsClean} from '../../services/catalog'
import {multiGetAssetThumbnails} from '../../services/thumbnails'
import s from './market.module.css'

const categories={All:1,Body:4,Clothing:3,Accessories:11,Animations:12,Gear:5,Emotes:13,Collectibles:2}
const sorts={'Recently Published':0,Relevance:103,'Most Favorited':101,Bestselling:102,'Price (High to Low)':5,'Price (Low to High)':4}
const groups={Category:Object.keys(categories),Creator:['All creators','Rikorl','Creator Name'],Price:['Any Price','Range'],'Sort By':Object.keys(sorts),'Sales Type':['All','Limited','Timed Options'],'Unavailable Items':['Hide','Show']}
const initial=Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v[0]]))
const url=item=>'/catalog/'+item.id+'/'+encodeURIComponent(item.name)

function Popup({title,close,children,width=220}){
 const ref=useRef()
 useEffect(()=>{
  const node=ref.current
  function fit(){
   node.style.left='0px'
   const rect=node.getBoundingClientRect()
   node.style.left=Math.min(0,innerWidth-rect.right-14)+'px'
  }
  fit()
  const outside=e=>{if(!node.parentElement.contains(e.target))close()}
  const key=e=>{if(e.key==='Escape')close()}
  document.addEventListener('pointerdown',outside)
  document.addEventListener('keydown',key)
  window.addEventListener('resize',fit)
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);window.removeEventListener('resize',fit)}
 },[])
 return <section ref={ref} className={s.popup} style={{width}} aria-label={title}><header>{title}<button aria-label="Close" onClick={close}>×</button></header>{children}</section>
}

function Filter({title,filters,apply,close}){
 const [draft,set]=useState(filters)
 const update=patch=>set({...draft,...patch})
 const field=(key,label,value)=><input aria-label={label} placeholder={label} type={key==='name'?'text':'number'} min="0" max={key==='name'?undefined:2147483647} value={draft[key]??''} onFocus={()=>update({[title]:value})} onChange={e=>update({[title]:value,[key]:e.target.value})}/>
 const invalid=(draft.Creator==='Creator Name'&&!draft.name?.trim())||(draft.Price==='Range'&&((!draft.min&&!draft.max)||(+draft.min||0)>+(draft.max||2147483647)))
 return <Popup title={title} close={close} width={{Creator:270,Price:450,Category:190}[title]}>
 <form onSubmit={e=>{e.preventDefault();if(!invalid)apply(draft)}}>
 {groups[title].map(value=><div key={value} className={s.option}>
 {value==='Range'?<>{field('min','Min',value)}{field('max','Max',value)}</>:value==='Creator Name'?field('name',value,value):<label htmlFor={'choice-'+value}>{value}</label>}
 <input type="radio" id={'choice-'+value} aria-label={value} name="choice" checked={draft[title]===value} onChange={()=>update({[title]:value})}/></div>)}
 <button className={s.apply} disabled={invalid||JSON.stringify(filters)===JSON.stringify(draft)}>Apply</button></form></Popup>
}

async function load(f,query,cursor){
 const page=await searchCatalog2({category:categories[f.Category],query,cursor,limit:30,sort:sorts[f['Sort By']],marketplaceSale:f['Sales Type'],
 creatorName:f.Creator==='Creator Name'?f.name.trim():null,creatorId:f.Creator==='Rikorl'?1:null,creatorType:f.Creator==='Rikorl'?1:null,
 priceOption:f.Price==='Range'?1:null,priceRange:f.Price==='Range'?[+f.min||0,+(f.max||2147483647)]:null,includeNotForSale:f['Unavailable Items']==='Show'})
 if(!page.data?.length)return {...page,data:[]}
 const items=await getAssetDetailsClean(page.data)
 const thumbs=await multiGetAssetThumbnails({assetIds:items.map(i=>i.id)}).catch(()=>[])
 return {...page,data:page.data.map(x=>items.find(i=>i.id===x.id)).filter(Boolean).map(i=>({...i,image:thumbs.find(t=>t.targetId===i.id)?.imageUrl}))}
}

export default function Marketplace(){
 const {userId}=auth.useContainer()
 const {query}=useRouter()
 const [input,setInput]=useState('')
 const [term,search]=useState('')
 const [filters,set]=useState(initial)
 const [open,show]=useState('')
 const [cursor,go]=useState(null)
 const [page,result]=useState(null)
 const [cart,save]=useState([])
 const key='rikorl.cart.'+(userId||'guest')
 useEffect(()=>{try{save(JSON.parse(localStorage.getItem(key)||'[]').filter(i=>Number.isInteger(i.id)))}catch{save([])}},[key])
 useEffect(()=>{const q=String(query.keyword||'');setInput(q);search(q);go(null)},[query.keyword])
 useEffect(()=>{
  let active=true
  result(null)
  const timer=setTimeout(()=>load(filters,term,cursor).then(p=>active&&result(p)).catch(()=>active&&result({error:true})),100)
  return ()=>{active=false;clearTimeout(timer)}
 },[filters,term,cursor,userId])
 function toggle({id,name}){
  const next=cart.some(i=>i.id===id)?cart.filter(i=>i.id!==id):[...cart,{id,name}]
  save(next)
  try{localStorage.setItem(key,JSON.stringify(next))}catch{}
 }
 const close=()=>show('')
 const apply=f=>{set(f);go(null);close()}
 const labels={Creator:filters.Creator==='Creator Name'?filters.name:filters.Creator,Price:filters.Price==='Range'?(filters.min||0)+' – '+(filters.max||'∞'):filters.Price,'Sort By':'Sort by '+filters['Sort By'],'Sales Type':filters['Sales Type']==='All'?'Sales Type':filters['Sales Type'],'Unavailable Items':'Unavailable Items'}
 return <div className={s.market}>
 <div className={s.top}><h1>Marketplace</h1>
 <form onSubmit={e=>{e.preventDefault();search(input.trim());go(null)}}><svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg><input type="search" placeholder="Search" aria-label="Search Marketplace" value={input} onChange={e=>{setInput(e.target.value);if(!e.target.value){search('');go(null)}}}/></form>
 <select aria-label="Category" value={filters.Category} onChange={e=>apply({...filters,Category:e.target.value})}>{Object.keys(categories).map(c=><option key={c}>{c}</option>)}</select>
 <div><a className={s.buy} href="/rikbux" style={{padding:"9px",fontWeight:700,color:"white"}}>Get Rikbux</a></div>
 <div><button className={s.cart} aria-label="Cart" onClick={()=>show(open==='Cart'?'':'Cart')}><svg width="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M1 3h3l3 13h13M6 7h16l-2 6H7"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg><b>{cart.length}</b></button>
 {open==='Cart'&&<Popup title="Cart" width={320} close={close}>{cart.length?cart.map(i=><div key={i.id} className={s.option}><a href={url(i)}>{i.name}</a><button onClick={()=>toggle(i)}>Remove</button></div>):'Your cart is empty.'}</Popup>}</div></div>
 <div className={s.filters}>{Object.keys(groups).map(k=><div key={k}><button aria-expanded={open===k} data-active={k==='Sort By'||filters[k]!==initial[k]} onClick={()=>show(open===k?'':k)}>{labels[k]||filters[k]}</button>{open===k&&<Filter title={k} filters={filters} apply={apply} close={close}/>}</div>)}</div>
 {!page?.data?.length?<div className={s.empty} role="status">{!page?'Loading items…':page.error?'Could not load items.':'No items found.'}{page&&<button onClick={()=>{apply({...initial});search('');setInput('')}}>Reset search</button>}</div>:
 <div className={s.grid}>{page.data.map(i=>{
 const price=i.lowestPrice??i.price
 const limited=i.itemRestrictions?.find(r=>r==='Limited'||r==='LimitedUnique')
 return <article key={i.id}><div className={s.tile}><a href={url(i)} aria-label={i.name}>{i.image?<img alt="" src={i.image}/>:<span>Preview unavailable</span>}{limited&&<strong>LIMITED{limited==='LimitedUnique'&&<em> U </em>}</strong>}</a>
 { (i.isForSale||i.lowestPrice>0)&&<button onClick={()=>toggle(i)}>{cart.some(x=>x.id===i.id)?'Remove':'Add'}</button>}</div>
 <a href={url(i)}>{i.name}</a><div>{!i.isForSale&&!i.lowestPrice?'Off Sale':price===0?'Free':price!=null?<><span className="icon-robux-gray-16x16"/>{price.toLocaleString('en-US')}</>:i.priceStatus}</div></article>})}</div>}
 {(cursor||page?.nextPageCursor)&&<div className={s.pages}><button disabled={!cursor||!page} onClick={()=>go(page.previousPageCursor==='0'?null:page.previousPageCursor)}>Previous</button><button disabled={!page?.nextPageCursor} onClick={()=>go(page.nextPageCursor)}>Next</button></div>}
 </div>
}

import {useEffect,useState} from 'react'
import auth from '../stores/authentication'
import request,{getFullUrl} from '../lib/request'
import s from '../styles/rikbux.module.css'

const links=[
 ['Events & giveaways','Join the Rikorl community.','Open Discord','https://discord.gg/uZtXcYyzQv'],
 ['Trading','Trade items with other members.','Trade','/trades'],
 ['Selling','Create and sell avatar items.','Create','/develop?View=2'],
 ['Codes','Redeem a Rikorl promo code.','Redeem','/internal/promocodes'],
 ['Transactions','Review your balance history.','View','/My/Money.aspx']
]

export default function Rikbux(){
 const {userId,robux,setRobux}=auth.useContainer()
 const [info,setInfo]=useState(null)
 const [busy,lock]=useState(false)
 const [error,fail]=useState(false)
 const [now,tick]=useState(0)
 const [refresh,reload]=useState(0)
 const [won,credit]=useState(0)
 const url=getFullUrl('economy','/v1/daily-reward')
 function update(data){
   if(!data?.amounts?.length)throw Error('Invalid reward')
   const time=Date.now()
   tick(time)
   setInfo({...data,until:time+data.remaining*1000})
   setRobux(data.balance)
 }
 useEffect(()=>{
   if(!userId)return
   let active=true
   fail(false)
   request('GET',url).then(r=>{if(active)update(r.data)}).catch(()=>{if(active)fail(true)})
   return ()=>{active=false}
 },[userId,refresh])
 useEffect(()=>{
   if(!info)return
   const wait=info.remaining?info.remaining:3600
   const interval=setInterval(()=>tick(Date.now()),1000)
   const timer=setTimeout(()=>reload(n=>n+1),1000*wait+500)
   return ()=>{clearInterval(interval);clearTimeout(timer)}
 },[info])
 async function claim(){
   if(busy||info.remaining)return
   lock(true)
   try{
     const {data}=await request('POST',url,{})
     update(data)
     credit(data.credited)
   }catch{fail(true)}finally{lock(false)}
 }
 const remaining=Math.max(0,Math.ceil(((info?.until||0)-now)/1000))
 const clock=[Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60].map(n=>String(n).padStart(2,'0')).join(':')
 return <div className={s.wrap}>
 <a href="/My/Money.aspx"><span className="icon-robux-gray-16x16"/> {robux?.toLocaleString('en-US')??'…'}</a>
 <h1>Get Rikbux</h1><h2>Daily Reward {info&&<small>Day {info.day} of 7</small>}</h2>
 <section>
 {error?<div>Couldn’t confirm reward status. <button onClick={()=>reload(n=>n+1)}>Retry</button></div>:!info?<p>Checking rewards…</p>:info.amounts.map((n,i)=><div key={i}>
 <b><span className="icon-robux-gray-16x16"/> {n}</b><small>Day {i+1}</small>
 {i+1===info.day&&!info.remaining?<button disabled={busy} onClick={claim}>{busy?'Claiming…':'Claim'}</button>:<span>{i+1<=info.day?'Claimed':'Locked'}</span>}</div>)}
 </section>
 {won>0&&<p role="status">You received {won} Rikbux.</p>}
 {remaining>0&&<p>Next claim in {clock}</p>}
 <small>Claim every 24 hours. After day 7 or 48 hours without a claim, the next reward starts at day 1.</small>
 <h2>More ways to get Rikbux</h2>
 <section>{links.map(([title,detail,label,href])=><div key={title}><b>{title}<small>{detail}</small></b><a href={href}>{label}</a></div>)}</section>
 </div>
}

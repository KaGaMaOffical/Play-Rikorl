import {useEffect,useRef,useState} from 'react'
import authentication from '../stores/authentication'
import s from './develop/studio.module.css'

export default function GameRules({onEntry=false}){
 const {userId}=authentication.useContainer()
 const ref=useRef()
 const [agreed,check]=useState(false)
 const key='rikorl.gameRules.v1.'+userId
 useEffect(()=>{
  if(!userId)return
  check(false)
  try{if(!onEntry&&localStorage.getItem(key)==='yes')return}catch{}
  const dialog=ref.current
  dialog.showModal()
  return ()=>dialog.close()
 },[key,onEntry])
 return <dialog id="game-rules" ref={ref} className={s.rules} aria-labelledby="rules-title" onCancel={e=>{e.preventDefault();window.location.assign('/home')}}>
 <h2 id="rules-title">Game Rules</h2>
 <ul><li>No advertising Rikbux, free items or giveaways in game names or descriptions</li>
 <li>No scams or fake giveaways</li><li>No AFK-based games</li>
 <li>No NSFW or offensive games, names or thumbnails</li>
 <li>No games centered on controversies</li>
 <li>No pretending to be Rikorl staff or an official Rikorl game</li><li>Use common sense</li></ul>
 <label><input type="checkbox" checked={agreed} onChange={e=>check(e.target.checked)}/> I agree to follow these rules</label>
 <button disabled={!agreed} onClick={()=>{try{localStorage.setItem(key,'yes')}catch{}ref.current.close()}}>Accept</button>
 </dialog>
}

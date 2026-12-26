import React, {useState} from 'react';
import {useLayoutYear} from '../../lib/layoutYear';
import {setTheme, setThemeColor, setThemeCustomColor} from '../../services/theme';
import AccountInfo from './components/accountInfo';
import Security from './components/security';
import Privacy from './components/privacySettings';
import Social from './components/social';
import s from './modern.module.css';

const tabs = ['Account info','Security','Privacy & content restrictions','Notifications','Subscriptions','Customization','Themes'];
const palettes = {
 Dynamic: {'Cosmic Dust':'#682ac7','Polar Freeze':'#075984','Super Charge':'#006658','Electric Lime':'#516402','Lava Glow':'#aa1c10','Star Burst':'#ac0757','Pixel Pop':'#90258d'},
 Calm: {'Ocean':'#305571','Forest':'#326159','Slate':'#47556c','Lavender':'#625387'},
 Special: {'Rikorl Blue':'#335fff','Midnight':'#212033','Cherry':'#8b2445'},
 Custom: {}
};
function Choice({label,value,items,change}){
 return <label className={s.choice}><span>{label}</span><select value={value} onChange={e=>change(e.target.value)}>
 {items.map(([id,text])=><option key={id} value={id}>{text}</option>)}</select></label>;
}
export function LayoutControls({id}){
 const [year,setYear]=useLayoutYear();
 const side='rikorl.side.'+id;
 const save=(key,value)=>{localStorage.setItem(key,value);window.location.reload()};
 return <>
 <Choice label="Mode" items={[['system','System'],['light','Light'],['dark','Dark'],['obc2019','OBC'],['bliss','Bliss']]} value={localStorage.getItem('rbx_theme_v1')||'dark'} change={v=>{setTheme(v);window.location.reload()}}/>
 <Choice label="Side panel" value={localStorage.getItem(side)||(+year<2021?'Classic':'New')} items={[['Classic','Classic'],['New','New']]} change={v=>save(side,v)}/>
 <Choice label="Website Year" value={year} change={setYear} items={['2026','2025','2021','2018','2017','2016'].map(y=>[y,y==='2026'?'2026 · Modern (default)':y==='2017'?'2017 · Classic':y])}/>
 </>;
}
function Themes({id}){
 const [category,select]=useState('Dynamic');
 const [color,pick]=useState(localStorage.getItem('rbx_theme_custom_color_v1')||'#335fff');
 const apply=hex=>{if(hex)setThemeCustomColor(hex);setThemeColor(hex?'custom':'');window.location.reload()};
 return <><LayoutControls id={id}/><h3>App theme</h3>
 <button className={s.swatch} onClick={()=>apply(null)}>Default</button>
 <h3>More Themes</h3>
 <div className={s.pills}>{Object.keys(palettes).map(c=><button key={c} aria-pressed={category===c} onClick={()=>select(c)}>{c}</button>)}</div>
 <div className={s.colors}>{Object.entries(palettes[category]).map(([name,hex])=>
 <button className={s.swatch} key={name} onClick={()=>apply(hex)}><i style={{background:hex}}/>{name}</button>)}</div>
 {category==='Custom'&&<div className={s.choice}><input aria-label="Custom color" type="color" value={color} onChange={e=>pick(e.target.value)}/><button className={s.swatch} onClick={()=>apply(color)}>Apply color</button></div>}
 <details><summary>All legacy themes and page styles</summary><AccountInfo themesOnly/></details></>;
}
export default function ModernSettings({auth}){
 const [tab,select]=useState(()=>location.hash==='#themes'?6:0);
 return <div className={s.wrap}><h1>Settings</h1><div className={s.grid}>
 <nav>{tabs.map((name,i)=><button key={name} aria-current={tab===i?'page':undefined} onClick={()=>{select(i);history.replaceState(null,'',i===6?'#themes':location.pathname)}}>{name}</button>)}</nav>
 <section key={tab}>
 {tab!==0&&<h2>{tabs[tab]}</h2>}
 {tab===0&&<><AccountInfo modern/><Social/></>}
 {tab===1&&<Security/>}
 {tab===2&&<Privacy/>}
 {tab===3&&<><p>Include these alerts in the bell count on this device.</p>{['Messages','Friend requests','Trades'].map(name=>{
 const key='rikorl.mute.'+auth.userId+name;
 return <label className={s.choice} key={key}>{name}<input type="checkbox" defaultChecked={localStorage.getItem(key)!=='yes'} onChange={e=>{localStorage.setItem(key,e.target.checked?'no':'yes');location.reload()}}/></label>})}</>}
 {tab===4&&<a href="/internal/membership">Manage Rikorl membership →</a>}
 {tab===5&&<><a href="/My/Avatar">Edit avatar →</a><AccountInfo themesOnly/></>}
 {tab===6&&<Themes id={auth.userId}/>}
 </section></div></div>;
}

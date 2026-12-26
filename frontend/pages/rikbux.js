import auth from '../stores/authentication'
import s from '../styles/rikbux.module.css'
const links=[['Trading','Trade items with other members.','Trade','/trades'],['Selling','Create and sell avatar items.','Create','/develop?View=2'],['Codes','Redeem a Rikorl promo code.','Redeem','/internal/promocodes'],['Transactions','Review your balance history.','View','/My/Money.aspx']]
export default function Rikbux(){
 const {robux}=auth.useContainer()
 return <div className={s.wrap}>
 <a href="/My/Money.aspx"><span className="icon-robux-gray-16x16"/> {robux?.toLocaleString('en-US')??'…'}</a>
 <h1>Get Rikbux</h1><h2>Daily Reward <small>Coming soon</small></h2>
 <section>{[30,45,59,75,90,121,180].map((n,i)=><div key={n}><b><span className="icon-robux-gray-16x16"/> {n}</b><small>Day {i+1}</small><span>Preview</span></div>)}</section>
 <h2>More ways to get Rikbux</h2>
 <section>{links.map(([title,detail,label,url])=><div key={title}><b>{title}<small>{detail}</small></b><a href={url}>{label}</a></div>)}</section>
 </div>
}

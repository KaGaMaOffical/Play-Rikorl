import React from "react";
import AuthenticationStore from "../../stores/authentication";
import NavigationStore from "../../stores/navigation";
import s from "./modern.module.css";
const icons = {
 home:"M2 10L12 2l10 8v12h-7v-7H9v7H2z",
 profile:"M7 7a5 5 0 1 0 10 0 5 5 0 1 0-10 0M8 12q-6 1-6 8 10 5 20 0 0-7-6-8",
 message:"M2 22V11a9 9 0 0 1 9-9h2a9 9 0 0 1 9 9v2a9 9 0 0 1-9 9zM7 8h10M7 12h8M7 16h5",
 friends:"M4 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M14 4a4 4 0 0 1 0 7M2 20v-3q0-4 6-4t7 4v3q-6 3-13 0M17 13q5 0 5 6l-4 1",
 avatar:"M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 14V9h14v5M9 11v9m6-9v9M4 17q-7 5 8 5t8-5",
 bag:"M8 6V4q4-4 8 0v2M5 10q0-4 7-4t7 4l2 10q-9 5-18 0zM8 14h8v5H8zM9 10h6",
 trade:"M2 3l10 6-10 6 4-6zM22 9l-10 6 10 6-4-6z",
 chart:"M2 6l9 14 3-9 8 2-5-10-7 3 3 3M3 4l4 2",
 gift:"M2 9h20v4H2zM4 13v9h16v-9M12 9v13M12 9Q2 8 6 4q3-3 6 5 3-8 6-5 4 4-6 5",
 calendar:"M3 5h18v16H3zM3 9h18M7 3v4m10-4v4M12 12l1 2 2 1-2 1-1 2-1-2-2-1 2-1z",
 group:"M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 21v-6q0-4 6-4t6 4v6q-6 2-12 0M6 6Q1 6 2 17h3M18 6q5 0 4 11h-3",
 donate:"M15 3H4v18h8M8 7h7M8 11h4M13 16h9l-4-4m4 4-4 4",
 download:"M12 2v14M5 9l7 7 7-7M3 17v5h18v-5",
 panel:"M3 3h18v18H3zM3 9h18M10 9v12"
};
export default function ModernSidebar(){
 const {userId,isStaff,notificationCount:n} = AuthenticationStore.useContainer();
 const nav = NavigationStore.useContainer();
 if(!nav.isSidebarOpen) return null;
 const user="/users/"+userId;
 const links=[
 ["Home","/home","home"],["Profile",user+"/profile","profile"],["Messages","/My/Messages","message",n.messages],
 ["Friends",user+"/friends","friends",n.friendRequests],["Avatar","/My/Avatar","avatar"],["Inventory",user+"/inventory","bag"],
 ["Trade","/trades","trade",n.trades],["Korimons","https://trade.rokori.com/","chart"],["Toy Store",null,"gift"],
 ["Christmas Calendar",null,"calendar"],["Communities","/groups","group"],["Donate & Rewards","/donate","donate"],
 ["Download","/download","download"],["Forums","/Forum/Default.aspx","message"],["Support","/support","profile"]
 ];
 if(isStaff)links.push(["Panel","/admin","panel"]);
 return <><button className={s.shade} aria-label="Close navigation" onClick={()=>nav.setIsSidebarOpen(false)}/>
 <aside className={s.side}><ul>{links.map(([label,url,icon,count])=><li key={label}>
 <a href={url||undefined} aria-disabled={!url} title={url?label:label+" · Coming soon"} rel="noreferrer">
 <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[icon]}/></svg><span>{label}</span>{count>0&&<b>{count}</b>}</a>
 </li>)}</ul><a className={s.cta} href="/help/earn">Earn Free Robux</a><a className={s.cta} href="/internal/membership">Rikorl Plus</a></aside></>;
}

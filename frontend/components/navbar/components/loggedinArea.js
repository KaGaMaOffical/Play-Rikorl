import AdminBadge from "../../AdminBadge"
import React, { useEffect, useRef, useState } from "react";
import { logout } from "../../../services/auth";
import AuthenticationStore from "../../../stores/authentication";
import PlayerHeadshot from "../../playerHeadshot";
import s from "./accountMenu.module.css";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

function Bell() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M10.5 3a1.5 1.5 0 0 1 3 0v.3A7 7 0 0 1 19 10v3.1l1.8 2.9a1.3 1.3 0 0 1-1.1 2H4.3a1.3 1.3 0 0 1-1.1-2L5 13.1V10a7 7 0 0 1 5.5-6.7zM9.3 19.5h5.4a2.7 2.7 0 0 1-5.4 0"/>
  </svg>;
}

export default function LoggedInArea() {
  const {userId, username, robux, notificationCount} = AuthenticationStore.useContainer();
  const [open, setOpen] = useState(null);
  const bar = useRef(null);
  const trigger = useRef(null);
  const amount = robux == null ? "…" : compact.format(robux);
  const exact = robux == null ? "Loading balance" : robux.toLocaleString("en-US") + " Rikbux";
  const notices = [
    ["Messages", "/My/Messages", notificationCount.messages],
    ["Friend requests", "/users/" + userId + "/friends", notificationCount.friendRequests],
    ["Trades", "/trades", notificationCount.trades],
  ];
  const total = notices.filter(([label]) => localStorage.getItem("rikorl.mute." + userId + label) !== "yes").reduce((sum, row) => sum + (Number(row[2]) || 0), 0);

  useEffect(() => {
    if (!open) return;
    const leave = e => { if (!bar.current?.contains(e.target)) setOpen(null); };
    const escape = e => {
      if (e.key === "Escape") {
        setOpen(null);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", leave);
    document.addEventListener("focusin", leave);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", leave);
      document.removeEventListener("focusin", leave);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function toggle(label, icon, content, title = label) {
    const active = open === label;
    return <div className={s.item}>
      <button type="button" title={title} aria-label={title} aria-expanded={active}
        className={s.trigger} onClick={e => {
          trigger.current = e.currentTarget;
          setOpen(active ? null : label);
        }}>{icon}</button>
      {active && <div className={s.panel} role="group" aria-label={label}>{content}</div>}
    </div>;
  }

  return <div ref={bar} className={s.bar}>
    <a href={'/users/' + userId + '/profile'} className={s.name} title={username}><span className={s.avatar}><PlayerHeadshot id={userId} name={username}/></span><span>{username}<AdminBadge userId={userId} size={14}/></span></a>
    {toggle("Notifications", <><Bell/>{total > 0 && <span className={s.badge}>{total > 99 ? "99+" : total}</span>}</>, <>
      <div className={s.heading}>Notifications</div>
      {notices.map(([label, href, count]) => <a key={label} href={href}>{label}<span>{count ?? "–"}</span></a>)}
    </>, total ? "Notifications (" + total + ")" : "Notifications")}
    {toggle("Rikbux", <><span className="icon-nav-robux"/><span>{amount}</span></>, <>
      <div className={s.heading} title={exact}><span className="icon-nav-robux"/>{amount}</div>
      <a href="/rikbux">Get Rikbux</a>
      <a href="/My/Money.aspx">My Transactions</a>
      <a href="/internal/promocodes">Redeem Rikorl Codes</a>
    </>, "Rikbux · " + exact)}
    {toggle("Settings", <span className="icon-nav-settings"/>, <>
      <a href="/My/Account">Settings</a>
      <a href="/help">Help</a>
      <button type="button" onClick={() => logout().then(() => window.location.assign("/welcome"))}>Log out</button>
    </>)}
  </div>;
}

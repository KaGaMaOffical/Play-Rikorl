import { useEffect, useState } from "react";
import AuthenticationStore from "../stores/authentication";

export function useLayoutYear() {
  const {userId} = AuthenticationStore.useContainer();
  const key = "rikorl.layout." + userId;
  const [year, setYear] = useState("2026");
  useEffect(() => {
    try { setYear(localStorage.getItem(key) || "2026"); } catch {}
  }, [key]);
  return [year, value => {
    localStorage.setItem(key, value);
    window.location.reload();
  }];
}

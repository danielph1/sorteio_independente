import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { supabase, configured } from './supabase.js';
const SiteContext = createContext({status: null, settings: {}, reload: async () => {}});
export function useSite(){return useContext(SiteContext);}
export function SiteProvider({children}) {
 const [status,setStatus] = useState(null);
 const reload = useCallback(async () => {
   if (!configured || !supabase) return;
   const {data,error} = await supabase.rpc('public_status');
   if (!error && data) setStatus(data);
 }, []);
 useEffect(()=>{reload()},[reload]);
 return <SiteContext.Provider value={{status,settings:status?.settings||{},reload}}>{children}</SiteContext.Provider>;
}

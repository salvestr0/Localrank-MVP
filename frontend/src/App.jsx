import { createContext, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { api, getToken, setToken } from './api';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Businesses from './pages/Businesses';
import Keywords from './pages/Keywords';
import Scan from './pages/Scan';
import Competitors from './pages/Competitors';
import Reports from './pages/Reports';
import Recommendations from './pages/Recommendations';
import SharedReport from './pages/SharedReport';

export const AppContext = createContext({});
function Protected({user,loading,children}) { if(loading)return <div className="boot-loader"><span></span><p>Preparing your local view…</p></div>; return user?children:<Navigate to="/login" replace/>; }

export default function App(){
  const [user,setUser]=useState(null); const [loading,setLoading]=useState(!!getToken()); const [toast,setToast]=useState(null);
  useEffect(()=>{ if(!getToken())return; api('/me').then(setUser).catch(()=>setToken(null)).finally(()=>setLoading(false)); },[]);
  const notify=(message,type='success')=>{setToast({message,type});setTimeout(()=>setToast(null),2800)};
  const logout=()=>{setToken(null);setUser(null)};
  return <AppContext.Provider value={{user,setUser,notify}}>
    <Routes>
      <Route path="/" element={<Landing/>}/><Route path="/login" element={user?<Navigate to="/dashboard"/>:<Login/>}/><Route path="/report/:id" element={<SharedReport/>}/>
      <Route element={<Protected user={user} loading={loading}><Layout user={user} onLogout={logout}/></Protected>}>
        <Route path="/dashboard" element={<Dashboard/>}/><Route path="/businesses" element={<Businesses/>}/><Route path="/keywords" element={<Keywords/>}/><Route path="/scan" element={<Scan/>}/><Route path="/competitors" element={<Competitors/>}/><Route path="/reports" element={<Reports/>}/><Route path="/recommendations" element={<Recommendations/>}/>
      </Route><Route path="*" element={<Navigate to="/"/>}/>
    </Routes>{toast&&<div className={`toast ${toast.type}`}><span>{toast.type==='success'?'✓':'!'}</span>{toast.message}</div>}
  </AppContext.Provider>;
}

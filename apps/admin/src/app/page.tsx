'use client';
import { useState, useEffect, useCallback } from 'react';

const API = 'https://api.qfx-finance.com/api';
type Tab = 'dashboard' | 'users' | 'transactions' | 'kyc' | 'investment-plans' | 'mining-plans' | 'mining-operations';

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [token, setToken] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [kycDocs, setKycDocs] = useState<any[]>([]);
  const [investmentPlans, setInvestmentPlans] = useState<any[]>([]);
  const [miningPlans, setMiningPlans] = useState<any[]>([]);
  const [miningProviders, setMiningProviders] = useState<any[]>([]);
  const [miningDevices, setMiningDevices] = useState<any[]>([]);
  const [catalogueError, setCatalogueError] = useState('');
  const [editingInvestmentId, setEditingInvestmentId] = useState<string | null>(null);
  const [editingMiningPlanId, setEditingMiningPlanId] = useState<string | null>(null);
  const [editingProviderId, setEditingProviderId] = useState<string | null>(null);
  const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);
  const [investmentForm, setInvestmentForm] = useState<any>({name:'',description:'',minimumAmount:'50',maximumAmount:'',termMonths:'3',riskDisclosure:'',feeDisclosure:''});
  const [miningPlanForm, setMiningPlanForm] = useState<any>({name:'',description:'',minimumAmount:'',maximumAmount:'',hashrate:'',hashrateUnit:'TH/s',contractDurationDays:'',feeDisclosure:'',riskDisclosure:''});
  const [providerForm, setProviderForm] = useState<any>({name:'',website:'',country:'',contactName:'',contactEmail:'',verificationNotes:''});
  const [deviceForm, setDeviceForm] = useState<any>({label:'',location:'',providerId:'',manufacturer:'',model:'',serialNumber:'',algorithm:'SHA-256',hashrate:'',hashrateUnit:'TH/s',powerWatts:'',evidenceUrl:''});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchStats = useCallback(async () => {
    const r = await fetch(`${API}/admin/platform/stats`, { headers });
    if (r.ok) setStats(await r.json());
  }, [token]);

  const fetchUsers = useCallback(async () => {
    const r = await fetch(`${API}/admin/users?limit=50${search ? `&search=${search}` : ''}`, { headers });
    if (r.ok) { const d = await r.json(); setUsers(d.data || []); }
  }, [token, search]);

  const fetchTransactions = useCallback(async () => {
    const r = await fetch(`${API}/admin/transactions?limit=50`, { headers });
    if (r.ok) { const d = await r.json(); setTransactions(d.data || []); }
  }, [token]);

  const fetchKyc = useCallback(async () => {
    const r = await fetch(`${API}/admin/kyc/documents`, { headers });
    if (r.ok) setKycDocs(await r.json());
  }, [token]);

  const fetchCatalogue = useCallback(async () => {
    setCatalogueError('');
    try {
      const endpoints = [
        'investment-plans',
        'mining/plans',
        'mining/providers',
        'mining/devices',
      ];
      const responses = await Promise.all(endpoints.map(path =>
        fetch(`${API}/admin/${path}`, { headers })
      ));
      const failed = responses.find(response => !response.ok);
      if (failed) throw new Error(`Catalogue request failed (${failed.status})`);
      const [investments, mining, providers, devices] = await Promise.all(responses.map(response => response.json()));
      setInvestmentPlans(investments);
      setMiningPlans(mining);
      setMiningProviders(providers);
      setMiningDevices(devices);
    } catch (error) {
      setCatalogueError(error instanceof Error ? error.message : 'Could not load product records');
    }
  }, [token]);

  const saveCatalogueRecord = async (path: string, id: string | null, payload: any, reset: () => void) => {
    setLoading(true); setCatalogueError('');
    try {
      const response = await fetch(`${API}/admin/${path}${id ? `/${id}` : ''}`, {
        method: id ? 'PATCH' : 'POST', headers, body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not save record');
      reset();
      await fetchCatalogue();
      setFeedback(id ? 'Record updated' : 'Record created');
    } catch (error) {
      setCatalogueError(error instanceof Error ? error.message : 'Save failed');
    } finally { setLoading(false); }
  };

  const editInvestment = (plan: any) => {
    setEditingInvestmentId(plan.id);
    setInvestmentForm({name:plan.name,description:plan.description||'',minimumAmount:String(plan.minimumAmount),maximumAmount:plan.maximumAmount==null?'':String(plan.maximumAmount),termMonths:String(plan.termMonths),riskDisclosure:plan.riskDisclosure||'',feeDisclosure:plan.feeDisclosure||''});
  };
  const editMiningPlan = (plan: any) => {
    setEditingMiningPlanId(plan.id);
    setMiningPlanForm({name:plan.name,description:plan.description||'',minimumAmount:String(plan.minimumAmount),maximumAmount:plan.maximumAmount==null?'':String(plan.maximumAmount),hashrate:plan.hashrate==null?'':String(plan.hashrate),hashrateUnit:plan.hashrateUnit||'TH/s',contractDurationDays:plan.contractDurationDays==null?'':String(plan.contractDurationDays),feeDisclosure:plan.feeDisclosure||'',riskDisclosure:plan.riskDisclosure||''});
  };
  const editProvider = (provider: any) => {
    setEditingProviderId(provider.id);
    setProviderForm({name:provider.name,website:provider.website||'',country:provider.country||'',contactName:provider.contactName||'',contactEmail:provider.contactEmail||'',verificationNotes:provider.verificationNotes||''});
  };
  const editDevice = (device: any) => {
    setEditingDeviceId(device.id);
    setDeviceForm({label:device.label,location:device.location||'',providerId:device.providerId||'',manufacturer:device.manufacturer||'',model:device.model||'',serialNumber:device.serialNumber||'',algorithm:device.algorithm||'SHA-256',hashrate:device.hashrate==null?'':String(device.hashrate),hashrateUnit:device.hashrateUnit||'TH/s',powerWatts:device.powerWatts==null?'':String(device.powerWatts),evidenceUrl:device.evidenceUrl||''});
  };

  useEffect(() => {
    const saved = localStorage.getItem('qfx-admin-token');
    if (saved) setToken(saved);
  }, []);

  useEffect(() => {
    if (!token) return;
    fetchStats();
    if (tab === 'users') fetchUsers();
    if (tab === 'transactions') fetchTransactions();
    if (tab === 'kyc') fetchKyc();
    if (['investment-plans', 'mining-plans', 'mining-operations'].includes(tab)) fetchCatalogue();
  }, [token, tab]);

  const login = async () => {
    setLoginError(''); setLoading(true);
    try {
      const r = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(loginForm) });
      const d = await r.json();
      if (!r.ok) { setLoginError(d.message || 'Login failed'); setLoading(false); return; }
      const me = await fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${d.accessToken}` } });
      const user = await me.json();
      if (!['SUPER_ADMIN','ADMIN','COMPLIANCE_OFFICER','KYC_OFFICER'].includes(user.role)) {
        setLoginError('Access denied. Admin role required.'); setLoading(false); return;
      }
      localStorage.setItem('qfx-admin-token', d.accessToken);
      setToken(d.accessToken);
    } catch { setLoginError('Connection failed'); }
    setLoading(false);
  };

  const updateKyc = async (userId: string, status: string) => {
    await fetch(`${API}/admin/users/${userId}/kyc`, { method: 'PATCH', headers, body: JSON.stringify({ status }) });
    setFeedback(`KYC ${status}`); fetchUsers(); fetchKyc();
    setTimeout(() => setFeedback(''), 3000);
  };

  const toggleUser = async (userId: string, isActive: boolean) => {
    await fetch(`${API}/admin/users/${userId}/status`, { method: 'PATCH', headers, body: JSON.stringify({ isActive }) });
    setFeedback(`User ${isActive ? 'activated' : 'suspended'}`); fetchUsers();
    setTimeout(() => setFeedback(''), 3000);
  };

  const approveTransaction = async (txId: string) => {
    const transactionHash = window.prompt('Enter the blockchain transaction hash or payment receipt reference:')?.trim();
    if (!transactionHash) return;
    const verificationNote = window.prompt('Record how you independently verified the payment (blockchain explorer/provider receipt, amount and receiving address):')?.trim();
    if (!verificationNote) return;
    setLoading(true);
    try {
      const response = await fetch(`${API}/admin/transactions/${txId}/approve`, {
        method: 'PATCH', headers, body: JSON.stringify({ transactionHash, verificationNote }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Could not confirm transaction');
      setFeedback('Transaction verified and customer credited');
      await fetchTransactions();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Confirmation failed');
    } finally {
      setLoading(false);
      setTimeout(() => setFeedback(''), 5000);
    }
  };

  if (!token) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0,212,255,0.1) 0%, transparent 60%), #0a0e1a' }}>
      <div className="card" style={{ width:'100%', maxWidth:'400px', padding:'40px' }}>
        <div style={{ textAlign:'center', marginBottom:'32px' }}>
          <h1 style={{ fontSize:'24px', fontWeight:800 }}><span style={{ color:'#00d4ff' }}>QFX</span> Admin</h1>
          <p style={{ color:'#6b7280', marginTop:'4px', fontSize:'13px' }}>Restricted — authorized personnel only</p>
        </div>
        {loginError && <div style={{ background:'rgba(255,71,87,0.1)', border:'1px solid rgba(255,71,87,0.3)', borderRadius:'8px', padding:'10px 14px', marginBottom:'16px', color:'#ff4757', fontSize:'13px' }}>{loginError}</div>}
        <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <div>
            <label style={{ display:'block', fontSize:'12px', color:'#6b7280', marginBottom:'6px' }}>Email</label>
            <input style={{ width:'100%' }} type="email" placeholder="admin@qfx-finance.com" value={loginForm.email} onChange={e => setLoginForm(f=>({...f,email:e.target.value}))} />
          </div>
          <div>
            <label style={{ display:'block', fontSize:'12px', color:'#6b7280', marginBottom:'6px' }}>Password</label>
            <input style={{ width:'100%' }} type="password" placeholder="••••••••" value={loginForm.password} onChange={e => setLoginForm(f=>({...f,password:e.target.value}))} onKeyDown={e=>e.key==='Enter'&&login()} />
          </div>
          <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center', marginTop:'8px' }} onClick={login} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );

  const NAV = [
    { id:'dashboard' as Tab, label:'Dashboard', icon:'⬡' },
    { id:'users' as Tab, label:'Users', icon:'◉' },
    { id:'transactions' as Tab, label:'Transactions', icon:'⇄' },
    { id:'kyc' as Tab, label:'KYC Queue', icon:'◈' },
    { id:'investment-plans' as Tab, label:'Investment Plans', icon:'▤' },
    { id:'mining-plans' as Tab, label:'Mining Plans', icon:'⌁' },
    { id:'mining-operations' as Tab, label:'Mining Operations', icon:'⚙' },
  ];

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <aside style={{ width:'220px', flexShrink:0, background:'#0f1629', borderRight:'1px solid rgba(255,255,255,0.05)', padding:'24px 0', position:'fixed', top:0, left:0, height:'100vh', display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'0 20px', marginBottom:'32px' }}>
          <h2 style={{ fontSize:'18px', fontWeight:800 }}><span style={{ color:'#00d4ff' }}>QFX</span> Admin</h2>
          <p style={{ fontSize:'10px', color:'#6b7280', letterSpacing:'2px', textTransform:'uppercase', marginTop:'2px' }}>Control Panel</p>
        </div>
        <nav style={{ flex:1, padding:'0 10px', display:'flex', flexDirection:'column', gap:'2px' }}>
          {NAV.map(n => (
            <button key={n.id} onClick={()=>setTab(n.id)} style={{ display:'flex', alignItems:'center', gap:'10px', padding:'9px 12px', borderRadius:'9px', border:'none', background:tab===n.id?'rgba(0,212,255,0.1)':'transparent', color:tab===n.id?'#00d4ff':'#6b7280', fontWeight:tab===n.id?600:400, fontSize:'13px', cursor:'pointer', textAlign:'left', width:'100%' }}>
              <span>{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div style={{ padding:'16px 20px', borderTop:'1px solid rgba(255,255,255,0.05)' }}>
          <button className="btn btn-ghost" style={{ width:'100%', justifyContent:'center', fontSize:'12px' }} onClick={()=>{localStorage.removeItem('qfx-admin-token');setToken('');}}>Sign Out</button>
        </div>
      </aside>

      <main style={{ marginLeft:'220px', flex:1, padding:'32px', minHeight:'100vh' }}>
        {feedback && <div style={{ position:'fixed', top:'20px', right:'20px', background:'rgba(0,208,132,0.15)', border:'1px solid rgba(0,208,132,0.3)', borderRadius:'8px', padding:'10px 16px', color:'#00d084', fontSize:'13px', zIndex:100 }}>✅ {feedback}</div>}

        {tab==='dashboard' && (
          <div>
            <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'6px' }}>Dashboard</h1>
            <p style={{ color:'#6b7280', marginBottom:'28px', fontSize:'13px' }}>Platform overview</p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:'16px', marginBottom:'28px' }}>
              {[
                {label:'Total Users',value:stats?.totalUsers??'—',color:'#00d4ff'},
                {label:'Active Investments',value:stats?.activeInvestments??'—',color:'#7b61ff'},
                {label:'Pending KYC',value:stats?.pendingKyc??'—',color:'#ffa502'},
                {label:'Total Volume',value:stats?.totalVolume?`$${Number(stats.totalVolume).toLocaleString()}`:'—',color:'#00d084'},
                {label:'AUM',value:stats?.aum?`$${Number(stats.aum).toLocaleString()}`:'—',color:'#f4c430'},
              ].map(s=>(
                <div key={s.label} className="card" style={{ position:'relative', overflow:'hidden' }}>
                  <div style={{ position:'absolute', top:0, left:0, right:0, height:'2px', background:s.color }} />
                  <div style={{ fontSize:'11px', color:'#6b7280', letterSpacing:'1px', textTransform:'uppercase', marginBottom:'10px' }}>{s.label}</div>
                  <div style={{ fontSize:'24px', fontWeight:700, color:s.color, fontFamily:'monospace' }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontWeight:600, marginBottom:'14px' }}>Quick Actions</h3>
              <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                <button className="btn btn-ghost" onClick={()=>setTab('users')}>👥 Manage Users</button>
                <button className="btn btn-ghost" onClick={()=>setTab('kyc')}>📋 Review KYC</button>
                <button className="btn btn-ghost" onClick={()=>setTab('transactions')}>💳 Transactions</button>
              </div>
            </div>
          </div>
        )}

        {tab==='users' && (
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
              <div>
                <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'4px' }}>Users</h1>
                <p style={{ color:'#6b7280', fontSize:'13px' }}>{users.length} users</p>
              </div>
              <div style={{ display:'flex', gap:'8px' }}>
                <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} style={{ width:'200px' }} />
                <button className="btn btn-primary" onClick={fetchUsers}>Search</button>
              </div>
            </div>
            <div className="card" style={{ padding:0, overflow:'hidden' }}>
              <div style={{ overflowX:'auto' }}>
                <table>
                  <thead><tr><th>User</th><th>Role</th><th>KYC</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {users.map((u:any)=>(
                      <tr key={u.id}>
                        <td><div style={{ fontWeight:600 }}>{u.firstName} {u.lastName}</div><div style={{ color:'#6b7280', fontSize:'12px' }}>{u.email}</div></td>
                        <td><span className="badge badge-info">{u.role}</span></td>
                        <td><span className={`badge ${u.kycStatus==='APPROVED'?'badge-success':u.kycStatus==='REJECTED'?'badge-danger':'badge-warning'}`}>{u.kycStatus}</span></td>
                        <td style={{ fontFamily:'monospace' }}>${Number(u.balance).toFixed(2)}</td>
                        <td><span className={`badge ${u.isActive?'badge-success':'badge-danger'}`}>{u.isActive?'Active':'Suspended'}</span></td>
                        <td>
                          <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
                            {u.kycStatus==='PENDING'&&<><button className="btn btn-primary" style={{ padding:'4px 8px', fontSize:'11px' }} onClick={()=>updateKyc(u.id,'APPROVED')}>✓ KYC</button><button className="btn btn-danger" style={{ padding:'4px 8px', fontSize:'11px' }} onClick={()=>updateKyc(u.id,'REJECTED')}>✕</button></>}
                            <button className={`btn ${u.isActive?'btn-danger':'btn-ghost'}`} style={{ padding:'4px 8px', fontSize:'11px' }} onClick={()=>toggleUser(u.id,!u.isActive)}>{u.isActive?'Suspend':'Activate'}</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length===0&&<div style={{ textAlign:'center', padding:'40px', color:'#6b7280' }}>No users found</div>}
              </div>
            </div>
          </div>
        )}

        {tab==='transactions' && (
          <div>
            <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'4px' }}>Transactions</h1>
            <p style={{ color:'#6b7280', marginBottom:'24px', fontSize:'13px' }}>All platform transactions</p>
            <div className="card" style={{ padding:0, overflow:'hidden' }}>
              <div style={{ overflowX:'auto' }}>
                <table>
                  <thead><tr><th>User</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                  <tbody>
                    {transactions.map((tx:any)=>(
                      <tr key={tx.id}>
                        <td style={{ color:'#a0aec0', fontSize:'12px' }}>{tx.user?.email}</td>
                        <td><span className="badge badge-info">{tx.type.replace('_',' ')}</span></td>
                        <td style={{ fontFamily:'monospace', fontWeight:600 }}>${Number(tx.amount).toFixed(2)}</td>
                        <td><span className={`badge ${tx.status==='COMPLETED'?'badge-success':tx.status==='PENDING'?'badge-pending':'badge-danger'}`}>{tx.status}</span></td>
                        <td style={{ color:'#6b7280' }}>{new Date(tx.createdAt).toLocaleDateString()}</td>
                        <td>{tx.status==='PENDING'&&<button className="btn btn-primary" style={{ padding:'4px 10px', fontSize:'11px' }} onClick={()=>approveTransaction(tx.id)} disabled={loading}>Verify & Confirm</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {transactions.length===0&&<div style={{ textAlign:'center', padding:'40px', color:'#6b7280' }}>No transactions</div>}
              </div>
            </div>
          </div>
        )}

        {tab==='kyc' && (
          <div>
            <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'4px' }}>KYC Queue</h1>
            <p style={{ color:'#6b7280', marginBottom:'24px', fontSize:'13px' }}>{kycDocs.length} pending documents</p>
            <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
              {kycDocs.length===0&&<div className="card" style={{ textAlign:'center', padding:'40px', color:'#6b7280' }}>✅ No pending KYC documents</div>}
              {kycDocs.map((doc:any)=>(
                <div key={doc.id} className="card" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'12px' }}>
                  <div>
                    <div style={{ fontWeight:600 }}>{doc.user?.firstName} {doc.user?.lastName}</div>
                    <div style={{ color:'#6b7280', fontSize:'12px' }}>{doc.user?.email}</div>
                    <div style={{ marginTop:'6px' }}><span className="badge badge-info">{doc.type}</span></div>
                  </div>
                  <div style={{ display:'flex', gap:'8px' }}>
                    <button className="btn btn-primary" onClick={()=>updateKyc(doc.userId,'APPROVED')}>✓ Approve</button>
                    <button className="btn btn-danger" onClick={()=>updateKyc(doc.userId,'REJECTED')}>✕ Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab==='investment-plans' && (
          <div>
            <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'6px' }}>Investment Plans</h1>
            <p style={{ color:'#6b7280', marginBottom:'20px', fontSize:'13px' }}>Proposed USD catalogue · one shared QFX administration portal</p>
            <div className="card" style={{ marginBottom:'16px', borderColor:'rgba(255,165,2,0.25)' }}>
              <strong style={{ color:'#ffa502' }}>Pre-launch controls</strong>
              <p style={{ color:'#a0aec0', marginTop:'6px', lineHeight:1.6 }}>These are proposed plan settings, not active offers. Subscriptions, deposits into plans, automated returns and contract activation remain disabled pending legal, operational and compliance approval.</p>
            </div>
            {catalogueError && <div className="card" style={{ color:'#ff6b6b', marginBottom:'12px' }}>{catalogueError}</div>}
            <form className="card" onSubmit={e=>{e.preventDefault();saveCatalogueRecord('investment-plans',editingInvestmentId,investmentForm,()=>{setEditingInvestmentId(null);setInvestmentForm({name:'',description:'',minimumAmount:'50',maximumAmount:'',termMonths:'3',riskDisclosure:'',feeDisclosure:''});});}} style={{marginBottom:'16px'}}>
              <h3 style={{fontWeight:700,marginBottom:'12px'}}>{editingInvestmentId?'Edit investment plan':'Add investment plan'} · USD</h3>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:'10px'}}>
                <input required placeholder="Plan name" value={investmentForm.name} onChange={e=>setInvestmentForm((f:any)=>({...f,name:e.target.value}))}/>
                <input required type="number" min="0.01" step="0.01" placeholder="Minimum USD" value={investmentForm.minimumAmount} onChange={e=>setInvestmentForm((f:any)=>({...f,minimumAmount:e.target.value}))}/>
                <input type="number" min="0.01" step="0.01" placeholder="Maximum USD (optional)" value={investmentForm.maximumAmount} onChange={e=>setInvestmentForm((f:any)=>({...f,maximumAmount:e.target.value}))}/>
                <input required type="number" min="1" step="1" placeholder="Term months" value={investmentForm.termMonths} onChange={e=>setInvestmentForm((f:any)=>({...f,termMonths:e.target.value}))}/>
              </div>
              <textarea placeholder="Description" value={investmentForm.description} onChange={e=>setInvestmentForm((f:any)=>({...f,description:e.target.value}))}/>
              <textarea placeholder="Risk disclosure" value={investmentForm.riskDisclosure} onChange={e=>setInvestmentForm((f:any)=>({...f,riskDisclosure:e.target.value}))}/>
              <textarea placeholder="Fee disclosure" value={investmentForm.feeDisclosure} onChange={e=>setInvestmentForm((f:any)=>({...f,feeDisclosure:e.target.value}))}/>
              <div style={{display:'flex',gap:'8px',marginTop:'10px'}}><button className="btn btn-primary" type="submit" disabled={loading}>{loading?'Saving...':editingInvestmentId?'Save changes':'Create draft'}</button>{editingInvestmentId&&<button type="button" className="btn btn-ghost" onClick={()=>{setEditingInvestmentId(null);setInvestmentForm({name:'',description:'',minimumAmount:'50',maximumAmount:'',termMonths:'3',riskDisclosure:'',feeDisclosure:''});}}>Cancel</button>}</div>
              <p style={{fontSize:'11px',color:'#ffa502',marginTop:'8px'}}>New records are saved as drafts. Customer purchases cannot be enabled here.</p>
            </form>
            <div className="card" style={{ padding:0, overflow:'hidden' }}>
              <div style={{ overflowX:'auto' }}>
                <table><thead><tr><th>Plan</th><th>Term</th><th>Minimum</th><th>Maximum</th><th>Status</th><th>Purchases</th><th>Action</th></tr></thead>
                  <tbody>
                    {investmentPlans.map(plan=><tr key={plan.id}><td style={{fontWeight:600}}>{plan.name}</td><td>{plan.termMonths} months</td><td>${Number(plan.minimumAmount).toLocaleString()}</td><td>{plan.maximumAmount == null ? '—' : `${Number(plan.maximumAmount).toLocaleString()}`}</td><td>{plan.status}</td><td>{plan.isCustomerPurchaseEnabled ? 'Enabled' : 'Disabled'}</td><td><button className="btn btn-ghost" type="button" onClick={()=>editInvestment(plan)}>Edit</button></td></tr>)}
                    {investmentPlans.length===0&&<tr><td colSpan={7} style={{textAlign:'center',color:'#6b7280'}}>No saved investment plans yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
            <p style={{ color:'#6b7280', marginTop:'12px', fontSize:'12px' }}>Records are loaded from the admin API. New plans remain drafts and customer purchases remain disabled.</p>
          </div>
        )}

        {tab==='mining-plans' && (
          <div>
            <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'6px' }}>Mining Plans</h1>
            <p style={{ color:'#6b7280', marginBottom:'20px', fontSize:'13px' }}>Mining plans are managed alongside investment plans under the same admin sign-in.</p>
            <div className="card" style={{ marginBottom:'16px', borderColor:'rgba(255,165,2,0.25)' }}>
              <strong style={{ color:'#ffa502' }}>Mining sales are disabled</strong>
              <p style={{ color:'#a0aec0', marginTop:'6px', lineHeight:1.6 }}>QFX has not yet verified mining equipment or a mining provider. No hashrate, mining output, price, payout or contract availability is represented as real.</p>
            </div>
            {catalogueError && <div className="card" style={{ color:'#ff6b6b', marginBottom:'12px' }}>{catalogueError}</div>}
            <form className="card" onSubmit={e=>{e.preventDefault();saveCatalogueRecord('mining/plans',editingMiningPlanId,miningPlanForm,()=>{setEditingMiningPlanId(null);setMiningPlanForm({name:'',description:'',minimumAmount:'',maximumAmount:'',hashrate:'',hashrateUnit:'TH/s',contractDurationDays:'',feeDisclosure:'',riskDisclosure:''});});}} style={{marginBottom:'16px'}}>
              <h3 style={{fontWeight:700,marginBottom:'12px'}}>{editingMiningPlanId?'Edit mining plan':'Add mining plan'} · USD</h3>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:'10px'}}>
                <input required placeholder="Plan name" value={miningPlanForm.name} onChange={e=>setMiningPlanForm((f:any)=>({...f,name:e.target.value}))}/>
                <input required type="number" min="0.01" step="0.01" placeholder="Minimum USD" value={miningPlanForm.minimumAmount} onChange={e=>setMiningPlanForm((f:any)=>({...f,minimumAmount:e.target.value}))}/>
                <input type="number" min="0.01" step="0.01" placeholder="Maximum USD" value={miningPlanForm.maximumAmount} onChange={e=>setMiningPlanForm((f:any)=>({...f,maximumAmount:e.target.value}))}/>
                <input type="number" min="1" step="1" placeholder="Hashrate (optional)" value={miningPlanForm.hashrate} onChange={e=>setMiningPlanForm((f:any)=>({...f,hashrate:e.target.value}))}/>
                <input placeholder="Hashrate unit" value={miningPlanForm.hashrateUnit} onChange={e=>setMiningPlanForm((f:any)=>({...f,hashrateUnit:e.target.value}))}/>
                <input type="number" min="1" step="1" placeholder="Duration days" value={miningPlanForm.contractDurationDays} onChange={e=>setMiningPlanForm((f:any)=>({...f,contractDurationDays:e.target.value}))}/>
              </div>
              <textarea placeholder="Description" value={miningPlanForm.description} onChange={e=>setMiningPlanForm((f:any)=>({...f,description:e.target.value}))}/>
              <textarea placeholder="Risk disclosure" value={miningPlanForm.riskDisclosure} onChange={e=>setMiningPlanForm((f:any)=>({...f,riskDisclosure:e.target.value}))}/>
              <textarea placeholder="Fee disclosure" value={miningPlanForm.feeDisclosure} onChange={e=>setMiningPlanForm((f:any)=>({...f,feeDisclosure:e.target.value}))}/>
              <div style={{display:'flex',gap:'8px',marginTop:'10px'}}><button className="btn btn-primary" type="submit" disabled={loading}>{loading?'Saving...':editingMiningPlanId?'Save changes':'Create draft'}</button>{editingMiningPlanId&&<button type="button" className="btn btn-ghost" onClick={()=>{setEditingMiningPlanId(null);setMiningPlanForm({name:'',description:'',minimumAmount:'',maximumAmount:'',hashrate:'',hashrateUnit:'TH/s',contractDurationDays:'',feeDisclosure:'',riskDisclosure:''});}}>Cancel</button>}</div>
              <p style={{fontSize:'11px',color:'#ffa502',marginTop:'8px'}}>No mining performance is claimed; customer purchases remain disabled.</p>
            </form>
            <div className="card" style={{ padding:0, overflow:'hidden' }}>
              <div style={{ overflowX:'auto' }}>
                <table><thead><tr><th>Plan</th><th>Minimum</th><th>Maximum</th><th>Duration</th><th>Status</th><th>Purchases</th><th>Action</th></tr></thead>
                  <tbody>
                    {miningPlans.map(plan=><tr key={plan.id}><td style={{fontWeight:600}}>{plan.name}</td><td>${Number(plan.minimumAmount).toLocaleString()}</td><td>{plan.maximumAmount == null ? '—' : `${Number(plan.maximumAmount).toLocaleString()}`}</td><td>{plan.contractDurationDays ? `${plan.contractDurationDays} days` : '—'}</td><td>{plan.status}</td><td>{plan.isCustomerPurchaseEnabled ? 'Enabled' : 'Disabled'}</td><td><button className="btn btn-ghost" type="button" onClick={()=>editMiningPlan(plan)}>Edit</button></td></tr>)}
                    {miningPlans.length===0&&<tr><td colSpan={7} style={{textAlign:'center',color:'#6b7280'}}>No saved mining plans yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab==='mining-operations' && (
          <div>
            <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'6px' }}>Mining Operations</h1>
            <p style={{ color:'#6b7280', marginBottom:'20px', fontSize:'13px' }}>Provider and equipment administration</p>
            {catalogueError && <div className="card" style={{ color:'#ff6b6b', marginBottom:'12px' }}>{catalogueError}</div>}
            <form className="card" onSubmit={e=>{e.preventDefault();saveCatalogueRecord('mining/providers',editingProviderId,providerForm,()=>{setEditingProviderId(null);setProviderForm({name:'',website:'',country:'',contactName:'',contactEmail:'',verificationNotes:''});});}} style={{marginBottom:'14px'}}>
              <h3 style={{fontWeight:700,marginBottom:'12px'}}>{editingProviderId?'Edit provider':'Register mining provider'}</h3>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:'10px'}}>
                <input required placeholder="Provider name" value={providerForm.name} onChange={e=>setProviderForm((f:any)=>({...f,name:e.target.value}))}/>
                <input placeholder="Website" value={providerForm.website} onChange={e=>setProviderForm((f:any)=>({...f,website:e.target.value}))}/>
                <input placeholder="Country" value={providerForm.country} onChange={e=>setProviderForm((f:any)=>({...f,country:e.target.value}))}/>
                <input placeholder="Contact name" value={providerForm.contactName} onChange={e=>setProviderForm((f:any)=>({...f,contactName:e.target.value}))}/>
                <input type="email" placeholder="Contact email" value={providerForm.contactEmail} onChange={e=>setProviderForm((f:any)=>({...f,contactEmail:e.target.value}))}/>
              </div>
              <textarea placeholder="Verification notes / evidence summary" value={providerForm.verificationNotes} onChange={e=>setProviderForm((f:any)=>({...f,verificationNotes:e.target.value}))}/>
              <div style={{display:'flex',gap:'8px',marginTop:'10px'}}><button className="btn btn-primary" type="submit" disabled={loading}>{loading?'Saving...':editingProviderId?'Save changes':'Register provider'}</button>{editingProviderId&&<button type="button" className="btn btn-ghost" onClick={()=>{setEditingProviderId(null);setProviderForm({name:'',website:'',country:'',contactName:'',contactEmail:'',verificationNotes:''});}}>Cancel</button>}</div>
              <p style={{fontSize:'11px',color:'#ffa502',marginTop:'8px'}}>Registration does not mean the provider is verified.</p>
            </form>
            <form className="card" onSubmit={e=>{e.preventDefault();saveCatalogueRecord('mining/devices',editingDeviceId,deviceForm,()=>{setEditingDeviceId(null);setDeviceForm({label:'',location:'',providerId:'',manufacturer:'',model:'',serialNumber:'',algorithm:'SHA-256',hashrate:'',hashrateUnit:'TH/s',powerWatts:'',evidenceUrl:''});});}} style={{marginBottom:'14px'}}>
              <h3 style={{fontWeight:700,marginBottom:'12px'}}>{editingDeviceId?'Edit equipment':'Register mining equipment'}</h3>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:'10px'}}>
                <input required placeholder="Equipment label" value={deviceForm.label} onChange={e=>setDeviceForm((f:any)=>({...f,label:e.target.value}))}/>
                <input required placeholder="Location" value={deviceForm.location} onChange={e=>setDeviceForm((f:any)=>({...f,location:e.target.value}))}/>
                <select value={deviceForm.providerId} onChange={e=>setDeviceForm((f:any)=>({...f,providerId:e.target.value}))}><option value="">No provider assigned</option>{miningProviders.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
                <input placeholder="Manufacturer" value={deviceForm.manufacturer} onChange={e=>setDeviceForm((f:any)=>({...f,manufacturer:e.target.value}))}/>
                <input placeholder="Model" value={deviceForm.model} onChange={e=>setDeviceForm((f:any)=>({...f,model:e.target.value}))}/>
                <input placeholder="Serial number" value={deviceForm.serialNumber} onChange={e=>setDeviceForm((f:any)=>({...f,serialNumber:e.target.value}))}/>
                <input placeholder="Algorithm" value={deviceForm.algorithm} onChange={e=>setDeviceForm((f:any)=>({...f,algorithm:e.target.value}))}/>
                <input type="number" min="0.0001" step="any" placeholder="Hashrate (optional)" value={deviceForm.hashrate} onChange={e=>setDeviceForm((f:any)=>({...f,hashrate:e.target.value}))}/>
                <input placeholder="Hashrate unit" value={deviceForm.hashrateUnit} onChange={e=>setDeviceForm((f:any)=>({...f,hashrateUnit:e.target.value}))}/>
                <input type="number" min="1" step="1" placeholder="Power watts" value={deviceForm.powerWatts} onChange={e=>setDeviceForm((f:any)=>({...f,powerWatts:e.target.value}))}/>
                <input placeholder="Evidence URL" value={deviceForm.evidenceUrl} onChange={e=>setDeviceForm((f:any)=>({...f,evidenceUrl:e.target.value}))}/>
              </div>
              <div style={{display:'flex',gap:'8px',marginTop:'10px'}}><button className="btn btn-primary" type="submit" disabled={loading}>{loading?'Saving...':editingDeviceId?'Save changes':'Register equipment'}</button>{editingDeviceId&&<button type="button" className="btn btn-ghost" onClick={()=>{setEditingDeviceId(null);setDeviceForm({label:'',location:'',providerId:'',manufacturer:'',model:'',serialNumber:'',algorithm:'SHA-256',hashrate:'',hashrateUnit:'TH/s',powerWatts:'',evidenceUrl:''});}}>Cancel</button>}</div>
              <p style={{fontSize:'11px',color:'#ffa502',marginTop:'8px'}}>Equipment records start as planned; registration does not verify deployment or capacity.</p>
            </form>
            <div className="card" style={{ marginBottom:'14px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', gap:'12px', flexWrap:'wrap' }}>
                <div><strong>Mining providers</strong><p style={{ color:'#6b7280', marginTop:'5px' }}>{miningProviders.length} recorded; {miningProviders.filter(item=>item.status==='VERIFIED').length} verified.</p></div>
                <span className="badge badge-warning">{miningProviders.filter(item=>item.status==='VERIFIED').length} verified</span>
              </div>
              {miningProviders.map(provider=><p key={provider.id} style={{fontSize:'12px',color:'#a0aec0',marginTop:'8px'}}>{provider.name} · {provider.status} · {provider._count?.devices ?? 0} devices <button type="button" className="btn btn-ghost" onClick={()=>editProvider(provider)}>Edit</button></p>)}
            </div>
            <div className="card" style={{ marginBottom:'14px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', gap:'12px', flexWrap:'wrap' }}>
                <div><strong>Mining equipment</strong><p style={{ color:'#6b7280', marginTop:'5px' }}>{miningDevices.length} registered; {miningDevices.filter(item=>item.status==='DEPLOYED').length} deployed.</p></div>
                <span className="badge badge-warning">{miningDevices.filter(item=>item.status==='DEPLOYED').length} deployed</span>
              </div>
              {miningDevices.map(device=><p key={device.id} style={{fontSize:'12px',color:'#a0aec0',marginTop:'8px'}}>{device.label} · {device.status} · {device.provider?.name ?? 'No provider assigned'} <button type="button" className="btn btn-ghost" onClick={()=>editDevice(device)}>Edit</button></p>)}
            </div>
            <div className="card">
              <strong>Activation checklist</strong>
              <ul style={{ color:'#a0aec0', margin:'12px 0 0 18px', lineHeight:1.9 }}>
                <li>Provider identity and ownership verification</li>
                <li>Equipment serial numbers, location and capacity evidence</li>
                <li>Independent proof of hashrate and operational availability</li>
                <li>Customer contract, fees, maintenance and payout terms</li>
                <li>Legal and compliance approval recorded with evidence</li>
              </ul>
              <p style={{ color:'#ffa502', marginTop:'14px', fontSize:'12px' }}>Create, purchase and activation controls are intentionally unavailable until the API, audit trail and verification workflow are implemented.</p>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

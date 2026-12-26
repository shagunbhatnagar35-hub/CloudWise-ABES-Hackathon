import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const initialTraffic = [20,18,15,12,10,12,25,60,90,120,140,130,110,100,120,150,170,130,90,60,40,30,25,20];
const money = n => "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN");
const hour = n => `${String(n).padStart(2,"0")}:00`;

export default function Home() {
  const router = useRouter();
  const [form, setForm] = useState({ name:"College ERP Demo", users:300, storageGB:100, dataOutGB:50, osControl:false, campusData:false, template:"college ERP", traffic:initialTraffic });
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState([]);
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key, value) => setForm(prev => ({...prev, [key]:value}));
  const trafficRows = useMemo(() => (result?.simulator?.scaling || []).map(r => ({
    time: hour(r.hour), Elastic: r.neededInstances, Fixed: result.simulator.fixedPeakInstances,
    Available: r.availableInstances, Requests: r.requestsPerSecond
  })), [result]);

  async function calculate() {
    setLoading(true); setMessage("");
    try {
      const res = await fetch("/api/estimate", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not calculate estimate");
      setResult(data);
    } catch (e) { setMessage(e.message); }
    finally { setLoading(false); }
  }

  async function loadScenarios() {
    try {
      const res = await fetch("/api/scenarios");
      const data = await res.json();
      if (res.ok) setSaved(data.scenarios || []);
    } catch {}
  }
  useEffect(() => { loadScenarios(); }, []);
  useEffect(() => {
    if (router.query.id) {
      fetch(`/api/scenarios/${router.query.id}`).then(r=>r.json()).then(d=>{
        if (d.scenario) { setForm({...d.scenario.workload, name:d.scenario.name}); setResult(d.scenario.result); }
      }).catch(()=>{});
    }
  }, [router.query.id]);

  async function saveScenario() {
    if (!result) return setMessage("Calculate an estimate before saving.");
    try {
      const res = await fetch("/api/scenarios", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:form.name,workload:form,result})});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setMessage("Scenario saved. Share this URL: " + location.origin + "/scenario/" + data.scenario.id);
      await loadScenarios();
    } catch(e) { setMessage(e.message); }
  }

  const compare = saved.filter(s => selected.includes(s.id));
  return <main className="shell">
    <header className="topbar">
      <div><div className="eyebrow">ABES CLOUD HACKATHON 2026 · PROBLEM 2</div><h1>CloudWise<span> ☁</span></h1><p>Cloud service model & cost advisor</p></div>
      <nav><a href="#how">How we decide</a><a href="#saved">Saved scenarios</a></nav>
    </header>

    <section className="hero">
      <div><span className="pill">SMART CLOUD PLANNING</span><h2>Choose the right cloud.<br/><em>Know what it will cost.</em></h2><p>Model your workload, compare five infrastructure choices and understand how elastic scaling responds to traffic.</p></div>
      <div className="heroStats"><div><b>70%</b><span>Target utilisation</span></div><div><b>1 hr</b><span>Scale-up delay</span></div><div><b>30 days</b><span>Cost period</span></div></div>
    </section>

    <section className="section">
      <div className="sectionHead"><div><span className="eyebrow">01 / WORKLOAD</span><h2>Tell us about your workload</h2></div><span className="muted">All prices are simulated in INR</span></div>
      <div className="formGrid">
        <label>Scenario name<input value={form.name} onChange={e=>update("name",e.target.value)} /></label>
        <label>Active users<input type="number" min="1" value={form.users} onChange={e=>update("users",e.target.value)} /></label>
        <label>Storage (GB)<input type="number" min="0" value={form.storageGB} onChange={e=>update("storageGB",e.target.value)} /></label>
        <label>Monthly data out (GB)<input type="number" min="0" value={form.dataOutGB} onChange={e=>update("dataOutGB",e.target.value)} /></label>
        <label>Traffic template<select value={form.template} onChange={e=>update("template",e.target.value)}><option>college ERP</option><option>food delivery</option><option>e-commerce</option><option>custom</option></select></label>
        <label className="check"><input type="checkbox" checked={form.osControl} onChange={e=>update("osControl",e.target.checked)}/> I need OS-level control</label>
        <label className="check"><input type="checkbox" checked={form.campusData} onChange={e=>update("campusData",e.target.checked)}/> Data must stay on campus</label>
      </div>
      <div className="trafficEditor"><div className="sectionHead"><div><h3>24-hour traffic curve</h3><p className="muted">Requests per second. Change values to model your own traffic.</p></div><button className="small secondary" onClick={()=>update("traffic",initialTraffic)}>Reset template</button></div>
        <div className="trafficGrid">{form.traffic.map((v,i)=><label key={i}><span>{hour(i)}</span><input type="number" min="0" value={v} onChange={e=>update("traffic",form.traffic.map((x,j)=>j===i?Number(e.target.value):x))}/></label>)}</div>
      </div>
      <div className="actions"><button onClick={calculate} disabled={loading}>{loading?"Calculating…":"Calculate recommendation →"}</button><button className="secondary" onClick={saveScenario}>Save scenario</button></div>
      {message && <div className="notice">{message}</div>}
    </section>

    {result && <>
      <section className="section results">
        <div className="sectionHead"><div><span className="eyebrow">02 / RECOMMENDATION</span><h2>Your CloudWise recommendation</h2></div><span className="pill green">ESTIMATE READY</span></div>
        <div className="recommendGrid">
          <div className="recommendCard"><span>Service model</span><strong>{result.recommendation.serviceModel}</strong><p>{result.recommendation.reasons[0]}</p></div>
          <div className="recommendCard"><span>Deployment model</span><strong>{result.recommendation.deploymentModel}</strong><p>{result.recommendation.reasons[1]}</p></div>
          <div className="recommendCard"><span>Selected IaaS size</span><strong>{result.selectedIaasSize.toUpperCase()}</strong><p>Chosen from peak traffic using 70% target utilisation.</p></div>
        </div>
        <ul className="reasonList">{result.recommendation.reasons.map((r,i)=><li key={i}>{r}</li>)}</ul>
      </section>

      <section className="section">
        <div className="sectionHead"><div><span className="eyebrow">03 / COST ANALYSIS</span><h2>Monthly cost comparison</h2><p className="muted">30-day estimate · compute, storage and data transfer shown separately</p></div></div>
        <div className="costGrid">{result.costs.map((c,i)=><div className="costCard" key={c.name}><span>{c.name}</span><strong>{money(c.total)}</strong><div className="costBreak"><div><span>Compute</span><b>{money(c.compute)}</b></div><div><span>Storage</span><b>{money(c.storage)}</b></div><div><span>Transfer</span><b>{money(c.transfer)}</b></div></div></div>)}</div>
        <div className="chartCard"><h3>Cost breakdown</h3><ResponsiveContainer width="100%" height={280}><BarChart data={result.costs}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis/><Tooltip formatter={v=>money(v)}/><Legend/><Bar dataKey="compute" stackId="a" fill="#315caa" name="Compute"/><Bar dataKey="storage" stackId="a" fill="#48a6a0" name="Storage"/><Bar dataKey="transfer" stackId="a" fill="#f0b45c" name="Data transfer"/></BarChart></ResponsiveContainer></div>
      </section>

      <section className="section">
        <div className="sectionHead"><div><span className="eyebrow">04 / ELASTICITY</span><h2>Scaling simulator</h2><p className="muted">New capacity requested in an hour becomes available in the next hour.</p></div></div>
        <div className="metricGrid"><div><span>Fixed peak instances</span><b>{result.simulator.fixedPeakInstances}</b></div><div><span>Over-provisioning waste</span><b>{result.simulator.wastePercent.toFixed(1)}%</b></div><div><span>Monthly compute saved</span><b>{money(result.simulator.moneySaved)}</b></div><div><span>SLA breach hours</span><b>{result.simulator.slaBreachHours.length}</b></div></div>
        <div className="chartCard"><h3>Instances needed vs fixed provisioning</h3><ResponsiveContainer width="100%" height={300}><LineChart data={trafficRows}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="time" interval={2}/><YAxis allowDecimals={false}/><Tooltip/><Legend/><Line type="monotone" dataKey="Elastic" stroke="#315caa" strokeWidth={3}/><Line type="monotone" dataKey="Fixed" stroke="#e0a34b" strokeDasharray="5 5" strokeWidth={2}/><Line type="stepAfter" dataKey="Available" stroke="#35a18d" strokeWidth={2}/></LineChart></ResponsiveContainer></div>
        <div className="tableWrap"><table><thead><tr><th>Hour</th><th>Requests/sec</th><th>Instances needed</th><th>Available instances</th><th>Status</th></tr></thead><tbody>{result.simulator.scaling.map(r=><tr key={r.hour}><td>{hour(r.hour)}</td><td>{r.requestsPerSecond}</td><td>{r.neededInstances}</td><td>{r.availableInstances}</td><td><span className={r.breach?"status bad":"status good"}>{r.breach?"SLA breach":"Within capacity"}</span></td></tr>)}</tbody></table></div>
      </section>
    </>}

    <section className="section" id="saved">
      <div className="sectionHead"><div><span className="eyebrow">05 / SCENARIOS</span><h2>Saved scenarios</h2><p className="muted">Select two saved scenarios to compare them side by side.</p></div><button className="small secondary" onClick={loadScenarios}>Refresh list</button></div>
      {saved.length===0?<p className="empty">No saved scenarios yet. Calculate an estimate and save it to get a shareable link.</p>:<div className="savedList">{saved.map(s=><div className="savedItem" key={s.id}><label className="check"><input type="checkbox" checked={selected.includes(s.id)} onChange={e=>setSelected(old=>e.target.checked?(old.length<2?[...old,s.id]:old):old.filter(x=>x!==s.id))}/>{s.name}</label><a href={`/scenario/${s.id}`}>Open scenario ↗</a></div>)}</div>}
      {compare.length===2&&<div className="tableWrap compare"><h3>Scenario comparison</h3><table><thead><tr><th>Metric</th><th>{compare[0].name}</th><th>{compare[1].name}</th></tr></thead><tbody><tr><td>Users</td><td>{compare[0].workload.users}</td><td>{compare[1].workload.users}</td></tr><tr><td>Storage</td><td>{compare[0].workload.storageGB} GB</td><td>{compare[1].workload.storageGB} GB</td></tr><tr><td>Recommended model</td><td>{compare[0].result.recommendation.serviceModel}</td><td>{compare[1].result.recommendation.serviceModel}</td></tr>{compare[0].result.costs.map((c,i)=><tr key={c.name}><td>{c.name}</td><td>{money(c.total)}</td><td>{money(compare[1].result.costs[i].total)}</td></tr>)}</tbody></table></div>}
    </section>

    <section className="section" id="how">
      <div className="sectionHead"><div><span className="eyebrow">06 / TRANSPARENCY</span><h2>How we decide</h2><p className="muted">Every recommendation and cost uses visible rules.</p></div></div>
      <div className="rulesGrid"><article><h3>Service model</h3><p>OS control required → IaaS. Otherwise, 500 or more users → SaaS; below 500 → PaaS. This is a simple project rule, not a universal cloud rule.</p></article><article><h3>Deployment model</h3><p>Campus-only data → Private Cloud. Otherwise → Public Cloud. Hybrid or community cloud can be considered when requirements combine multiple environments or organisations.</p></article><article><h3>Instance calculation</h3><p>Instances = max(1, ceiling(requests/sec ÷ (capacity × 0.70))). IaaS size is selected from Small, Medium and Large based on peak traffic.</p></article><article><h3>Cost assumptions</h3><p>Monthly compute uses 720 hours. Reserved IaaS is 40% cheaper and charged for all 720 hours. Storage = ₹2/GB-month; data out = ₹5/GB.</p></article><article><h3>Elasticity delay</h3><p>Capacity requested in hour h becomes available in hour h+1. The simulator flags an SLA breach if current traffic exceeds the capacity already available.</p></article><article><h3>On-premise</h3><p>Monthly compute = ₹2,40,000 ÷ 36 + ₹3,000 upkeep. Storage and transfer are added using the same rate card.</p></article></div>
    </section>
    <footer><b>CloudWise</b><span>ABES Engineering College · Fundamental Cloud Computing (25VA302)</span><span>All prices are fictional and simulated. No real charges are made.</span></footer>
  </main>;
}

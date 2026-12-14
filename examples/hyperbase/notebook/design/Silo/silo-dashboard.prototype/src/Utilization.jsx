import {useState,useMemo} from 'react'
import {useObject,useFlowData} from './host.js'
import {METRICS,selectSeries,summarize,rangeStart} from './telemetry.js'
import SiloChart from './SiloChart.jsx'
const endDate='2026-06-15', fmt=n=>new Intl.NumberFormat('en',{maximumFractionDigits:1}).format(n)
export default function Utilization({partial=false}){
  const raw=useObject('telemetry','series')??[], projects=useObject('telemetry','projects')??[]
  const workspace=useFlowData('workspace')??{}
  const segment=window.location.pathname.split('/').filter(Boolean).at(-1)
  const alert=segment==='capacity-review'||workspace.name==='capacity-review'
  const [project,setProject]=useState('all'),[range,setRange]=useState(segment==='empty'?'custom':'7'),[start,setStart]=useState(segment==='empty'?'2026-07-01':rangeStart(endDate,7)),[end,setEnd]=useState(segment==='empty'?'2026-07-07':endDate),[variant,setVariant]=useState('area')
  const points=useMemo(()=>selectSeries(raw,project,start,end,alert?1.95:1),[raw,project,start,end,alert])
  const summaries=METRICS.map(metric=>({metric,summary:summarize(points,metric)}))
  function setPreset(value){setRange(value);if(value!=='custom'){setEnd(endDate);setStart(rangeStart(endDate,Number(value)))}}
  const warnings=summaries.filter(({summary})=>summary&&summary.percent>=85)
  if(partial) return <section className="silo-content"><article className="silo-panel"><div className="silo-chart-header"><h2>CPU over time</h2><span className="silo-sub">Last 7 days</span></div><p className="silo-sub">Dashed line: workspace quota</p><SiloChart title="CPU" unit="vCPU" quota={40} data={points.map(p=>({time:p.time,v:p.cpu}))}/></article></section>
  return <section className="silo-content">
    <div className="silo-heading"><div><p className="silo-eyebrow">Infrastructure / Capacity</p><h1>Utilization</h1><p className="silo-sub">Monitor resource usage across your workspace.</p></div><p className="silo-sub">● Sample telemetry · UTC</p></div>
    <div className="silo-controls">
      <label>Project<select aria-label="Project" value={project} onChange={e=>setProject(e.target.value)}>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label>Date range<select aria-label="Date range" value={range} onChange={e=>setPreset(e.target.value)}><option value="1">Last day</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="custom">Custom</option></select></label>
      <label>From<input aria-label="From" type="date" value={start} onChange={e=>{setStart(e.target.value);setRange('custom')}}/></label>
      <label>To<input aria-label="To" type="date" value={end} onChange={e=>{setEnd(e.target.value);setRange('custom')}}/></label>
      <label>Chart type<select aria-label="Chart type" value={variant} onChange={e=>setVariant(e.target.value)}><option value="area">Area</option><option value="line">Line</option><option value="bar">Bar</option></select></label>
      <button onClick={()=>{setProject('all');setPreset('7');setVariant('area')}}>Reset filters</button>
    </div>
    {start>end&&<p role="alert">Start date must be before end date.</p>}
    {warnings.length>0&&<div className="silo-warning" role="status"><strong>Capacity attention required</strong><p className="silo-sub">{warnings.map(({metric})=>metric.label).join(', ')} exceeds 85% of workspace quota. Review the trend before provisioning more resources.</p></div>}
    <div className="silo-kpis">{summaries.map(({metric,summary})=><article className="silo-panel" key={metric.key}><p className="silo-eyebrow">{metric.label} · latest</p><div className="silo-kpi-value">{summary?fmt(summary.percent)+'%':'—'}</div><div className="silo-meter"><span style={{width:Math.min(100,summary?.percent??0)+'%'}}/></div><p className="silo-sub">{summary?fmt(summary.latest):'—'} / {metric.quota} {metric.unit} quota</p><p className="silo-sub">Peak {summary?fmt(summary.peak):'—'} · Avg {summary?fmt(summary.average):'—'}</p></article>)}</div>
    <div className="silo-charts">{summaries.map(({metric,summary})=><article className="silo-panel" key={metric.key}><div className="silo-chart-header"><h2>{metric.label} over time</h2><span className="silo-sub">{summary?fmt(summary.latest):'—'} {metric.unit}</span></div><p className="silo-sub">Dashed line: workspace quota</p><SiloChart title={metric.label} unit={metric.unit} quota={metric.quota} variant={variant} data={points.map(p=>({time:p.time,v:p[metric.key]}))}/></article>)}</div>
  </section>
}

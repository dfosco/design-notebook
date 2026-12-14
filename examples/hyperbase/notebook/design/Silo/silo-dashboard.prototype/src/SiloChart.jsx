import { useId, useState, useRef, useLayoutEffect } from 'react'
const fmt = value => new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(value)
const date = value => new Date(value).toLocaleString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
export default function SiloChart({data=[],unit,quota,variant='area',title}) {
  const uid=useId(), [selected,setSelected]=useState(null)
  const chartRef=useRef(null), [width,setWidth]=useState(600)
  useLayoutEffect(()=>{
    const element=chartRef.current
    if(!element)return
    const resize=()=>setWidth(Math.max(160,Math.floor(element.clientWidth)))
    resize()
    const observer=new ResizeObserver(resize);observer.observe(element)
    return ()=>observer.disconnect()
  },[])
  if(!data.length) return <div ref={chartRef} className="silo-chart"><p role="status">No telemetry in this range. Change the date or project.</p></div>
  const W=width,H=width<420?200:230,L=48,R=14,T=14,B=35, iw=W-L-R, ih=H-T-B
  const max=Math.max(quota??0,...data.map(p=>p.v),1)*1.1
  const x=i=>L+i/Math.max(1,data.length-1)*iw
  const y=v=>T+ih-(v/max)*ih
  const line=data.map((p,i)=>x(i)+','+y(p.v)).join(' ')
  const index=Math.min(data.length-1,selected??data.length-1), point=data[index]
  function move(e){const svg=e.currentTarget, matrix=svg.getScreenCTM();if(!matrix)return;const cursor=svg.createSVGPoint();cursor.x=e.clientX;cursor.y=e.clientY;const at=cursor.matrixTransform(matrix.inverse()).x;setSelected(Math.max(0,Math.min(data.length-1,Math.round((at-L)/iw*(data.length-1)))))}
  return <div ref={chartRef} className="silo-chart">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={uid} onPointerMove={move} onPointerDown={move}>
      <title id={uid}>{title}: {unit} over time</title>
      {[0,1,2,3,4].map(i=><g key={i}><line className="gridline" x1={L} x2={W-R} y1={y(max*i/4)} y2={y(max*i/4)}/><text x={L-7} y={y(max*i/4)+4} textAnchor="end">{fmt(max*i/4)}</text></g>)}
      {quota!=null&&<line x1={L} x2={W-R} y1={y(quota)} y2={y(quota)} stroke="var(--sb-fg-muted)" strokeDasharray="4 4"/>}
      {variant==='area'&&<polygon className="area" points={`${x(0)},${y(0)} ${line} ${x(data.length-1)},${y(0)}`}/>}
      {variant==='bar'?data.map((p,i)=><rect key={p.time} x={x(i)-Math.min(7,iw/data.length*.35)} y={y(p.v)} width={Math.min(14,iw/data.length*.7)} height={Math.max(0,y(0)-y(p.v))} fill="var(--sb-accent)" opacity={i===index?1:.7}/>):<polyline className="series" points={line}/>}
      {[...new Set([0,Math.floor((data.length-1)/2),data.length-1])].map((i,j)=><text key={i} x={x(i)} y={H-10} textAnchor={j===0?'start':i===data.length-1?'end':'middle'}>{new Date(data[i].time).toISOString().slice(5,10)}</text>)}
      <line x1={x(index)} x2={x(index)} y1={T} y2={T+ih} stroke="var(--sb-fg-muted)" strokeDasharray="3 3"/>
      <circle cx={x(index)} cy={y(point.v)} r="4" fill="var(--sb-accent)" stroke="var(--sb-surface)" strokeWidth="2"/>
    </svg>
    <output>{date(point.time)} UTC · <strong>{fmt(point.v)} {unit}</strong></output>
    <input type="range" min="0" max={data.length-1} value={index} onChange={e=>setSelected(Number(e.target.value))} aria-label={`Inspect ${title} data point`}/>
  </div>
}

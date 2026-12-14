export const METRICS = [{key:'cpu',label:'CPU',unit:'vCPU',quota:40},{key:'memory',label:'Memory',unit:'GiB',quota:400},{key:'storage',label:'Storage',unit:'TiB',quota:8}];
export function selectSeries(records, project, start, end, multiplier = 1) {
  const lower=Date.parse(start+'T00:00:00Z'), upper=Date.parse(end+'T23:59:59Z');
  if(!Number.isFinite(lower)||!Number.isFinite(upper)||lower>upper) return [];
  const byTime=new Map();
  for(const record of records ?? []) {
    const time=Date.parse(record.time);
    if(!Number.isFinite(time)||time<lower||time>upper||(project!=='all'&&record.project!==project)) continue;
    const point=byTime.get(record.time)??{time:record.time,cpu:0,memory:0,storage:0};
    for(const {key} of METRICS) point[key]+=Number(record[key]??0)*multiplier;
    byTime.set(record.time,point);
  }
  return [...byTime.values()].sort((a,b)=>a.time.localeCompare(b.time));
}
export function summarize(points, metric) {
  if(!points.length) return null;
  const values=points.map(point=>point[metric.key]);
  return {latest:values.at(-1),average:values.reduce((a,b)=>a+b,0)/values.length,peak:Math.max(...values),percent:100*values.at(-1)/metric.quota};
}
export function rangeStart(end, days) {
  const date=new Date(end+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()-days+1);
  return date.toISOString().slice(0,10);
}

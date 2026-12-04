const palette=['#4f9bff','#22d1df','#6bda9c','#be7aff','#ff61a6','#ffad57'];
const circumference=2*Math.PI*67;

export function renderDashboardCharts(data){
  const progress=data.dashboard.progress;
  const plans=data.plans||[];
  const total=progress.reduce((sum,item)=>sum+item.approved_km,0);
  const maxPossible=data.dashboard.package.length_km*progress.length;
  const percent=maxPossible?Math.round(total/maxPossible*100):0;
  const rows=progress.map((item,i)=>{
    const y=39+i*34;
    const plan=plans.filter(p=>p.layer===item.layer).reduce((sum,p)=>sum+Number(p.planned_km||0),0);
    const width=Math.max(0,Math.min(item.approved_km/data.dashboard.package.length_km*480,480));
    const planX=160+Math.max(0,Math.min(plan/data.dashboard.package.length_km*480,480));
    return `<text class="svg-label" x="0" y="${y+13}">${item.layer}</text><rect class="svg-track" x="160" y="${y}" width="480" height="16" rx="8"/><rect x="160" y="${y}" width="${width}" height="16" rx="8" fill="${palette[i]}"/><line class="svg-plan" x1="${planX}" y1="${y-4}" x2="${planX}" y2="${y+20}"/><text class="svg-value" x="685" y="${y+13}">${item.approved_km.toFixed(1)}</text>`;
  }).join('');
  const axis=[0,5,10,15,20].map(v=>{const x=160+v/20*480;return `<line class="svg-grid" x1="${x}" y1="25" x2="${x}" y2="244"/><text class="svg-axis" x="${x}" y="258" text-anchor="middle">${v} km</text>`;}).join('');
  let offset=0;
  const rings=progress.map((item,i)=>{
    if(!total||item.approved_km<=0)return '';
    const len=item.approved_km/total*circumference;
    const current=offset;offset+=len;
    return `<circle cx="110" cy="110" r="67" fill="none" stroke="${palette[i]}" stroke-width="19" stroke-dasharray="${len} ${circumference-len}" stroke-dashoffset="${-current}" transform="rotate(-90 110 110)"/>`;
  }).join('');
  const legend=progress.map((item,i)=>`<div class="donut-legend-row"><i style="--layer-color:${palette[i]}"></i><span>${item.layer}</span><b>${item.approved_km.toFixed(1)} km</b></div>`).join('');
  return `<div class="chart-grid"><article class="chart-panel chart-bars"><div class="chart-head"><div><p class="eyebrow">DELIVERY / LAYER</p><h2>Planned vs approved</h2></div><div class="chart-keys"><span><i class="key-actual"></i>Approved</span><span><i class="key-plan"></i>Plan</span></div></div><svg class="bar-svg" viewBox="0 0 700 270" role="img" aria-label="Approved and planned kilometres for each layer">${axis}${rows}</svg><div class="chart-foot"><span>Chainage union; overlapping approvals counted once</span><span>Corridor ${data.dashboard.package.length_km} km</span></div></article><article class="chart-panel chart-donut"><div class="chart-head"><div><p class="eyebrow">APPROVED WORK MIX</p><h2>Layer completion</h2></div><span class="live-pill"><i></i>LIVE</span></div><div class="donut-content"><div class="donut-visual"><svg viewBox="0 0 220 220" role="img" aria-label="${percent}% total layer work approved"><circle cx="110" cy="110" r="67" fill="none" stroke="var(--chart-track)" stroke-width="19"/>${rings}<text class="donut-number" x="110" y="106" text-anchor="middle">${percent}%</text><text class="donut-unit" x="110" y="129" text-anchor="middle">LAYER-KM</text></svg></div><div class="donut-legend">${legend}</div></div><div class="chart-foot"><span>${total.toFixed(1)} km approved across all layers</span><span>${maxPossible.toFixed(0)} km max</span></div></article></div>`;
}

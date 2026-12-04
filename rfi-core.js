export const LAYERS=['Embankment','Subgrade','GSB','WMM','DBM','BC'];
export const OPEN_STATUSES=['draft','submitted','scheduled','inspected'];
export const formatChainage=meters=>`${Math.floor(meters/1000)}+${String(meters%1000).padStart(3,'0')}`;

export function parseChainage(value){
  if(Number.isInteger(value))return value;
  const raw=String(value??'').trim();
  if(/^\d+$/.test(raw))return Number(raw);
  const m=raw.match(/^(\d{1,2})\+(\d{1,3})$/);if(!m)return NaN;
  const km=Number(m[1]),metres=Number(m[2]);if(metres>999)return NaN;return km*1000+metres;
}

export function mergeIntervals(spans){
  const sorted=spans.map(s=>Array.isArray(s)?s:[s.from_m,s.to_m]).filter(([a,b])=>Number.isFinite(a)&&Number.isFinite(b)&&b>a).sort((a,b)=>a[0]-b[0]);
  const merged=[];for(const [a,b] of sorted){const last=merged.at(-1);if(last&&a<=last[1])last[1]=Math.max(last[1],b);else merged.push([a,b]);}return merged;
}

export function missingIntervals(spans,from,to){
  let cursor=from;const gaps=[];for(const [a,b] of mergeIntervals(spans)){if(b<=cursor)continue;if(a>cursor)gaps.push([cursor,Math.min(a,to)]);cursor=Math.max(cursor,b);if(cursor>=to)break;}if(cursor<to)gaps.push([cursor,to]);return gaps.filter(([a,b])=>b>a);
}

export function intervalsOverlap(a1,a2,b1,b2){return a1<b2&&b1<a2;}
export function isVariantDLengthValid(from,to,approvedSpans){
  if(to-from>=100)return true;const merged=mergeIntervals(approvedSpans);
  return merged.some((left,i)=>left[1]===from&&merged[i+1]?.[0]===to&&to-from<100);
}
export function unionLength(spans){return mergeIntervals(spans).reduce((n,[a,b])=>n+b-a,0);}
export function subtractIntervals(from,to,covered){
  const missing=missingIntervals(covered,from,to);return missing;
}

const TRANSITIONS={
 contractor:{draft:['submitted']},
 engineer:{submitted:['scheduled'],scheduled:['inspected'],inspected:['approved','rejected']},
 admin:{draft:['submitted'],submitted:['scheduled'],scheduled:['inspected'],inspected:['approved','rejected']},
};
export function canTransition(role,current,next){return (TRANSITIONS[role]?.[current]||[]).includes(next);}

export function layerBelow(layer){const i=LAYERS.indexOf(layer);return i>0?LAYERS[i-1]:null;}

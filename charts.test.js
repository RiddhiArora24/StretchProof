import test from 'node:test';
import assert from 'node:assert/strict';
import {renderDashboardCharts} from './charts.js';

const data={dashboard:{package:{id:'PKG-1',name:'NH-48 · Package 1',length_km:20},progress:[
  {layer:'Embankment',approved_km:20,spans:[]},
  {layer:'Subgrade',approved_km:20,spans:[]},
  {layer:'GSB',approved_km:19.8,spans:[]},
  {layer:'WMM',approved_km:0.3,spans:[]},
  {layer:'DBM',approved_km:0,spans:[]},
  {layer:'BC',approved_km:0,spans:[]},
]},plans:[
  {month:'2026-12',layer:'Embankment',planned_km:20},
  {month:'2026-12',layer:'WMM',planned_km:3},
]};

test('charts reflect the live layer progress and plan data',()=>{
  const html=renderDashboardCharts(data);
  assert.match(html,/Planned vs approved/);
  assert.match(html,/Approved and planned kilometres for each layer/);
  assert.match(html,/50% total layer work approved/);
  assert.match(html,/WMM/);
  assert.match(html,/60\.1 km approved across all layers/);
  assert.doesNotMatch(html,/NaN|undefined/);
});

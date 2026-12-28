export const columns=['date','entity','metric','previous','current','approval','set'];
const median=a=>{const b=[...a].sort((x,y)=>x-y),m=Math.floor(b.length/2);return b.length%2?b[m]:(b[m-1]+b[m])/2};
export function parseCSV(text){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"')quoted=false;else field+=c}else if(c==='"'&&field==='')quoted=true;else if(c===','){row.push(field);field=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field=''}else field+=c}
 if(quoted)throw Error('CSV contains an unclosed quote.');
 row.push(field);if(row.some(x=>x.trim()))rows.push(row);
 if(!rows.length)throw Error('CSV is empty.');
 const header=rows.shift().map(x=>x.trim().replace(/^\uFEFF/,'').toLowerCase());
 if(columns.some(c=>!header.includes(c)))throw Error('Required columns: '+columns.join(', '));
 if(!rows.length)throw Error('Add at least one record.');
 if(rows.length>10000)throw Error('Use a CSV with no more than 10,000 records.');
 return rows.map((r,i)=>{
  if(r.length!==header.length)throw Error('Row '+(i+2)+' has an incorrect number of columns.');
  const o=Object.fromEntries(columns.map(c=>[c,r[header.indexOf(c)].trim()]));
  if(!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||Number.isNaN(Date.parse(o.date))||new Date(o.date+'T00:00:00Z').toISOString().slice(0,10)!==o.date)throw Error('Invalid date on row '+(i+2)+'. Use YYYY-MM-DD.');
  if(!o.entity||!o.metric||!o.previous||!o.current)throw Error('Missing entity, metric or value on row '+(i+2)+'.');
  o.approval=o.approval.toLowerCase();o.set=o.set.toLowerCase();
  if(!['approved','unapproved','unknown'].includes(o.approval))throw Error('Invalid approval on row '+(i+2)+'.');
  if(!['baseline','review'].includes(o.set))throw Error('Invalid set on row '+(i+2)+'.');
  return o;
 });
}
const num=v=>v!==''&&Number.isFinite(Number(v));
export const delta=r=>num(r.previous)&&num(r.current)?Number(r.current)-Number(r.previous):null;
export const changed=r=>delta(r)!==null?Math.abs(delta(r))>1e-9:r.previous!==r.current;
export function audit(rows,{threshold=3.5,cutoff='',minScale=0.1}={}){
 const groups=new Map();
 for(const r of rows){if(r.set!=='baseline'||r.approval!=='approved'||delta(r)===null)continue; if(!groups.has(r.metric))groups.set(r.metric,[]);groups.get(r.metric).push(delta(r))}
 const models=new Map([...groups].filter(([m,a])=>a.length>=5).map(([m,a])=>{const center=median(a),mad=median(a.map(v=>Math.abs(v-center)));return[m,{n:a.length,center,mad,scale:Math.max(1.4826*mad,minScale)}]}));
 const findings=rows.filter(r=>r.set==='review').map((r,i)=>{
 const model=models.get(r.metric),d=delta(r),z=model&&d!==null?Math.abs(d-model.center)/model.scale:null, reasons=[];
 if(changed(r)&&r.approval==='unapproved')reasons.push({code:'Unapproved change',severity:3,detail:'The imported record explicitly marks this change as unapproved.'});
 if(changed(r)&&r.approval==='unknown')reasons.push({code:'Approval missing',severity:2,detail:'The approval status is unknown. Verify the change log.'});
 if(changed(r)&&cutoff&&r.date>cutoff)reasons.push({code:'After cutoff',severity:2,detail:'Change was recorded after the selected policy cutoff ('+cutoff+').'});
 if(z!==null&&z>=threshold)reasons.push({code:'Statistical outlier',severity:z>=threshold*2?3:2,detail:'Absolute robust anomaly score '+z.toFixed(2)+' exceeds the review threshold '+threshold+'.'});
 return {...r,id:i+1,delta:d,z,model,reasons,severity:Math.max(0,...reasons.map(x=>x.severity)),note:z===null?'No fitted numerical model for this metric; policy checks still apply.':'Compared with '+model.n+' approved baseline changes.'};
 });
 return {models,findings,baseline:rows.filter(r=>r.set==='baseline').length,review:findings.length,flagged:findings.filter(r=>r.severity>0).length,high:findings.filter(r=>r.severity===3).length};
}
export function csv(rows,cols){return [cols.join(','),...rows.map(r=>cols.map(k=>{let s=String(r[k]??'');if(typeof r[k]!=='number'&&/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(','))].join('\r\n')}
export const DEMO=[...[-.5,0,.25,-.25,.5,.1,-.1,.3,-.3,0].map((d,i)=>({date:'2026-11-'+String(i+1).padStart(2,'0'),entity:'Baseline account '+(i+1),metric:'Scoring adjustment',previous:'150',current:(150+d).toFixed(2),approval:'approved',set:'baseline'})),
 ...[-1,0,0,1,0,-1,1,0].map((d,i)=>({date:'2026-11-'+String(i+11).padStart(2,'0'),entity:'Baseline rule '+(i+1),metric:'Bonus points',previous:'2',current:String(2+d),approval:'approved',set:'baseline'})),
 ...[
 ['2026-12-04','Account A','Scoring adjustment','152','152.2','approved'],
 ['2026-12-06','Account B','Scoring adjustment','143','143.3','approved'],
 ['2026-12-10','Account C','Scoring adjustment','166.4','166.4','approved'],
 ['2026-12-12','Account D','Scoring adjustment','165.45','166.95','approved'],
 ['2026-12-14','Scoring configuration','Bonus points','1','0','unknown'],
 ['2026-12-14','Account E','Scoring adjustment','151','158','unapproved'],
 ['2026-12-15','Rule configuration','Tiebreaker','Points scored','Head-to-head','unknown'],
 ['2026-12-08','Rule configuration','Bonus points','2','3','approved']
 ].map(([date,entity,metric,previous,current,approval])=>({date,entity,metric,previous,current,approval,set:'review'}))];

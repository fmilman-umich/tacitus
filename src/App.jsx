import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, AreaChart, Area } from "recharts";

const C = {
  navy:"#F0F4FA",navyMid:"#FFFFFF",navyLt:"#FFFFFF",blue:"#1A56DB",blueLt:"#3B82F6",
  teal:"#0694A2",pass:"#057A55",warn:"#D97706",fail:"#DC2626",
  ink:"#111827",inkMid:"#4B5563",inkDim:"#9CA3AF",border:"#E5E7EB",
  glass:"rgba(0,0,0,0.02)",glassHi:"rgba(0,0,0,0.04)",
};

const BATCHES = [
  {id:1,lot:"NJB-2024-017",molecule:"mAb-072",phase:"Phase II",type:"GMP",start:"May 1",end:"May 17",status:"released",titer:3.9,viability:96.4,deviations:0,cqaPass:5,cqaTotal:5,confidence:97.8},
  {id:2,lot:"NJB-2024-016",molecule:"mAb-072",phase:"Phase II",type:"GMP",start:"Apr 9",end:"Apr 25",status:"released",titer:3.8,viability:95.1,deviations:0,cqaPass:5,cqaTotal:5,confidence:98.2},
  {id:3,lot:"NJB-2024-015",molecule:"ADC-019",phase:"Tech Transfer",type:"Engineering",start:"Mar 20",end:"Apr 5",status:"deviation_closed",titer:3.1,viability:91.2,deviations:1,cqaPass:4,cqaTotal:5,confidence:94.1},
  {id:4,lot:"NJB-2024-014",molecule:"mAb-072",phase:"Phase II",type:"GMP",start:"Mar 2",end:"Mar 18",status:"released",titer:3.6,viability:94.8,deviations:0,cqaPass:5,cqaTotal:5,confidence:96.5},
  {id:5,lot:"NJB-2024-013",molecule:"mAb-031",phase:"PPQ",type:"PPQ",start:"Feb 12",end:"Feb 28",status:"released",titer:3.5,viability:95.9,deviations:0,cqaPass:5,cqaTotal:5,confidence:97.1},
];

const TITER_TREND = [
  {lot:"013",titer:3.5},{lot:"014",titer:3.6},{lot:"015",titer:3.1},{lot:"016",titer:3.8},{lot:"017",titer:3.9},
];

const CPP = [
  {param:"Temperature",unit:"°C",sp:37.0,lo:36.5,hi:37.5,mean:37.08,std:0.12,min:36.7,max:37.4,excursions:0,phase:"Growth",status:"pass"},
  {param:"pH",unit:"",sp:7.00,lo:6.80,hi:7.20,mean:7.03,std:0.04,min:6.92,max:7.14,excursions:0,phase:"Growth",status:"pass"},
  {param:"Dissolved O₂",unit:"%",sp:30,lo:25,hi:45,mean:31.4,std:1.8,min:26.2,max:38.9,excursions:0,phase:"Growth",status:"pass"},
  {param:"Agitation",unit:"rpm",sp:150,lo:130,hi:170,mean:149,std:3.2,min:142,max:157,excursions:0,phase:"Growth",status:"pass"},
  {param:"CO₂ Overlay",unit:"%",sp:5.0,lo:4.0,hi:6.5,mean:5.12,std:0.21,min:4.6,max:5.8,excursions:0,phase:"Growth",status:"pass"},
  {param:"Glucose Feed",unit:"g/L",sp:3.0,lo:2.5,hi:4.0,mean:3.08,std:0.18,min:2.7,max:3.6,excursions:0,phase:"Feeding",status:"pass"},
  {param:"Viable Cell Density",unit:"×10⁶/mL",sp:null,lo:8.0,hi:25.0,mean:17.4,std:2.1,min:9.2,max:22.8,excursions:0,phase:"Harvest",status:"pass"},
];

const CQA = [
  {attr:"Titer",value:3.9,lo:2.5,hi:null,unit:"g/L",method:"Protein A HPLC",pass:true},
  {attr:"Purity (SEC-HPLC)",value:98.6,lo:95.0,hi:null,unit:"%",method:"SEC-HPLC",pass:true},
  {attr:"Aggregation",value:0.6,lo:null,hi:2.0,unit:"%",method:"SEC-HPLC",pass:true},
  {attr:"HCP",value:38,lo:null,hi:100,unit:"ppm",method:"CHO HCP ELISA",pass:true},
  {attr:"Potency (EC₅₀)",value:103,lo:80,hi:120,unit:"%",method:"Cell-Based Assay",pass:true},
  {attr:"Glycosylation G0F",value:34.2,lo:28.0,hi:42.0,unit:"%",method:"N-Glycan HILIC",pass:true},
];

const EM_DATA = [
  {suite:"Suite A ISO 7",viable:2,action:10,alert:5,date:"May 15"},
  {suite:"Suite A ISO 5",viable:0,action:1,alert:0,date:"May 15"},
  {suite:"Suite B ISO 7",viable:3,action:10,alert:5,date:"May 14"},
  {suite:"Corridor Grade C",viable:8,action:50,alert:25,date:"May 14"},
];

const DEV = {
  occurred:"Mar 28, 2024 — Day 9, Exponential Phase",
  description:"pH dropped to 6.74 during overnight period, below setpoint lower limit of 6.80. Duration: 47 minutes. Operator bolus correction applied.",
  rootCause:"CO₂ sparge rate set too high following shift change. Procedure updated to require dual verification on gas flow settings during handoff.",
  corrective:"SOP-MFG-044 revised. Re-training completed for all operators. Additional pH monitoring frequency during overnight shifts.",
  disposition:"Use as is — All CQAs within specification. Purity 97.8% (spec ≥95%), Potency 98% (spec 80–120%). No adverse CQA impact.",
};

const Pill = ({label,color,bg,dot}) => (
  <span style={{display:"inline-flex",alignItems:"center",gap:5,background:bg,color,fontSize:11,fontWeight:600,padding:"3px 9px",borderRadius:20,letterSpacing:"0.02em",whiteSpace:"nowrap"}}>
    {dot && <span style={{width:5,height:5,borderRadius:"50%",background:color,flexShrink:0}}/>}
    {label}
  </span>
);

const statusPill = (s) => ({
  released:<Pill label="Released" color={C.pass} bg="rgba(15,195,115,0.12)" dot/>,
  deviation_closed:<Pill label="Deviation Closed" color={C.warn} bg="rgba(245,158,11,0.12)" dot/>,
  in_progress:<Pill label="In Progress" color={C.blue} bg="rgba(30,111,217,0.12)" dot/>,
}[s]||<Pill label={s} color={C.inkMid} bg={C.glass} dot/>);

const Card = ({children,style={}}) => (
  <div style={{background:"#FFFFFF",border:`1px solid ${C.border}`,borderRadius:10,padding:"16px 18px",boxShadow:"0 1px 3px rgba(0,0,0,0.06)",...style}}>
    {children}
  </div>
);

const Label = ({children}) => (
  <div style={{fontSize:10,fontWeight:600,color:C.inkDim,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>
    {children}
  </div>
);

const RangeBar = ({lo,hi,sp,mean}) => {
  const pad=(hi-lo)*0.15, mn=lo-pad, mx=hi+pad, r=mx-mn;
  const pct=v=>((v-mn)/r*100).toFixed(1)+"%";
  return (
    <div style={{position:"relative",height:6,background:"#E5E7EB",borderRadius:3,width:110}}>
      <div style={{position:"absolute",left:pct(lo),width:`${(hi-lo)/r*100}%`,height:"100%",background:"rgba(30,111,217,0.2)",borderRadius:3}}/>
      {sp!=null&&<div style={{position:"absolute",left:pct(sp),width:2,height:"100%",background:C.inkDim,borderRadius:1}}/>}
      <div style={{position:"absolute",left:`calc(${pct(mean)} - 4px)`,top:-2,width:10,height:10,borderRadius:"50%",background:C.pass,border:`2px solid #FFFFFF`,zIndex:2}}/>
    </div>
  );
};

const ChartTip = ({active,payload,label}) => {
  if(!active||!payload?.length) return null;
  return (
    <div style={{background:C.navyMid,border:`1px solid ${C.border}`,borderRadius:6,padding:"8px 12px",fontSize:12,color:C.ink}}>
      <div style={{color:C.inkMid,marginBottom:4}}>Lot {label}</div>
      {payload.map((p,i)=><div key={i} style={{color:p.color}}>{p.name}: {p.value} g/L</div>)}
    </div>
  );
};

export default function TacitusDemo() {
  const [tab,setTab] = useState("overview");
  const [sel,setSel] = useState(BATCHES[0]);
  const [showDev,setShowDev] = useState(false);

  const tabSty = (id) => ({
    padding:"10px 20px",fontSize:13,fontWeight:tab===id?600:400,
    color:tab===id?C.blue:C.inkMid,background:"transparent",border:"none",
    borderBottom:tab===id?`2px solid ${C.blue}`:"2px solid transparent",
    cursor:"pointer",transition:"all 0.15s",letterSpacing:"0.01em",
  });

  return (
    <div style={{fontFamily:"'IBM Plex Sans','DM Sans',system-ui,sans-serif",background:"#F0F4FA",minHeight:"100vh",color:C.ink}}>

      {/* Nav */}
      <div style={{background:"#0F2040",borderBottom:`1px solid #1E3A5F`,padding:"0 28px",display:"flex",alignItems:"center",justifyContent:"space-between",height:54}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect width="22" height="22" rx="5" fill={C.blue}/>
              <circle cx="11" cy="11" r="5" stroke="white" strokeWidth="1.5" fill="none"/>
              <circle cx="11" cy="11" r="1.5" fill="white"/>
            </svg>
            <span style={{color:"#FFFFFF",fontWeight:700,fontSize:15,letterSpacing:"-0.02em"}}>tacitus</span>
          </div>
          <span style={{width:1,height:16,background:"rgba(255,255,255,0.15)"}}/>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:26,height:26,borderRadius:6,background:"rgba(255,255,255,0.15)",border:`1px solid rgba(255,255,255,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:"#FFFFFF"}}>NJB</div>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:"#FFFFFF",lineHeight:1.2}}>NJ Bio Inc.</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.55)",letterSpacing:"0.04em"}}>SPONSOR DATA PORTAL</div>
            </div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,0.55)"}}><span style={{color:"rgba(255,255,255,0.75)"}}>Logged in as </span>Priya Sharma · Merck KGaA CMC</div>
          <div style={{width:30,height:30,borderRadius:"50%",background:"rgba(255,255,255,0.15)",border:`1px solid rgba(255,255,255,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#FFFFFF",fontWeight:700}}>PS</div>
        </div>
      </div>

      {/* Ingestion banner */}
      <div style={{background:"rgba(6,148,162,0.06)",borderBottom:`1px solid rgba(6,148,162,0.18)`,padding:"7px 28px",display:"flex",alignItems:"center",gap:10,fontSize:11}}>
        <div style={{width:6,height:6,borderRadius:"50%",background:C.teal,boxShadow:`0 0 6px ${C.teal}`}}/>
        <span style={{color:C.teal,fontWeight:600}}>Latest ingestion:</span>
        <span style={{color:C.inkMid}}>Batch record NJB-2024-017 received via email · May 18, 2024 09:14 EST · Tacitus AI extraction · Confidence 97.8% · Reviewed J. Martinez QA</span>
        <span style={{marginLeft:"auto",color:C.inkDim}}>1 CDMO connected · 17 batches indexed</span>
      </div>

      <div style={{padding:"22px 28px",maxWidth:1240,margin:"0 auto"}}>

        {/* Metrics */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:18}}>
          {[
            {label:"Active programs",value:"2",sub:"mAb-072 · ADC-019",color:C.ink},
            {label:"Batches released",value:"14 / 15",sub:"1 deviation closed",color:C.pass},
            {label:"Avg titer (YTD)",value:"3.7 g/L",sub:"↑ 0.4 vs prior 5 lots",color:C.blue},
            {label:"Open deviations",value:"0",sub:"Last closed Apr 8",color:C.pass},
            {label:"Avg AI confidence",value:"97.1%",sub:"Last 5 batch extractions",color:C.teal},
          ].map(m=>(
            <Card key={m.label}>
              <Label>{m.label}</Label>
              <div style={{fontSize:26,fontWeight:700,color:m.color,letterSpacing:"-0.02em",lineHeight:1}}>{m.value}</div>
              <div style={{fontSize:11,color:C.inkDim,marginTop:5}}>{m.sub}</div>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <div style={{display:"flex",gap:0,borderBottom:`1px solid ${C.border}`,marginBottom:18,background:"#FFFFFF"}}>
          {[["overview","Overview"],["batches","Batch Records"],["cpp","CPP Analysis"],["cqa","CQA Results"],["em","Env. Monitoring"]].map(([id,label])=>(
            <button key={id} style={tabSty(id)} onClick={()=>setTab(id)}>{label}</button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab==="overview" && (
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                <div>
                  <div style={{fontSize:13,fontWeight:600,marginBottom:2}}>Titer trend — all programs YTD</div>
                  <div style={{fontSize:11,color:C.inkDim}}>NJ Bio Inc. · lots 013–017</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={TITER_TREND} margin={{top:5,right:10,bottom:5,left:0}}>
                  <defs>
                    <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={C.blue} stopOpacity={0.25}/>
                      <stop offset="100%" stopColor={C.blue} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                  <XAxis dataKey="lot" tick={{fontSize:11,fill:C.inkDim}} tickLine={false} axisLine={false} tickFormatter={v=>"Lot "+v}/>
                  <YAxis domain={[2,4.5]} tick={{fontSize:11,fill:C.inkDim}} tickLine={false} axisLine={false} width={28}/>
                  <Tooltip content={<ChartTip/>}/>
                  <ReferenceLine y={2.5} stroke={C.fail} strokeDasharray="4 2" strokeOpacity={0.6} label={{value:"Spec min",position:"right",fontSize:10,fill:C.fail,fillOpacity:0.7}}/>
                  <Area type="monotone" dataKey="titer" name="Titer" stroke={C.blue} strokeWidth={2.5} fill="url(#tg)" dot={{fill:C.blue,r:4,strokeWidth:2,stroke:C.navyLt}} activeDot={{r:6}}/>
                </AreaChart>
              </ResponsiveContainer>
              <div style={{marginTop:10,padding:"8px 12px",background:"rgba(15,195,115,0.08)",border:`1px solid rgba(15,195,115,0.15)`,borderRadius:6,fontSize:11,color:C.pass}}>
                <strong>Positive trend — </strong>Lot 017 at 3.9 g/L, highest to date. All lots ≥56% above spec minimum.
              </div>
            </Card>

            <Card>
              <div style={{fontSize:13,fontWeight:600,marginBottom:14}}>Recent batch activity</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {BATCHES.map(b=>(
                  <div key={b.id} onClick={()=>{setSel(b);setTab("cpp");}}
                    style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",background:C.glass,border:`1px solid ${C.border}`,borderRadius:8,cursor:"pointer"}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.glassHi}
                    onMouseLeave={e=>e.currentTarget.style.background=C.glass}
                  >
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:600,color:C.blue,fontFamily:"monospace"}}>{b.lot}</div>
                      <div style={{fontSize:11,color:C.inkDim,marginTop:2}}>{b.molecule} · {b.phase} · {b.start}–{b.end}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:13,fontWeight:600,color:b.titer>=3.5?C.pass:b.titer>=2.5?C.warn:C.fail}}>{b.titer} g/L</div>
                      <div style={{fontSize:10,color:C.inkDim,marginTop:2}}>conf. {b.confidence}%</div>
                    </div>
                    <div style={{minWidth:110,textAlign:"right"}}>{statusPill(b.status)}</div>
                  </div>
                ))}
              </div>
            </Card>

            <Card style={{gridColumn:"1 / -1"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <div>
                  <div style={{fontSize:13,fontWeight:600}}>CPP snapshot — {BATCHES[0].lot} (latest released)</div>
                  <div style={{fontSize:11,color:C.inkDim,marginTop:2}}>Extracted from executed batch record · All parameters within setpoint range</div>
                </div>
                <Pill label="All 7 CPPs in range" color={C.pass} bg="rgba(15,195,115,0.12)" dot/>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
                {CPP.slice(0,4).map(c=>(
                  <div key={c.param} style={{padding:"10px 12px",background:C.glass,border:`1px solid ${C.border}`,borderRadius:7}}>
                    <div style={{fontSize:10,color:C.inkDim,marginBottom:6,textTransform:"uppercase",letterSpacing:"0.08em"}}>{c.param}</div>
                    <div style={{fontSize:18,fontWeight:700,color:C.pass,marginBottom:4}}>{c.mean}{c.unit}</div>
                    <div style={{fontSize:10,color:C.inkDim,marginBottom:6}}>SP {c.sp}{c.unit} · [{c.lo}–{c.hi}]</div>
                    <RangeBar {...c}/>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* BATCH RECORDS */}
        {tab==="batches" && (
          <Card style={{padding:0,overflow:"hidden"}}>
            <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:13,fontWeight:600}}>All batch records — NJ Bio Inc.</div>
              <div style={{fontSize:11,color:C.inkDim}}>Click any row to view CPP detail</div>
            </div>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
              <thead>
                <tr style={{borderBottom:`1px solid ${C.border}`}}>
                  {["Lot Number","Molecule","Phase","Type","Run Dates","Titer","Viability","CQA","Deviations","AI Conf.","Status",""].map(h=>(
                    <th key={h} style={{textAlign:"left",padding:"9px 14px",fontSize:10,fontWeight:600,color:C.inkDim,textTransform:"uppercase",letterSpacing:"0.07em",whiteSpace:"nowrap"}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BATCHES.map((b,i)=>(
                  <tr key={b.id} onClick={()=>{setSel(b);setTab("cpp");}}
                    style={{borderBottom:`1px solid ${C.border}`,cursor:"pointer",background:i%2===0?"transparent":C.glass}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.glassHi}
                    onMouseLeave={e=>e.currentTarget.style.background=i%2===0?"transparent":C.glass}
                  >
                    <td style={{padding:"10px 14px",fontFamily:"monospace",fontSize:12,fontWeight:600,color:C.blue}}>{b.lot}</td>
                    <td style={{padding:"10px 14px"}}>{b.molecule}</td>
                    <td style={{padding:"10px 14px",color:C.inkMid,fontSize:12}}>{b.phase}</td>
                    <td style={{padding:"10px 14px"}}><Pill label={b.type} color={C.inkMid} bg={C.glass}/></td>
                    <td style={{padding:"10px 14px",color:C.inkMid,fontSize:12}}>{b.start}–{b.end}</td>
                    <td style={{padding:"10px 14px",fontWeight:600,color:b.titer>=3.5?C.pass:b.titer>=2.5?C.warn:C.fail}}>{b.titer} g/L</td>
                    <td style={{padding:"10px 14px",color:b.viability>=95?C.pass:C.warn}}>{b.viability}%</td>
                    <td style={{padding:"10px 14px"}}><span style={{color:b.cqaPass===b.cqaTotal?C.pass:C.warn,fontWeight:600}}>{b.cqaPass}/{b.cqaTotal}</span></td>
                    <td style={{padding:"10px 14px"}}>
                      {b.deviations===0
                        ?<span style={{color:C.inkDim,fontSize:11}}>None</span>
                        :<span onClick={e=>{e.stopPropagation();setSel(b);setShowDev(true);setTab("cpp");}} style={{color:C.warn,fontWeight:600,cursor:"pointer",textDecoration:"underline"}}>{b.deviations} minor</span>}
                    </td>
                    <td style={{padding:"10px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <div style={{width:44,height:3,background:C.border,borderRadius:2}}>
                          <div style={{width:`${b.confidence}%`,height:"100%",background:b.confidence>=95?C.pass:C.warn,borderRadius:2}}/>
                        </div>
                        <span style={{fontSize:11,color:C.inkMid}}>{b.confidence}%</span>
                      </div>
                    </td>
                    <td style={{padding:"10px 14px"}}>{statusPill(b.status)}</td>
                    <td style={{padding:"10px 14px",color:C.blue,fontSize:12}}>CPPs →</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{padding:"10px 18px",borderTop:`1px solid ${C.border}`,fontSize:11,color:C.inkDim}}>
              Ingested via email attachment · Tacitus AI extraction · Source PDFs available for all released lots
            </div>
          </Card>
        )}

        {/* CPP ANALYSIS */}
        {tab==="cpp" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {BATCHES.map(b=>(
                <button key={b.id} onClick={()=>{setSel(b);setShowDev(false);}}
                  style={{padding:"7px 14px",fontSize:12,fontWeight:sel.id===b.id?600:400,color:sel.id===b.id?C.ink:C.inkMid,background:sel.id===b.id?C.navyLt:"transparent",border:`1px solid ${sel.id===b.id?C.border:"transparent"}`,borderRadius:6,cursor:"pointer",fontFamily:"monospace"}}>
                  {b.lot}
                </button>
              ))}
            </div>

            {sel.deviations>0 && (
              <div style={{padding:"12px 16px",background:"rgba(245,158,11,0.08)",border:`1px solid rgba(245,158,11,0.25)`,borderRadius:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <span style={{color:C.warn,fontWeight:600,fontSize:13}}>⚠ 1 minor deviation — </span>
                  <span style={{color:C.inkMid,fontSize:13}}>pH excursion Day 9 exponential phase. Root cause identified. No CQA impact demonstrated.</span>
                </div>
                <button onClick={()=>setShowDev(!showDev)} style={{padding:"5px 12px",fontSize:11,color:C.warn,background:"rgba(245,158,11,0.12)",border:`1px solid rgba(245,158,11,0.25)`,borderRadius:5,cursor:"pointer"}}>
                  {showDev?"Hide detail":"View detail"}
                </button>
              </div>
            )}

            {showDev && sel.deviations>0 && (
              <Card style={{border:`1px solid rgba(245,158,11,0.2)`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                  <div style={{fontSize:13,fontWeight:600}}>Deviation record — {sel.lot}</div>
                  <div style={{display:"flex",gap:8}}>
                    <Pill label="Minor" color={C.warn} bg="rgba(245,158,11,0.12)"/>
                    <Pill label="Closed Apr 8, 2024" color={C.pass} bg="rgba(15,195,115,0.12)"/>
                  </div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                  {[["Occurred",DEV.occurred],["Description",DEV.description],["Root cause",DEV.rootCause],["Corrective action",DEV.corrective]].map(([k,v])=>(
                    <div key={k}>
                      <div style={{fontSize:10,color:C.inkDim,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>{k}</div>
                      <div style={{fontSize:12,color:C.inkMid,lineHeight:1.6}}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{marginTop:14,padding:"10px 14px",background:"rgba(15,195,115,0.07)",border:`1px solid rgba(15,195,115,0.15)`,borderRadius:6,fontSize:12,color:C.pass}}>
                  <strong>Disposition: </strong>{DEV.disposition}
                </div>
              </Card>
            )}

            <Card style={{padding:0,overflow:"hidden"}}>
              <div style={{padding:"12px 18px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <span style={{fontSize:13,fontWeight:600}}>CPP Summary — </span>
                  <span style={{fontSize:13,color:C.blue,fontFamily:"monospace"}}>{sel.lot}</span>
                </div>
                <div style={{fontSize:11,color:C.inkDim}}>Tacitus AI · Conf. {sel.confidence}% · Reviewed J. Martinez QA</div>
              </div>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                <thead>
                  <tr style={{borderBottom:`1px solid ${C.border}`}}>
                    {["Parameter","Phase","Setpoint","Range","Mean Actual","Std Dev","Min / Max","Excursions","Viz","Status"].map(h=>(
                      <th key={h} style={{textAlign:"left",padding:"9px 14px",fontSize:10,fontWeight:600,color:C.inkDim,textTransform:"uppercase",letterSpacing:"0.07em",whiteSpace:"nowrap"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CPP.map((c,i)=>(
                    <tr key={c.param} style={{borderBottom:`1px solid ${C.border}`,background:i%2===0?"transparent":C.glass}}>
                      <td style={{padding:"10px 14px",fontWeight:600,color:C.ink}}>{c.param}</td>
                      <td style={{padding:"10px 14px"}}><Pill label={c.phase} color={C.inkMid} bg={C.glass}/></td>
                      <td style={{padding:"10px 14px",fontFamily:"monospace",fontSize:12}}>{c.sp??"-"}{c.unit}</td>
                      <td style={{padding:"10px 14px",color:C.inkDim,fontFamily:"monospace",fontSize:11}}>[{c.lo}–{c.hi}{c.unit}]</td>
                      <td style={{padding:"10px 14px",fontWeight:700,color:C.pass,fontFamily:"monospace"}}>{c.mean}{c.unit}</td>
                      <td style={{padding:"10px 14px",color:C.inkMid,fontFamily:"monospace",fontSize:11}}>±{c.std}</td>
                      <td style={{padding:"10px 14px",color:C.inkDim,fontFamily:"monospace",fontSize:11}}>{c.min}/{c.max}</td>
                      <td style={{padding:"10px 14px",textAlign:"center",color:c.excursions===0?C.inkDim:C.warn,fontWeight:c.excursions>0?600:400}}>{c.excursions}</td>
                      <td style={{padding:"10px 14px"}}><RangeBar {...c}/></td>
                      <td style={{padding:"10px 14px"}}><Pill label={c.status==="pass"?"✓ In range":"⚠ Excursion"} color={c.status==="pass"?C.pass:C.warn} bg={c.status==="pass"?"rgba(15,195,115,0.1)":"rgba(245,158,11,0.1)"}/></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{padding:"10px 18px",borderTop:`1px solid ${C.border}`,fontSize:11,color:C.inkDim,display:"flex",justifyContent:"space-between"}}>
                <span>Source: Executed batch record {sel.lot} · Ingested {sel.end}, 2024</span>
                <span style={{color:C.blue,cursor:"pointer"}}>View source PDF →</span>
              </div>
            </Card>
          </div>
        )}

        {/* CQA RESULTS */}
        {tab==="cqa" && (
          <div style={{display:"grid",gridTemplateColumns:"3fr 2fr",gap:14}}>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <Card style={{padding:0,overflow:"hidden"}}>
                <div style={{padding:"12px 18px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <div style={{fontSize:13,fontWeight:600}}>CQA Release Results — {BATCHES[0].lot}</div>
                    <div style={{fontSize:11,color:C.inkDim,marginTop:2}}>Certificate of Analysis · Issued NJ Bio QU · May 20, 2024</div>
                  </div>
                  <Pill label="All 6 pass" color={C.pass} bg="rgba(15,195,115,0.12)" dot/>
                </div>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                  <thead>
                    <tr style={{borderBottom:`1px solid ${C.border}`}}>
                      {["Attribute","Result","Specification","Method","Status"].map(h=>(
                        <th key={h} style={{textAlign:"left",padding:"9px 14px",fontSize:10,fontWeight:600,color:C.inkDim,textTransform:"uppercase",letterSpacing:"0.07em"}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CQA.map((c,i)=>(
                      <tr key={c.attr} style={{borderBottom:`1px solid ${C.border}`,background:i%2===0?"transparent":C.glass}}>
                        <td style={{padding:"10px 14px",fontWeight:600,color:C.ink}}>{c.attr}</td>
                        <td style={{padding:"10px 14px",fontWeight:700,color:c.pass?C.pass:C.fail,fontFamily:"monospace"}}>{c.value} {c.unit}</td>
                        <td style={{padding:"10px 14px",color:C.inkDim,fontFamily:"monospace",fontSize:11}}>
                          {c.lo?`≥${c.lo}`:""}{c.lo&&c.hi?" · ":""}{c.hi?`≤${c.hi}`:""} {c.unit}
                        </td>
                        <td style={{padding:"10px 14px",fontSize:11,color:C.inkDim}}>{c.method}</td>
                        <td style={{padding:"10px 14px"}}><Pill label={c.pass?"✓ Pass":"✗ Fail"} color={c.pass?C.pass:C.fail} bg={c.pass?"rgba(15,195,115,0.1)":"rgba(239,68,68,0.1)"}/></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>

            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <Card>
                <Label>Specification headroom</Label>
                <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:8}}>
                  {CQA.map(c=>{
                    const pct = c.hi ? Math.min(c.value/c.hi*100,100) : c.lo ? Math.min((c.value/c.lo-1)*50+50,100) : 70;
                    return (
                      <div key={c.attr} style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{fontSize:11,color:C.inkMid,minWidth:100,flexShrink:0}}>{c.attr}</div>
                        <div style={{flex:1,height:4,background:C.border,borderRadius:2}}>
                          <div style={{width:`${pct}%`,height:"100%",background:C.pass,borderRadius:2,opacity:0.7}}/>
                        </div>
                        <div style={{fontSize:11,color:C.pass,fontFamily:"monospace",minWidth:52,textAlign:"right"}}>{c.value} {c.unit}</div>
                      </div>
                    );
                  })}
                </div>
              </Card>
              <Card>
                <Label>Deviation — CQA linkage</Label>
                <div style={{marginTop:8,padding:"10px 12px",background:"rgba(15,195,115,0.07)",border:`1px solid rgba(15,195,115,0.15)`,borderRadius:6,fontSize:12,color:C.pass,lineHeight:1.6}}>
                  Minor pH deviation (Lot 015) cross-referenced against all release CQAs. All attributes within specification. No adverse CQA impact confirmed.
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ENV MONITORING */}
        {tab==="em" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <Card style={{padding:0,overflow:"hidden"}}>
              <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.border}`}}>
                <div style={{fontSize:13,fontWeight:600}}>Environmental monitoring — NJ Bio Inc. — Week of May 13</div>
                <div style={{fontSize:11,color:C.inkDim,marginTop:2}}>Viable air sampling · All suites supporting active programs</div>
              </div>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                <thead>
                  <tr style={{borderBottom:`1px solid ${C.border}`}}>
                    {["Suite / Grade","Sample date","Viable count (CFU/m³)","Alert limit","Action limit","Result"].map(h=>(
                      <th key={h} style={{textAlign:"left",padding:"9px 14px",fontSize:10,fontWeight:600,color:C.inkDim,textTransform:"uppercase",letterSpacing:"0.07em"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {EM_DATA.map((r,i)=>(
                    <tr key={r.suite} style={{borderBottom:`1px solid ${C.border}`,background:i%2===0?"transparent":C.glass}}>
                      <td style={{padding:"10px 14px",fontWeight:600,color:C.ink}}>{r.suite}</td>
                      <td style={{padding:"10px 14px",color:C.inkMid,fontSize:12}}>{r.date}</td>
                      <td style={{padding:"10px 14px",fontFamily:"monospace",fontWeight:600,color:r.viable===0?C.inkMid:r.viable<=r.alert?C.pass:r.viable<=r.action?C.warn:C.fail}}>{r.viable}</td>
                      <td style={{padding:"10px 14px",color:C.inkDim,fontFamily:"monospace",fontSize:11}}>{r.alert}</td>
                      <td style={{padding:"10px 14px",color:C.inkDim,fontFamily:"monospace",fontSize:11}}>{r.action}</td>
                      <td style={{padding:"10px 14px"}}><Pill label="✓ Pass" color={C.pass} bg="rgba(15,195,115,0.1)"/></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <Card>
              <Label>Why this data is in your portal</Label>
              <div style={{fontSize:12,color:C.inkMid,lineHeight:1.7,marginTop:4}}>
                Environmental monitoring is included as Tier 1 visibility — available before and during your program to demonstrate that NJ Bio's manufacturing environment remains in a qualified state of control. All suites supporting your mAb-072 program have maintained passing EM results for 18 consecutive months. This data is available for inclusion in your BLA Section 3.2.S.2.4.
              </div>
            </Card>
          </div>
        )}

        {/* Footer */}
        <div style={{marginTop:20,display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:11,color:C.inkDim,borderTop:`1px solid ${C.border}`,paddingTop:14}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <svg width="14" height="14" viewBox="0 0 22 22" fill="none">
              <rect width="22" height="22" rx="5" fill={C.blue} fillOpacity={0.8}/>
              <circle cx="11" cy="11" r="5" stroke="white" strokeWidth="1.5" fill="none" strokeOpacity={0.9}/>
              <circle cx="11" cy="11" r="1.5" fill="white" fillOpacity={0.9}/>
            </svg>
            <span>Tacitus · NJ Bio Inc. Sponsor Portal · Powered by Tacitus AI · Data current May 23, 2024</span>
          </div>
          <span>1 CDMO · 17 batches indexed · 97.1% avg extraction confidence</span>
        </div>

      </div>
    </div>
  );
}

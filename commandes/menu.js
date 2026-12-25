import{menmacmd as b,commands as C}from"../lib/menmacmd.js";import{runtime as x,fwdChannelContext as R}from"../lib/fonctions.js";import{getThemeUrl as q,buildThemeMedia as N,getDefaultThemeUrl as y}from"../lib/themeHelper.js";import E from"../config.js";import e from"../lib/styleHelper.js";import{trd as c}from"../lib/i18n.js";function L(i){const a=`categories.${i}`,d=c(a);return d&&d!==a?d:String(i||"Autres").replace(/[-_]/g," ").replace(/\b\w/g,m=>m.toUpperCase())}const F=E.DEV,A=E.NOM_BOT;b({name:c("menu.name"),alias:["m","commands"],classe:"outils",react:"\u{1F4D1}",desc:c("menu.desc")},async(i,a,d)=>{const{pseudo:m,prefixe:p,arg:g,ms:u}=d,T=a.config||E,M=x(process.uptime()),f=await q(),w=await N(f),t=R(T),o={};C.forEach(s=>{o[s.classe]||(o[s.classe]=[]),o[s.classe].push(s.name)});const l=Object.keys(o).sort((s,r)=>s.localeCompare(r,void 0,{sensitivity:"base"}));if(g[0]&&!isNaN(g[0])){const s=parseInt(g[0])-1;if(s>=0&&s<l.length){const r=l[s],I=L(r),B=o[r].sort();let h=e.TOP(I.toUpperCase())+`
`;for(const O of B)h+=e.BRANCH(`${e.FANCY(O)}`)+`
`;h+=e.BTM+e.FOOTER;try{return await a.sendMessage(i,{...w,caption:h,contextInfo:t},{quoted:u})}catch{try{const $=await N(y());return await a.sendMessage(i,{...$,caption:h,contextInfo:t},{quoted:u})}catch{return await a.sendMessage(i,{text:h,contextInfo:t},{quoted:u})}}}}let n=e.TOP(A)+`
`;n+=e.LINE(`${c("menu.salut",{pseudo:e.FANCY(m)})}`)+`
`,n+=e.LINE(`${c("menu.uptime",{uptime:M})}`)+`
`,n+=e.LINE(`${c("menu.total",{count:C.length})}`)+`
`+e.INTER()+`
`,n+=e.LINE(`${c("menu.choose")}`)+`
`+e.INTER()+`
`,l.forEach((s,r)=>{const I=L(s);n+=e.BRANCH(`${r+1}- ${e.FANCY(I.toUpperCase())}`)+`
`}),n+=e.INTER()+`
`,n+=e.LINE(`${c("menu.usage",{prefixe:p})}`)+`
`,n+=e.LINE(`${c("menu.usage2",{prefixe:p})}`)+`
`,n+=e.LINE(e.FANCY(`${c("menu.dev",{dev:F})}`))+`
`,n+=e.BTM+e.FOOTER;try{await a.sendMessage(i,{...w,caption:n,contextInfo:t},{quoted:u})}catch{try{const r=await N(y());await a.sendMessage(i,{...r,caption:n,contextInfo:t},{quoted:u})}catch{await a.sendMessage(i,{text:n,contextInfo:t},{quoted:u})}}}),b({name:c("allmenu.name")||"allmenu",alias:["menuall"],classe:"outils",react:"\u{1F4C1}",desc:c("menu.allmenu_desc")},async(i,a,d)=>{const{pseudo:m,ms:p}=d,g=a.config||E,u=await q(),T=await N(u),M=R(g),f={};C.forEach(o=>{f[o.classe]||(f[o.classe]=[]),f[o.classe].push(o.name)});const w=Object.keys(f).sort();let t=e.TOP(A)+`
`;t+=e.LINE(`${c("menu.salut",{pseudo:m})}`)+`
`,t+=e.LINE(`${c("menu.total",{count:C.length})}`)+`
`+e.BTM+`

`;for(const o of w){const l=L(o);t+=e.TOP(l.toUpperCase())+`
`;const n=f[o].sort();for(const s of n)t+=e.BRANCH(`${e.FANCY(s)}`)+`
`;t+=e.BTM+`

`}t+=e.FOOTER;try{await a.sendMessage(i,{...T,caption:t,contextInfo:M},{quoted:p})}catch{try{const l=await N(y());await a.sendMessage(i,{...l,caption:t,contextInfo:M},{quoted:p})}catch{await a.sendMessage(i,{text:t,contextInfo:M},{quoted:p})}}});

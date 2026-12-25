import{menmacmd as S}from"../lib/menmacmd.js";import{getAntiDeleteStatus as p,setAntiDeleteStatus as m}from"../Database/antidelete.js";import e from"../lib/styleHelper.js";import{trd as r}from"../lib/i18n.js";S({name:r("antidelete.name"),alias:["antidel"],classe:"owner",react:"\u{1F5D1}\uFE0F",desc:r("antidelete.desc")},async(u,T,f)=>{const{arg:E,repondre:l,verif_Gp:d,verif_Admin:N,is_Owner:g,dev_id:A,prefixe:t}=f,s=E.join("").toLowerCase(),I=["non","off","pm","gc","group","status","all","gc-org","gc-pm"],L=["on","gc-org","gc-pm","off","non"];if(!s){const o=await p("global");let n=e.TOP(r("antidelete.title"))+`
`;if(n+=e.LINE(`\u{1F30D} *Configuration Globale :* ${o.toUpperCase()}
`),d){const c=await p(u),v=c?c.toUpperCase():"NON";n+=e.LINE(`\u{1F465} *Configuration du Groupe :* ${v}
`),n+=e.INTER()+`
`,n+=e.LINE(`\u{1F539} *Commandes pour ce groupe :*
`),n+=e.LINE(`\u25FD \`${t}antidelete on 
 ou gc-org\` Activer dans 
 ce groupe (alerte ici)
 
`),n+=e.LINE(`\u25FD \`${t}antidelete gc-pm\` : 
 Activer dans ce 
 groupe (alerte en PV)
 
`),n+=e.LINE(`\u25FD \`${t}antidelete off\` : 
 D\xE9sactiver dans ce groupe
 
`)}return n+=e.INTER()+`
`,n+=e.LINE(`\u{1F539} *Commandes globales :*
 
`),n+=e.LINE(`\u25FD \`${t}antidelete all\` : 
 Partout
 
`),n+=e.LINE(`\u25FD \`${t}antidelete pm\` : 
 PV seulement
 
`),n+=e.LINE(`\u25FD \`${t}antidelete gc\` : 
 Groupes (alerte en PV)
 
`),n+=e.LINE(`\u25FD \`${t}antidelete gc-org\` : 
 Groupes (alerte dans le groupe)
 
`),n+=e.LINE(`\u25FD \`${t}antidelete status\` : 
 Statuts seulement
 
`),n+=e.LINE(`\u25FD \`${t}antidelete non\` : 
 D\xE9sactiver globalement
 
`),n+=e.BTM+e.GENERATED_BY,l(n)}if(d&&L.includes(s)){if(!N&&!g)return l(r("misc.admin"));let o;["on","gc-org"].includes(s)?o="gc-org":["gc-pm"].includes(s)?o="gc-pm":o="non",await m(o,u);const n=o!=="non";let c=e.STATUS(`AntiDelete (${o})`,"\u{1F5D1}\uFE0F",n);return l(c)}const a=s.split(",").filter(Boolean);if(!(a.length>0&&a.every(o=>I.includes(o))))return l(`\u274C Option invalide. Tapez \`${t}antidelete\` sans argument pour voir les options.`);if(!A&&!g)return l(r("misc.owner"));let i;a.includes("non")||a.includes("off")?i="non":a.includes("all")?i="all":i=a.join(","),await m(i,"global");const $=i!=="non";l(e.STATUS(`AntiDelete Global (${i})`,"\u{1F5D1}\uFE0F",$))});

import{menmacmd as x}from"../lib/menmacmd.js";import{getAntiDeleteStatus as d,setAntiDeleteStatus as f}from"../Database/antidelete.js";import{sendOptionButtonsOrReply as _}from"../lib/ui/interactive.js";import t from"../lib/styleHelper.js";import{trd as a}from"../lib/i18n.js";x({name:a("antidelete.name"),alias:["antidel"],classe:"owner",react:"\u{1F5D1}\uFE0F",desc:a("antidelete.desc")},async(c,y,$)=>{const{arg:E,repondre:s,verif_Gp:r,verif_Admin:N,is_Owner:g,dev_id:b,prefixe:e,ms:A}=$,p=E.join("").toLowerCase(),G=["non","off","pm","gc","group","status","all","gc-org","gc-pm"],v=["on","gc-org","gc-pm","off","non"];if(!p){const i=await d("global");let n=t.TOP(a("antidelete.title"))+`
`;if(n+=t.LINE(`\u{1F30D} *Configuration Globale :* ${i.toUpperCase()}
`),r){const m=await d(c),T=m?m.toUpperCase():"NON";n+=t.LINE(`\u{1F465} *Configuration du Groupe :* ${T}
`),n+=t.INTER()+`
`,n+=t.LINE(`\u{1F539} *Commandes pour ce groupe :*
`),n+=t.LINE(`\u25FD \`${e}antidelete on 
 ou gc-org\` Activer dans 
 ce groupe (alerte ici)
 
`),n+=t.LINE(`\u25FD \`${e}antidelete gc-pm\` : 
 Activer dans ce 
 groupe (alerte en PV)
 
`),n+=t.LINE(`\u25FD \`${e}antidelete off\` : 
 D\xE9sactiver dans ce groupe
 
`)}n+=t.INTER()+`
`,n+=t.LINE(`\u{1F539} *Commandes globales :*
 
`),n+=t.LINE(`\u25FD \`${e}antidelete all\` : 
 Partout
 
`),n+=t.LINE(`\u25FD \`${e}antidelete pm\` : 
 PV seulement
 
`),n+=t.LINE(`\u25FD \`${e}antidelete gc\` : 
 Groupes (alerte en PV)
 
`),n+=t.LINE(`\u25FD \`${e}antidelete gc-org\` : 
 Groupes (alerte dans le groupe)
 
`),n+=t.LINE(`\u25FD \`${e}antidelete status\` : 
 Statuts seulement
 
`),n+=t.LINE(`\u25FD \`${e}antidelete non\` : 
 D\xE9sactiver globalement
 
`),n+=t.BTM+t.GENERATED_BY;const u=r?(await d(c)||"non").toUpperCase():null,L=r?[{type:"quick_reply",text:"\u2705 Activer (ici)",id:`${e}antidelete on`},{type:"quick_reply",text:"\u{1F4E9} Alerte en PV",id:`${e}antidelete gc-pm`},{type:"quick_reply",text:"\u274C D\xE9sactiver",id:`${e}antidelete off`},{type:"quick_reply",text:"\u{1F30D} Tout",id:`${e}antidelete all`},{type:"quick_reply",text:"\u{1F6AB} Global Off",id:`${e}antidelete non`}]:[{type:"quick_reply",text:"\u{1F30D} Partout",id:`${e}antidelete all`},{type:"quick_reply",text:"\u{1F4E9} PV seul",id:`${e}antidelete pm`},{type:"quick_reply",text:"\u{1F465} Groupes (PV)",id:`${e}antidelete gc`},{type:"quick_reply",text:"\u{1F465} Groupes (ici)",id:`${e}antidelete gc-org`},{type:"quick_reply",text:"\u{1F7E2} Statuts",id:`${e}antidelete status`},{type:"quick_reply",text:"\u274C D\xE9sactiver",id:`${e}antidelete non`}],S=r?`Global : *${i.toUpperCase()}*
Groupe : *${u}*
Choisis une option :`:`Global : *${i.toUpperCase()}*
Choisis une option :`;return _(y,c,{title:a("antidelete.title"),body:S,buttons:L,fallbackText:n,quoted:A})}if(r&&v.includes(p)){if(!N&&!g)return s(a("misc.admin"));let i;["on","gc-org"].includes(p)?i="gc-org":["gc-pm"].includes(p)?i="gc-pm":i="non",await f(i,c);const n=i!=="non";let u=t.STATUS(`AntiDelete (${i})`,"\u{1F5D1}\uFE0F",n);return s(u)}const l=p.split(",").filter(Boolean);if(!(l.length>0&&l.every(i=>G.includes(i))))return s(`\u274C Option invalide. Tapez \`${e}antidelete\` sans argument pour voir les options.`);if(!b&&!g)return s(a("misc.owner"));let o;l.includes("non")||l.includes("off")?o="non":l.includes("all")?o="all":o=l.join(","),await f(o,"global");const I=o!=="non";s(t.STATUS(`AntiDelete Global (${o})`,"\u{1F5D1}\uFE0F",I))});

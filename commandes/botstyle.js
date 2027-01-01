import{menmacmd as $}from"../lib/menmacmd.js";import{sendOptionButtonsOrReply as I}from"../lib/ui/interactive.js";import t,{listStyles as L,getStyle as N}from"../lib/styleHelper.js";$({name:"botstyle",alias:["stylbot","setstyle"],classe:"owner",react:"\u{1F3A8}",desc:"Changer le style visuel global du bot (affecte toutes les commandes)."},async(m,r,{arg:l,prefixe:a,repondre:c,is_Owner:E,ms:y})=>{if(!E)return c("\u26D4 Commande r\xE9serv\xE9e au propri\xE9taire.");const i=L();if(!l[0]||l[0].toLowerCase()==="list"){let n=t.TOP("\u{1F3A8} STYLES BOT")+`
`;n+=t.LINE(`Style actif : *${t.getActiveId()}*
`),n+=t.INTER()+`
`,i.forEach(s=>{const d=s.id===t.getActiveId()?" \u2190 actif":"";n+=t.LINE(`*${s.id}* \u2014 ${s.name}${d}
`)}),n+=t.INTER()+`
`,n+=t.LINE(`Usage : \`${a}botstyle <1-${i.length}>\`
`),n+=t.BTM+t.FOOTER;const u=i.slice(0,10).map(s=>({type:"quick_reply",text:`${s.id} - ${s.name}`.slice(0,20),id:`${a}botstyle ${s.id}`}));return I(r,m,{title:"\u{1F3A8} STYLES BOT",body:`Style actif : *${t.getActiveId()}*
Choisis un style ci-dessous :`,fallbackText:n,quoted:y,buttons:u})}const o=String(l[0]).trim();if(!i.some(n=>n.id===o))return c(t.TOP("\u274C ERREUR")+`
`+t.LINE(`Style *${o}* introuvable.
`)+t.LINE(`Choisissez entre *1* et *${i.length}*.
`)+t.LINE(`Tapez \`${a}botstyle list\` pour voir les styles.
`)+t.BTM);const e=N(o),T=e.TOP(`Aper\xE7u \u2014 ${e.name}`)+`
`+e.LINE("Ligne exemple")+`
`+e.LINE("Autre info")+`
`+e.INTER()+`
`+e.BRANCH("commande1")+`
`+e.BRANCH("commande2")+`
`+e.BTM;await t.setActiveStyle(o),c(t.TOP(`\u2705 STYLE ${o} ACTIV\xC9`)+`
`+t.LINE(`*${e.name}* est maintenant actif partout !
`)+t.BTM+`

*Aper\xE7u :*

`+T+t.GENERATED_BY)});

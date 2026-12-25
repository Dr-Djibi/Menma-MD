import{menmacmd as T}from"../lib/menmacmd.js";import e,{listStyles as y,getStyle as I}from"../lib/styleHelper.js";T({name:"botstyle",alias:["stylbot","setstyle"],classe:"owner",react:"\u{1F3A8}",desc:"Changer le style visuel global du bot (affecte toutes les commandes)."},async(N,L,{arg:a,prefixe:m,repondre:i,is_Owner:c})=>{if(!c)return i("\u26D4 Commande r\xE9serv\xE9e au propri\xE9taire.");const o=y();if(!a[0]||a[0].toLowerCase()==="list"){let n=e.TOP("\u{1F3A8} STYLES BOT")+`
`;return n+=e.LINE(`Style actif : *${e.getActiveId()}*
`),n+=e.INTER()+`
`,o.forEach(l=>{const E=l.id===e.getActiveId()?" \u2190 actif":"";n+=e.LINE(`*${l.id}* \u2014 ${l.name}${E}
`)}),n+=e.INTER()+`
`,n+=e.LINE(`Usage : \`${m}botstyle <1-${o.length}>\`
`),n+=e.BTM+e.FOOTER,i(n)}const s=String(a[0]).trim();if(!o.some(n=>n.id===s))return i(e.TOP("\u274C ERREUR")+`
`+e.LINE(`Style *${s}* introuvable.
`)+e.LINE(`Choisissez entre *1* et *${o.length}*.
`)+e.LINE(`Tapez \`${m}botstyle list\` pour voir les styles.
`)+e.BTM);const t=I(s),r=t.TOP(`Aper\xE7u \u2014 ${t.name}`)+`
`+t.LINE("Ligne exemple")+`
`+t.LINE("Autre info")+`
`+t.INTER()+`
`+t.BRANCH("commande1")+`
`+t.BRANCH("commande2")+`
`+t.BTM;await e.setActiveStyle(s),i(e.TOP(`\u2705 STYLE ${s} ACTIV\xC9`)+`
`+e.LINE(`*${t.name}* est maintenant actif partout !
`)+e.BTM+`

*Aper\xE7u :*

`+r+e.GENERATED_BY)});

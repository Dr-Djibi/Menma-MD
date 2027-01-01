import{menmacmd as r}from"../lib/menmacmd.js";import{sendOptionButtonsOrReply as b}from"../lib/ui/interactive.js";import{addPublicCmd as E,delPublicCmd as L,getAllPublicCmds as N}from"../Database/public_cmd.js";import*as I from"../lib/menmacmd.js";import e from"../lib/styleHelper.js";import{trd as d}from"../lib/i18n.js";r({name:d("public_cmd.set_name")||"setpublic_cmd",alias:["addpublic","publiccmd"],classe:"owner",react:"\u{1F513}",desc:d("public_cmd.set_desc")},async(u,o,{repondre:a,is_Owner:n,arg:t,prefixe:c})=>{if(!n)return a("\u274C R\xE9serv\xE9 au propri\xE9taire du bot.");const m=t[0]?.toLowerCase();return m?I.commands.find(i=>i.name===m||i.alias&&i.alias.includes(m))?(await E(m),a(e.TOP("\u{1F513} PUBLIC CMD")+`
`+e.LINE(`\u2705 La commande \xAB ${c}${m} \xBB est maintenant publique.
`)+e.INTER()+`
`+e.LINE(`Elle sera accessible \xE0 tous, m\xEAme en mode priv\xE9.
`)+e.BTM)):a(`\u274C La commande \xAB ${m} \xBB n'existe pas.`):a(`\u274C Usage : ${c}setpublic_cmd <nom_commande>`)}),r({name:"delpublic_cmd",alias:["rmpublic","unpublic"],classe:"owner",react:"\u{1F512}",desc:"Retirer une commande de la liste publique"},async(u,o,{repondre:a,is_Owner:n,arg:t,prefixe:c})=>{if(!n)return a("\u274C R\xE9serv\xE9 au propri\xE9taire du bot.");const m=t[0]?.toLowerCase();return m?(await L(m),a(e.TOP("\u{1F512} PUBLIC CMD")+`
`+e.LINE(`\u2705 La commande \xAB ${c}${m} \xBB n'est plus publique.
`)+e.INTER()+`
`+e.LINE(`En mode priv\xE9, seuls les owners/sudo y auront acc\xE8s.
`)+e.BTM)):a(`\u274C Usage : ${c}delpublic_cmd <nom_commande>`)}),r({name:"getpublic_cmd",alias:["listpublic","publiclist"],classe:"owner",react:"\u{1F4CB}",desc:"Afficher toutes les commandes publiques"},async(u,o,{repondre:a,is_Owner:n,prefixe:t,ms:c})=>{if(!n)return a("\u274C R\xE9serv\xE9 au propri\xE9taire du bot.");const m=await N();if(!m||m.length===0)return a(e.TOP("\u{1F4CB} PUBLIC CMD")+`
`+e.LINE(`Aucune commande publique configur\xE9e.
`)+e.INTER()+`
`+e.LINE(`Utilisez ${t}setpublic_cmd <commande> pour en ajouter.
`)+e.BTM);let s=e.TOP("\u{1F4CB} COMMANDES PUBLIQUES")+`
`;m.forEach((l,p)=>{s+=e.LINE(`${p+1}. ${t}${l.cmdName}
`)}),s+=e.INTER()+`
`,s+=e.LINE(`Total : ${m.length} commande(s)
`),s+=e.BTM;const i=m.slice(0,8).map(l=>({type:"quick_reply",text:`\u{1F512} ${l.cmdName}`.slice(0,20),id:`${t}delpublic_cmd ${l.cmdName}`}));return b(o,u,{title:"\u{1F4CB} COMMANDES PUBLIQUES",body:s,fallbackText:s,quoted:c,buttons:i})});

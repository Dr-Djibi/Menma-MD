import{menmacmd as C,commands as u}from"../lib/menmacmd.js";import{sendOptionButtonsOrReply as L}from"../lib/ui/interactive.js";import n from"../lib/styleHelper.js";import{trd as s}from"../lib/i18n.js";import E from"../config.js";const b=E.NOM_BOT;C({name:s("help.name"),alias:["h","aide"],classe:"outils",react:"\u2753",desc:s("help.desc")},async(h,f,g)=>{const{arg:c,repondre:$,prefixe:r,ms:_}=g;if(c[0]&&!c[0].startsWith("cat=")){const t=c[0].toLowerCase(),a=u.find(l=>l.name.toLowerCase()===t||l.alias&&l.alias.map(e=>e.toLowerCase()).includes(t));if(a){const l=s(`categories.${a.classe}`)||a.classe;let e=n.TOP(s("help.detail_title",{cmd:a.name.toUpperCase()}))+`
`;return e+=n.LINE(`${s("help.label_cmd")} : ${n.FANCY(a.name)}
`),e+=n.LINE(`${s("help.label_cat")} : ${l}
`),e+=n.LINE(`${s("help.label_desc")} : ${a.desc}
`),e+=n.LINE(`${s("help.label_alias")} : ${a.alias&&a.alias.length>0?a.alias.join(", "):"aucun"}
`),e+=n.LINE(`${s("help.label_react")} : ${a.react||"aucune"}
`),e+=n.INTER()+`
`,e+=n.LINE(`${s("help.usage",{prefixe:r,cmd:a.name,usage:a.usage||""})}
`),e+=n.BTM+n.FOOTER,L(f,h,{title:`INFO : ${a.name.toUpperCase()}`,body:e,fallbackText:e,quoted:_,buttons:[{type:"quick_reply",text:`\u{1F4C2} ${l}`.slice(0,20),id:`${r}menu ${a.classe}`},{type:"quick_reply",text:"\u{1F4D1} Menu",id:`${r}menu`},{type:"quick_reply",text:"\u{1F4C1} Tout voir",id:`${r}allmenu`}]})}}const i={};u.forEach(t=>{i[t.classe]||(i[t.classe]=[]),i[t.classe].push(t)});const d=Object.keys(i).sort();let o=`\u2728 *${b.toUpperCase()} HELP* \u2728

`;o+=`\u{1F4DD} *${s("help.total",{count:u.length})}*

`;let p=d;if(c[0]&&c[0].startsWith("cat=")){const t=c[0].slice(4).toLowerCase();if(p=d.filter(a=>a.toLowerCase()===t),p.length===0)return $(s("help.cat_not_found",{cat:t}))}for(const t of p){const a=s(`categories.${t}`)||t;o+=`\u2501\u2501\u2501\u2501\u2501\u3014 *${a.toUpperCase()}* \u3015\u2501\u2501\u2501\u2501\u2501
`;const l=i[t].sort((e,m)=>e.name.localeCompare(m.name));for(const e of l){const m=e.alias&&e.alias.length>0?e.alias.join(", "):"aucun";o+=`\u22C4 *${r}${e.name}*
`,o+=`  \u21B3 _Alias :_ ${m}
`,o+=`  \u21B3 _Description :_ ${e.desc||"..."}

`}o+=`
`}o+=`
${n.FOOTER}`,$(o)});

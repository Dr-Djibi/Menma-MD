import{menmacmd as i}from"../lib/menmacmd.js";import e from"../config.js";import{trd as a}from"../lib/i18n.js";i({name:"jid",classe:"core",react:"\u{1F194}",desc:a("dm.desc_jid")},async(n,t,{repondre:d,auteur_Message:s,verif_Gp:c})=>{d(c?a("dm.jid_group",{groupJid:n,userJid:s}):a("dm.jid_user",{userJid:s}))}),i({name:"botjid",classe:"core",react:"\u{1F916}",desc:a("dm.desc_botjid")},async(n,t,{repondre:d,id_Bot:s})=>{d(a("dm.botjid",{botJid:s}))}),i({name:"owner",alias:["proprio"],classe:"core",react:"\u{1F451}",desc:a("dm.desc_owner")},async(n,t,{repondre:d,ms:s})=>{const c=(Array.isArray(e.OWNER)?e.OWNER[0]:e.OWNER||"").replace(/\D/g,""),r=`BEGIN:VCARD
VERSION:3.0
FN:`+e.NOM_OWNER+`
ORG:`+e.NOM_BOT+`
TEL;type=CELL;type=VOICE;waid=`+c+":+"+c+`
END:VCARD`;await t.sendMessage(n,{contacts:{displayName:e.NOM_OWNER,contacts:[{vcard:r}]}},{quoted:s})}),i({name:"dev",classe:"core",react:"\u{1F468}\u200D\u{1F4BB}",desc:a("dm.desc_dev")},async(n,t,{repondre:d,ms:s})=>{const c=(Array.isArray(e.NUMERO_DEV)?e.NUMERO_DEV[0]:e.NUMERO_DEV||"").replace(/\D/g,""),r=`BEGIN:VCARD
VERSION:3.0
FN:`+e.DEV+`
ORG:`+e.NOM_BOT+`
TEL;type=CELL;type=VOICE;waid=`+c+":+"+c+`
END:VCARD`;await t.sendMessage(n,{contacts:{displayName:e.DEV,contacts:[{vcard:r}]}},{quoted:s})}),i({name:"ping",alias:["speed","latence"],classe:"core",react:"\u23F1\uFE0F",desc:a("dm.desc_ping")},async(n,t,{repondre:d,ms:s})=>{const c=process.hrtime.bigint(),r=await d(a("dm.ping",{latence:"..."}),{quoted:s}),o=Math.max(1,Number((process.hrtime.bigint()-c)/1000000n));r?.key&&t?.sendMessage&&await t.sendMessage(n,{edit:r.key,text:a("dm.ping",{latence:o})}).catch(()=>{})});

import{menmacmd as c}from"../lib/menmacmd.js";import e from"../lib/styleHelper.js";import{fetchGroupLinksFromSupabase as p}from"../lib/supabaseTelemetry.js";c({name:"support",classe:"core",react:"\u{1F6E1}\uFE0F",desc:"Affiche les liens de support, groupes et cha\xEEnes."},async(r,m,{repondre:s})=>{const{groups:a,channels:n}=await p();let o=e.TOP("\u{1F6E1}\uFE0F MENMA-MD")+`
`;for(const t of a)o+=e.LINE(`\u{1F517} ${t.label}: 
 https://chat.whatsapp.com/${t.invite_code}
`);if(n.length>0){o+=e.INTER()+`
`;for(const t of n)o+=e.LINE(`\u{1F4E2} ${t.label}: 
 https://whatsapp.com/channel/${t.invite_code}
`)}o+=e.BTM+e.FOOTER,await s(o)});

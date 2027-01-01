import{menmacmd as g}from"../lib/menmacmd.js";import d from"axios";import h from"yt-search";import a from"../lib/styleHelper.js";import{trd as e}from"../lib/i18n.js";import E from"../config.js";import{googleSearch as I,googleImage as N,wikiScrape as y,getBuffer as $}from"../lib/fonctions.js";const u=a.GENERATED_BY;g({name:e("wiki.name"),classe:"Search",react:"\u{1F4D6}",desc:e("wiki.desc")},async(r,m,{arg:i,repondre:n,ms:o})=>{if(!i[0])return n(e("wiki.usage"));const s=i.join(" ");try{const t=await y(s,E.LANG||"fr");if(!t)return n(e("wiki.not_found"));let c=a.TOP(e("wiki.title"))+`
`+a.LINE(`\u{1F4D6} *Sujet :* ${t.title}
`)+a.INTER()+`
`+a.LINE(`\u{1F4DD} *R\xE9sum\xE9 :*
`)+a.INTER()+`
> ${t.extract}
`+a.INTER()+`
`+a.LINE(`\u{1F517} *Lien :* ${t.link}
`)+a.BTM+u;t.thumbnail?await m.sendMessage(r,{image:{url:t.thumbnail},caption:c},{quoted:o}):n(c)}catch{n(e("wiki.not_found"))}}),g({name:e("github_cmd.name"),classe:"Search",react:"\u{1F419}",desc:e("github_cmd.desc")},async(r,m,{arg:i,repondre:n,ms:o})=>{if(!i[0])return n(e("github_cmd.usage"));try{const{data:s}=await d.get(`https://api.github.com/users/${i[0]}`);let t=a.TOP(e("github_cmd.title"))+`
`+a.LINE(`\u{1F464} *Nom :* ${s.name||s.login}
`)+a.LINE(`${e("github_cmd.bio",{bio:s.bio||e("github_cmd.no_bio")})}
`)+a.LINE(`${e("github_cmd.location",{location:s.location||e("github_cmd.no_loc")})}
`)+a.LINE(`\u{1F465} *Followers :* ${s.followers}
`)+a.LINE(`\u{1F464} *Following :* ${s.following}
`)+a.LINE(`\u{1F4E6} *Repos :* ${s.public_repos}
`)+a.INTER()+`
`+a.LINE(`\u{1F517} *Lien :* ${s.html_url}
`)+a.BTM+u;await m.sendMessage(r,{image:{url:s.avatar_url},caption:t},{quoted:o})}catch{n(e("github_cmd.not_found"))}}),g({name:e("imdb.name"),classe:"Search",react:"\u{1F3AC}",desc:e("imdb.desc")},async(r,m,{arg:i,repondre:n,ms:o})=>{if(!i[0])return n(e("imdb.usage"));try{const s=process.env.OMDB_API_KEY||"6a451596",{data:t}=await d.get(`https://www.omdbapi.com/?t=${encodeURIComponent(i.join(" "))}&apikey=${s}`);if(t.Response==="False")return n(e("imdb.error"));let c=a.TOP(e("imdb.title"))+`
`+a.LINE(`\u{1F3AC} *Titre :* ${t.Title}
`)+a.LINE(`\u{1F4C5} *Ann\xE9e :* ${t.Year}
`)+a.LINE(`\u2B50 *Note :* ${t.imdbRating}
`)+a.LINE(`\u{1F3AD} *Genre :* ${t.Genre}
`)+a.LINE(`\u{1F464} *R\xE9alisateur :* ${t.Director}
`)+a.INTER()+`
`+a.LINE(`\u{1F4DD} *Intrigue :*
`)+a.INTER()+`
> ${t.Plot}
`+a.INTER()+`
`+a.BTM+u;t.Poster&&t.Poster!=="N/A"?await m.sendMessage(r,{image:{url:t.Poster},caption:c},{quoted:o}):n(c)}catch{n(e("imdb.error"))}}),g({name:"pinsearch",alias:["pinterestsearch"],classe:"Search",react:"\u{1F4CC}",desc:e("pinterest.desc")},async(r,m,{arg:i,repondre:n,ms:o})=>{if(!i[0])return n(e("pinterest.usage"));const s=i.join(" ");try{const{data:t}=await d.get(`https://api.siputzx.my.id/api/s/pinterest?query=${encodeURIComponent(s)}`);if(!t.status||!t.result||t.result.length===0)return n(e("pinterest.not_found"));const c=t.result.slice(0,5);for(const l of c)await m.sendMessage(r,{image:{url:l},caption:e("pinterest.caption",{query:s})+u},{quoted:o})}catch{n(e("pinterest.error"))}}),g({name:e("google.name"),alias:["search","g","ddg"],classe:"Search",react:"\u{1F50D}",desc:e("google.desc")},async(r,m,{arg:i,repondre:n})=>{if(!i[0])return n(e("google.usage"));try{const o=i.join(" "),s=await I(o);if(s.length===0)return n(e("google.not_found"));let t=a.TOP(e("google.title"))+`
`;s.forEach((c,l)=>{t+=`> ${l+1}. *${c.title}*
   \u{1F517} ${c.link}
`,l<s.length-1&&(t+=a.INTER()+`
`)}),n(t+a.BTM+u)}catch{n(e("google.error"))}}),g({name:e("img.name"),alias:["image"],classe:"Search",react:"\u{1F5BC}\uFE0F",desc:e("img.desc")},async(r,m,{arg:i,repondre:n,ms:o})=>{if(!i[0])return n(e("img.usage"));try{const s=i.join(" "),t=await N(s);if(t.length===0)return n(e("img.not_found"));const c=t.map(async l=>{try{await m.sendMessage(r,{image:{url:l}},{quoted:o})}catch{const f=await $(l);f&&await m.sendMessage(r,{image:f},{quoted:o})}});await Promise.all(c)}catch{n(e("img.error"))}}),g({name:e("anime.name"),classe:"Search",react:"\u26E9\uFE0F",desc:e("anime.desc")},async(r,m,{arg:i,repondre:n,ms:o})=>{if(!i[0])return n(e("anime.usage"));try{const{data:s}=await d.get(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(i.join(" "))}&limit=1`),t=s.data[0];if(!t)return n(e("anime.not_found"));let c=a.TOP(e("anime.title"))+`
`+a.LINE(`\u26E9\uFE0F *Titre :* ${t.title}
`)+a.LINE(`\u{1F4CA} *Score :* ${t.score||"N/A"}
`)+a.LINE(`\u{1F4FA} *Type :* ${t.type}
`)+a.LINE(`\u{1F4C5} *Statut :* ${t.status}
`)+a.LINE(`\u{1F39E}\uFE0F *\xC9pisodes :* ${t.episodes||"?"}
`)+a.INTER()+`
`+a.LINE(`\u{1F4DD} *Synopsis :*
`)+a.INTER()+`
> ${t.synopsis?.slice(0,300)}...
`+a.INTER()+`
`+a.BTM+u;await m.sendMessage(r,{image:{url:t.images.jpg.image_url},caption:c},{quoted:o})}catch{n(e("anime.error"))}}),g({name:e("manga.name"),classe:"Search",react:"\u{1F4D6}",desc:e("manga.desc")},async(r,m,{arg:i,repondre:n,ms:o})=>{if(!i[0])return n(e("manga.usage"));try{const{data:s}=await d.get(`https://api.jikan.moe/v4/manga?q=${encodeURIComponent(i.join(" "))}&limit=1`),t=s.data[0];if(!t)return n(e("manga.not_found"));let c=a.TOP(e("manga.title"))+`
`+a.LINE(`\u{1F4D6} *Titre :* ${t.title}
`)+a.LINE(`\u{1F4CA} *Score :* ${t.score||"N/A"}
`)+a.LINE(`\u{1F4DA} *Chapitres :* ${t.chapters||"?"}
`)+a.LINE(`\u{1F4C5} *Statut :* ${t.status}
`)+a.INTER()+`
`+a.LINE(`\u{1F4DD} *Synopsis :*
`)+a.INTER()+`
> ${t.synopsis?.slice(0,300)}...
`+a.INTER()+`
`+a.BTM+u;await m.sendMessage(r,{image:{url:t.images.jpg.image_url},caption:c},{quoted:o})}catch{n(e("manga.error"))}}),g({name:e("yts.name"),alias:["ytsearch"],classe:"Search",react:"\u{1F4FA}",desc:e("yts.desc")},async(r,m,{arg:i,repondre:n})=>{if(!i[0])return n(e("yts.usage"));try{const o=await h(i.join(" ")),s=o.videos.slice(0,5);if(!s.length)return n(e("yts.not_found"));let t=a.TOP(e("yts.title"))+`
`;s.forEach((c,l)=>{t+=a.LINE(`${l+1}. *${c.title}*
`)+a.LINE(`   \u{1F552} ${c.timestamp} | \u{1F517} ${c.url}
`),l<s.length-1&&(t+=a.INTER()+`
`)}),n(t+a.BTM+u)}catch{n(e("yts.error"))}}),g({name:e("infos.name"),alias:["news","actu"],classe:"Search",react:"\u{1F4F0}",desc:e("infos.desc")},async(r,m,{repondre:i})=>{try{const n=process.env.NEWS_API_KEY||"0632a4879de748309a96e1a47346b0a6",{data:o}=await d.get(`https://newsapi.org/v2/top-headlines?country=fr&apiKey=${n}`);if(o.status!=="ok"||!o.articles.length)return i(e("infos.error"));let s=e("infos.title");for(let t=0;t<Math.min(5,o.articles.length);t++)s+=`\u{1F539} *${o.articles[t].title}*
\u{1F517} ${o.articles[t].url}

`;i(s+u)}catch{i(e("infos.error"))}});

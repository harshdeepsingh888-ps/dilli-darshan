// Copies the game from web/ into site/, ready to upload to any static host.
// usage: node tools/make-site.mjs [https://address-of-the-site], or set SITE_URL
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),web=path.join(here,'../web'),out=path.join(here,'../site');
const url=(process.argv[2]||process.env.SITE_URL||'https://dilli-darshan.pages.dev').replace(/\/+$/,'');
if(!/^https:\/\/[\w.-]+(\/[\w./-]*)?$/.test(url))throw new Error('Give the full address, for example https://dilli-darshan.pages.dev');
const DESC='An open-world pixel-art Delhi in your browser. Walk, drive, ride the metro and collect passport stamps from the Red Fort to India Gate, on real street map data.';
const ICON='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#1c2340" d="M0 0h16v16H0z"/><path fill="#f0c98a" d="M5 2h6v1H5zM3 3h10v2H3zM3 5h3v9H3zM10 5h3v9h-3zM6 5h1v1H6zM9 5h1v1H9z"/><path fill="#c8803f" d="M3 5h10v1H3zM2 13h5v1H2zM9 13h5v1H9z"/></svg>';
for(const d of['css','js','data'])fs.cpSync(path.join(web,d),path.join(out,d),{recursive:true});
fs.writeFileSync(path.join(out,'icon.svg'),ICON);
fs.copyFileSync(path.join(here,'preview.png'),path.join(out,'preview.png'));
const head=[`<meta name="description" content="${DESC}">`,'<link rel="icon" href="icon.svg" type="image/svg+xml">','<meta property="og:type" content="website">','<meta property="og:title" content="Dilli Darshan">',`<meta property="og:description" content="${DESC}">`,
 `<meta property="og:url" content="${url}/">`,`<meta property="og:image" content="${url}/preview.png">`,'<meta property="og:image:width" content="1200">','<meta property="og:image:height" content="630">','<meta name="twitter:card" content="summary_large_image">'].join('\n');
let html=fs.readFileSync(path.join(web,'index.html'),'utf8');const tag=/<meta name="claude:search"[^>]*>/;
if(!tag.test(html))throw new Error('index.html changed: the search tag is missing');
fs.writeFileSync(path.join(out,'index.html'),html.replace(tag,()=>head));
console.log('site/ ready for',url);

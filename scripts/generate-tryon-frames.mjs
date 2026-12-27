import fs from 'node:fs/promises';
import sharp from 'sharp';
// Front-view design assets for the fictional catalogue. The pupil anchors are
// (230,150) and (570,150) in every 800×300 PNG. They are style illustrations,
// not scans or photographs of manufactured frames.
const shapes = {
 round: 'M95 150a135 119 0 1 0 270 0a135 119 0 1 0-270 0',
 rectangle: 'M100 64Q85 64 85 85L97 221Q99 241 122 241L335 241Q361 241 365 216L378 88Q381 64 355 64Z',
 square: 'M108 42Q79 44 83 78L98 220Q101 252 132 252L324 252Q355 252 359 220L379 78Q382 42 349 42Z',
 'cat-eye': 'M65 60Q196 90 371 60L358 187Q345 251 231 251Q121 248 101 189Z',
 aviator: 'M105 60Q80 64 87 105L112 211Q137 278 235 261Q348 239 364 142L372 82Q365 50 332 53Z',
 browline: 'M92 98Q230 43 367 98L357 190Q342 257 232 257Q119 257 102 190Z',
};
const colours = { midnight:'#282a32',tortoiseshell:'#69432e',gold:'#a88b59',blush:'#d4a6a0',crystal:'#bfc1c3',forest:'#536458' };
await fs.mkdir('public/try-on/frames',{recursive:true});
for(const [shape,path] of Object.entries(shapes)) for(const [colour,hex] of Object.entries(colours)) for(const sun of [false,true]) {
 const stroke = shape==='aviator'?7:shape==='browline'?10:12;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="300" viewBox="0 0 800 300"><defs><linearGradient id="lens" x2="0" y2="1"><stop stop-color="${sun?'#283237':'#c5e1ed'}" stop-opacity="${sun?.87:.09}"/><stop offset="1" stop-color="${sun?'#5d6a60':'#e0eaf2'}" stop-opacity="${sun?.67:.025}"/></linearGradient><linearGradient id="metal" x2=".3" y2="1"><stop stop-color="${hex}"/><stop offset=".45" stop-color="${hex}"/><stop offset=".52" stop-color="${colour==='gold'?'#e2cc92':hex}"/><stop offset="1" stop-color="${hex}"/></linearGradient></defs><g fill="url(#lens)" stroke="url(#metal)" stroke-width="${stroke}" stroke-linejoin="round"><path d="${path}"/><path d="${path}" transform="translate(800 0) scale(-1 1)"/></g><g fill="none" stroke="${hex}" stroke-width="${shape==='aviator'?7:11}" stroke-linecap="round"><path d="M367 120Q400 94 433 120"/><path d="M88 100L42 92L21 105M712 100L758 92L779 105"/>${shape==='aviator'?'<path d="M371 76Q400 60 429 76"/>':''}${shape==='browline'?'<path stroke-width="23" d="M92 98Q230 43 367 98M433 98Q570 43 708 98"/>':''}</g><g fill="#e7e2d7"><rect x="95" y="103" width="13" height="5" rx="2"/><rect x="692" y="103" width="13" height="5" rx="2"/></g></svg>`;
 await sharp(Buffer.from(svg)).png().toFile(`public/try-on/frames/${shape}-${colour}${sun?'-sun':''}.png`);
}
console.log('Generated 72 transparent, calibrated style overlays.');

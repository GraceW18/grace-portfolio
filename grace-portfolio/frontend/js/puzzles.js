const drawPuzzle = (() => {
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const path=(d,c='')=>'<path class="'+c+'" d="'+d+'"/>'
const circle=(x,y,r,c='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+c+'"/>'
const rect=(x,y,w,h,r=2,c='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" class="'+c+'"/>'
const group=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>'
function gear(x,y,r,n=14){
 const outline=repeat(n,i=>[.85,1,1,.85].map((s,j)=>{
 let a=(i+j*.24)*Math.PI*2/n
 return (i+j?'L':'M')+(Math.cos(a)*s*r).toFixed(2)+' '+(Math.sin(a)*s*r).toFixed(2)
 }).join(''))+'Z'
 return group('translate('+x+' '+y+')',path(outline)+circle(0,0,r*.66,'mid')+repeat(6,i=>group('rotate('+60*i+')',circle(0,-r*.45,r*.14,'hole')))+circle(0,0,r*.23)+circle(0,0,r*.09,'hole'))
}
function plane(){
 const wheel=(x,y)=>circle(x,y,25,'edge')+circle(x,y,20)+circle(x,y,15,'mid')+repeat(8,i=>group('translate('+x+' '+y+') rotate('+i*45+')',path('M0 -15V15','fine')))+circle(x,y,6)+circle(x,y,2,'hole')
 return path('M164 210L211 292L297 214H277L211 274L181 206Z','mid')+
 path('M501 184L535 236H547L519 184Z','edge')+circle(542,234,11,'edge')+circle(542,234,6)+
 path('M436 164Q479 159 504 109Q519 75 551 79L578 164Z')+
 path('M476 151L523 95L540 92L556 151ZM525 97L531 151M508 115L515 151M496 133H552','fine')+
 path('M170 135L242 135L284 89Q291 82 304 82H346Q360 82 368 94L398 137L555 159Q600 168 586 184L309 228Q214 243 152 222L126 204V152Z')+
 path('M254 134L291 94H308V134ZM319 94H344L353 134H319ZM356 97L384 134H364Z','hole')+
 path('M151 148L332 148L562 173L335 212L152 218Z','mid')+
 repeat(7,i=>{let x=326+i*32,a=148+i*3.6,b=213-i*5.4;return path('M'+x+' '+a+'l30 '+(b-a-5)+'V'+(a+4)+'L'+x+' '+b+'Z','fine')})+
 path('M147 176L559 174L539 181L147 186Z')+
 path('M489 162Q482 158 491 154L595 161Q609 164 593 170L510 174Z')+
 path('M111 158Q113 132 145 129H177V231H145Q113 225 111 201Z','mid')+
 rect(141,128,12,104,4)+repeat(5,i=>rect(119,153+i*12,15,5,2,'hole'))+
 rect(87,174,25,12,2,'edge')+
 group('translate(88 180) rotate(-13)',repeat(2,i=>group('rotate('+i*180+')',path('M-4 0Q-23 -67 -5 -108Q5 -121 8 -88Q15 -50 4 0Z')+path('M0 -103V-16','fine'))))+
 circle(88,180,14,'mid')+circle(88,180,6)+
 gear(207,169,26)+gear(257,181,30)+gear(302,162,18,10)+
 path('M164 201Q181 184 234 189L381 209L373 218L180 221Z','edge')+
 path('M164 201Q181 180 239 187L381 209L182 213Z')+
 repeat(9,i=>path('M'+(188+i*18)+' '+(191+i*.95)+'v'+(19-i*1.3),'fine'))+
 path('M165 200L373 209','fine')+wheel(211,286)+
 repeat(6,i=>circle(146,140+i*16,1.65,'edge'))+
 path('M317 226L324 232L341 229L345 222','edge')
}
const drawings=[
 ()=>path('M320 308L214 206C106 98 247 20 320 114C393 20 534 98 426 206Z')+path('M320 289L227 197C135 106 252 49 320 135C388 49 505 106 413 197Z','mid')+gear(280,158,52)+gear(367,145,42)+gear(337,217,46)+circle(320,267,4,'hole'),
 ()=>rect(197,157,200,111,9)+rect(214,180,166,68,2,'mid')+path('M397 191L463 163V258L397 233Z')+rect(451,157,14,106)+path('M224 266L201 299H222L248 266M358 266L381 299H360L334 266')+repeat(2,i=>group('translate('+(242+i*117)+' 103)',circle(0,0,58,'mid')+circle(0,0,52)+repeat(6,j=>group('rotate('+60*j+')',circle(0,-32,13,'hole')))+circle(0,0,8,'edge')))+gear(255,214,30)+gear(306,213,23)+repeat(4,i=>rect(342,191+i*12,26,5,1,'hole')),
 plane,
 ()=>repeat(3,z=>repeat(3,y=>repeat(3,x=>group('translate('+(320+(x-y)*39)+' '+(224-z*46+(x+y)*20)+')',path('M-35 0L0 -18L35 0L0 18Z')+path('M-35 0L0 18V59L-35 41Z','mid')+path('M35 0L0 18V59L35 41Z','edge')+circle(-18,29,4,'hole'))))),
 ()=>path('M220 90L267 59H438L392 90Z')+path('M392 90L438 59V269L392 300Z','mid')+rect(220,90,172,210)+repeat(3,i=>group('translate(232 '+(101+66*i)+')',rect(0,0,148,56,3,'mid')+rect(43,9,62,18)+rect(54,35,40,9,4,'edge')+circle(12,27,3)+circle(136,27,3))),
 ()=>path('M182 154L238 76L465 102L411 186Z','mid')+path('M411 186L465 102V237L411 304Z','edge')+path('M182 154L411 186V304L182 274Z')+group('translate(275 225) rotate(8)',gear(0,0,49)+gear(78,-12,33))+group('translate(247 102) rotate(7)',rect(0,0,147,46,18)+repeat(14,i=>path('M'+(16+8*i)+' 1v44','fine')))+path('M458 184H494V147H517V158H505V196H458Z')+rect(514,141,35,22,8),
 ()=>path('M203 138Q261 71 364 114L419 87L415 151L462 169V221L423 225L395 266V294H361L352 264H263L249 294H216V257Q164 201 203 138Z')+circle(400,177,7,'hole')+gear(272,183,58)+gear(350,209,32)+rect(447,167,19,58)+rect(271,102,66,7,2,'edge')+path('M188 177C136 169 201 125 175 172Q163 195 147 165','fine'),
 ()=>rect(224,52,192,124)+repeat(5,i=>path('M245 '+(75+i*13)+'h'+(i===4?80:138),'fine'))+rect(170,143,300,31,10,'edge')+path('M204 169H436L470 267H170Z','mid')+rect(169,263,302,36,5)+repeat(3,i=>repeat(10,j=>circle(207+j*25-i*3,187+i*22,9)))+rect(260,244,120,12)+circle(171,159,14)+circle(469,159,14)
]
// Each cell is a stack of wood tiles. Draw distant stacks first.
function blocksSvg(cells) {
 const tiles=[];
 for(let y=0;y<7;y++) for(let x=0;x<7;x++) {
   for(let z=0;z<Number(cells[7*y+x]);z++) {
     const cx=320+(x-y)*23, cy=151+(x+y)*11-z*25;
     tiles.push(`<g transform="translate(${cx} ${cy})">
       <path class="mid" d="M-23 0L0 11V36L-23 25Z"/>
       <path class="edge" d="M23 0L0 11V36L23 25Z"/>
       <path d="M0 -11L23 0L0 11L-23 0Z"/>
       <ellipse class="hole" rx="3" ry="1.5"/>
     </g>`);
   }
 }
 return tiles.join('');
}
function blueprintSvg(paths) {
 return paths.map(([tone,d]) => {
   if (!['face','edge','mid','hole','line'].includes(tone) || typeof d !== 'string' ||
       !/^[Mm][MmLlHhVvCcSsQqTtAaZz0-9., +\-]+$/.test(d)) return '';
   return tone === 'line' ? `<path d="${d}" style="fill:none;stroke-width:1.4"/>` : path(d,tone);
 }).join('');
}
let serial=0;
function model(i,small=false){
 const generated = Array.isArray(i?.paths);
 const custom = typeof i === 'string' && /^[0-4]{49}$/.test(i);
 if (!generated && !custom && !(Number.isInteger(i) && i>=0 && i<8)) i=3;
 let names=['Mechanical heart','Film projector','Monoplane','Puzzle cube','Filing cabinet','Music box','Coin bank','Typewriter']
 let uid='puzzle-grain-'+(++serial)
 return `<svg class="model" role="img" aria-label="${generated?'Custom blueprint':custom?'Block sculpture':names[i]} puzzle" viewBox="${small&&i!==2?'120 15 400 340':'-34 0 674 370'}">
 <defs><pattern id="${uid}" width="100" height="27" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><rect width="100" height="27" fill="#edc592"/><path d="M0 6Q25 2 50 6T100 6M0 14Q25 19 50 14T100 14M0 19H100M0 22Q25 21 50 22T100 22" stroke="#a85d26" opacity=".26" fill="none" stroke-width=".8"/></pattern></defs>
 <g class="guides" fill="none" stroke="currentColor" stroke-width="1">
 <path d="M34 180H614M320 27V335" stroke-dasharray="9 4 2 4"/>
 ${i===2?'<circle cx="88" cy="180" r="113"/><path d="M64 57V29M594 151V29M64 41H594M58 47L70 35M588 47L600 35M39 69V291M28 69H91M28 291H91M33 75L45 63M33 297L45 285M129 312H280M458 245H590"/><path d="M308 116L426 70H461M269 221L372 278H412M524 157L554 70H577"/><g fill="currentColor" stroke="none" font-family="monospace" font-size="15"><text x="464" y="74">A</text><text x="416" y="283">B</text><text x="582" y="74">C</text></g>':'<circle cx="320" cy="180" r="151"/><path d="M146 30V335M494 30V335M131 57H514M131 301H514"/>'}
 </g>
 <g class="parts" style="--grain:url(#${uid})">${generated?blueprintSvg(i.paths):custom?blocksSvg(i):drawings[i]()}</g></svg>`
}

return model;
})();

'use strict';
(()=>{
const D=FIELD_DATA, $=id=>document.getElementById(id);
let sp='mackerel',ix=5,mode='both',timer=null;
const rounded=v=>Number(v).toFixed(1);
function buttons(id,key,cb){const p=$(id);p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!p.contains(b))return;for(const x of p.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));cb(b.dataset[key]);});}
function line(x1,y1,x2,y2,opts=''){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" '+opts+'/>';}
function tx(x,y,s,opts=''){return '<text x="'+rounded(x)+'" y="'+rounded(y)+'" '+opts+'>'+s+'</text>';}
function path(coords,X,Y){return coords.map(([x,y],i)=>(i?'L':'M')+rounded(X(x))+','+rounded(Y(y))).join('');}
function drawMap(){
const W=660,H=410,X=x=>(x+16.55)*W/18.1,Y=y=>(62.75-y)*H/5.75; const yr=D.years[ix];
let a='<title id="mapT">'+sp+' isotherms, '+yr+'</title><desc id="mapDesc">A redrawn temperature contour from the archived model compared with its 2017 baseline. These are not migration tracks.</desc><defs><pattern id="seadot" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#4e7a7c" opacity=".45"/></pattern><pattern id="boxhatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="6" stroke="#91bcac" stroke-width="1.2"/></pattern></defs><rect width="660" height="410" fill="#123f48"/><rect width="660" height="410" fill="url(#seadot)"/>';
for(let lon=-16;lon<=0;lon+=2){const x=X(lon);a+=line(x,0,x,H,'stroke="#75a4a3" opacity=".23" stroke-dasharray="2 5"');if(lon>=-14&&lon<=-2)a+=tx(x+4,H-6,Math.abs(lon)+'°W','font-size="11" fill="#a6c3b6"');}
for(let lat=58;lat<=62;lat++){const y=Y(lat);a+=line(0,y,W,y,'stroke="#75a4a3" opacity=".23" stroke-dasharray="2 5"');a+=tx(9,y-5,lat+'°N','font-size="11" fill="#a6c3b6"');}
a+='<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
for(let i=0;i<6;i++){if(i!==0&&i!==ix)a+='<path d="'+path(D[sp][i],X,Y)+'" stroke="#76aea0" stroke-width="1.15" opacity=".37"/>';}
a+='<path d="'+path(D[sp][0],X,Y)+'" stroke="#c1dfd6" stroke-width="2.1" stroke-dasharray="5 6"/><path d="'+path(D[sp][ix],X,Y)+'" stroke="#edb47a" stroke-width="3" '+(ix===0?'stroke-dasharray="6 6"':'')+'/></g>';
for(const ring of D.land)a+='<path d="'+path(ring,X,Y)+'Z" fill="#8aafa4" stroke="#cce0bf" stroke-width=".85"/>';
const boxX=X(-7),boxY=Y(61),bx=X(-6)-boxX,by=Y(60)-boxY;
a+='<rect x="'+boxX+'" y="'+boxY+'" width="'+bx+'" height="'+by+'" fill="url(#boxhatch)" stroke="#acc9aa" stroke-width="1" stroke-dasharray="3 3"/>';
const label=(x,y,s,attr='')=>tx(X(x),Y(y),s,'font-size="13" font-weight="600" fill="#e5ead5" stroke="#18414a" stroke-width="3.4" paint-order="stroke" '+attr);
a+=label(-6.15,62.13,'FAROE ISLANDS')+label(-3.45,57.46,'SCOTLAND','text-anchor="middle"')+label(-2.40,60.43,'SHETLAND','text-anchor="middle"');
a+=line(X(-7),Y(60.55),X(-8.35),Y(61.2),'stroke="#adc3aa" stroke-width="1"')+label(-8.43,61.24,'Late-horizon area','text-anchor="end" font-style="italic"')+tx(X(-14.25),Y(59.72),'NORTH ATLANTIC','font-size="14" font-style="italic" fill="#98c3b9" letter-spacing="2"');
a+='<circle cx="'+X(-5)+'" cy="'+Y(59)+'" r="4" stroke="#0e3941" stroke-width="1.7" fill="#f7ecd1"/>'+label(-4.79,59.12,'2017 origin');
a+='<g transform="translate(624,15)"><path d="M0 27L0 5M0 4L-4 15L0 13L4 15Z" fill="#d4e0c8" stroke="#cde1ce"/><text x="0" y="40" text-anchor="middle" fill="#d7e2ce" font-size="10">N</text></g>';
$('map').innerHTML=a;$('mapyear').textContent=yr;$('decadeText').textContent=yr;$('decade').value=ix;$('decade').setAttribute('aria-valuetext',String(yr));}
function stop(){if(timer!==null)window.clearInterval(timer);timer=null;$('play').textContent='▷ Play decades';$('play').setAttribute('aria-label','Play decades');}
$('play').addEventListener('click',()=>{if(timer!==null){stop();return;}if(ix===5){ix=0;drawMap();} $('play').textContent='Ⅱ Pause';$('play').setAttribute('aria-label','Pause decades');timer=window.setInterval(()=>{if(ix<5){ix++;drawMap();}if(ix===5)stop();},1150);});
$('decade').addEventListener('input',e=>{stop();ix=+e.target.value;drawMap();});buttons('species','val',v=>{stop();sp=v;drawMap();});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
const notes=['A seasonal ARIMA model projects sea surface temperature (SST) forward from a historical record with missing years.','Least-squares spatial fits describe how temperature changes with latitude and longitude. A contour marks water at the assumed suitable temperature, not an observed school of fish.','Great-circle distance from port is compared with vessel speed × freshness time. A nearby versus distant suitable location gives the best and worst distance scenarios.','The team compares phased relocation plus offshore transfer with refrigerated offshore vessels, balancing capital requirements and operating costs.'];
const steps=[...document.querySelectorAll('[data-step]')];steps.forEach((b,i)=>b.addEventListener('click',()=>{steps.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('slabel').textContent='MODEL NOTE / 0'+(i+1);$('snote').textContent=notes[i];}));
function drawChart(){const W=680,H=265,left=49,right=19,top=23,bottom=33, xMin=1982,xMax=2067,yMin=1.5,yMax=6.7;const X=y=>left+(y-xMin)*(W-left-right)/(xMax-xMin),Y=v=>top+(yMax-v)*(H-top-bottom)/(yMax-yMin);
const obs=D.observations,fore=D.years.slice(1).map((x,i)=>[x,D.sst[i]]);let a='<rect width="680" height="265" fill="#fffef7"/><rect x="'+X(2018)+'" y="'+top+'" width="'+(W-right-X(2018))+'" height="'+(H-bottom-top)+'" fill="#f5efe4"/>';
for(const y of [2,3,4,5,6])a+=line(left,Y(y),W-right,Y(y),'stroke="#cdd7c8" stroke-width="1"')+tx(left-10,Y(y)+4,y,'text-anchor="end" font-size="13" fill="#526b63"');
for(const x of [1982,2000,2017,2037,2057,2067])a+=tx(X(x),H-11,x,'text-anchor="middle" font-size="12" fill="#526b63"');
a+=tx(left,15,'SST (°C)','fill="#49675b" font-size="12"')+tx(W-right-5,top+17,'FORECAST PERIOD','text-anchor="end" fill="#856744" font-size="12" letter-spacing=".8"')+line(X(2018),top,X(2018),H-bottom,'stroke="#a3b3a8" stroke-dasharray="4 4"');
function layer(arr,color,forecast){let d='<path d="'+path(arr,X,Y)+'" fill="none" stroke="'+color+'" stroke-width="2" '+(forecast?'stroke-dasharray="5 4"':'')+'/>';for(const [x,y] of arr)d+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+(forecast?4.3:3.1)+'" fill="'+(forecast?'#fff8e7':color)+'" stroke="'+color+'" stroke-width="1.7"><title>'+x+': '+y+' °C · '+(forecast?'forecast':'workbook')+'</title></circle>';return d;}
if(mode!=='forecast')a+=layer(obs,'#266455',false);if(mode!=='observed')a+=layer(fore,'#b36d37',true);
$('chart').innerHTML=a;$('chartdesc').textContent=({both:'27 historical measurements and 5 decadal projections. Lines guide the eye; missing years are not observations.',observed:'Showing the 27 available workbook measurements, 1982–2017. No observations are imputed for missing years.',forecast:'Showing the five projections reported in Table 2, 2027–2067. The line between decades is a visual guide, not an annual forecast.'})[mode];}
buttons('series','val',a=>{mode=a;drawChart();});
function drawReach(){const v=+$('limit').value;let n=0,html='';for(const species of ['herring','mackerel'])D.distance[species].forEach((d,j)=>{const good=d<=v;if(good)n++;const lab=species[0].toUpperCase()+species.slice(1)+' · '+(j?'far':'near');html+='<div class="barrow '+(good?'in':'out')+'" aria-label="'+lab+' '+d+' kilometres, '+(good?'within':'beyond')+' limit"><b>'+lab+'</b><div class="track" aria-hidden="true"><span style="width:'+(100*d/460)+'%"></span><i style="left:calc('+100*v/460+'% - 1px)"></i></div><span class="val">'+d.toFixed(2)+' km<small>'+(good?'Within limit':'Over limit')+'</small></span></div>';});$('bars').innerHTML=html;$('limitText').textContent=v+' km';$('limit').setAttribute('aria-valuetext',v+' kilometres');$('reachstatus').textContent=n+' of 4 scenarios within the '+v+' km limit.';}
$('limit').addEventListener('input',drawReach);drawMap();drawChart();drawReach();
})();

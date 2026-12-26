//#from e1_head
HOST.register('starter-film',(function STORY(HOST){
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
const KEY='starter-film';
const pkgUrl=file=>(HOST.pkgUrl?HOST.pkgUrl(KEY,file):`packages/${KEY}/${file}`);
const pkgMeta=()=>(HOST.packages&&HOST.packages.get(KEY))||(HOST.meta&&HOST.meta(KEY))||null;
//#use CARD TURN MODELS LENS FXK fxMakers FXMELT wayPath wayRuler wayHand fxLight
const SETS={};
const WAY=({CELL,SITE,down})=>[
 [0,CELL,0.0000047,down(40,-30)],
 [14.72,CELL,0.0000042,down(30,-8)],
 [17.37,CELL,0.0000042,down(30,-6)],
 [22.2,SITE,6e-8,down(34,0)],
 [24.4,SITE,1.7e-8,down(12,4)],
 [36.18,SITE,1.5e-8,down(9,16)],
 [41.9,SITE,3.5e-9,down(5,8)],
 [61.96,SITE,3.3e-9,down(5,-8)],
 [67.23,CELL,0.0000044,down(28,6)],
 [73,CELL,0.0000042,down(34,18)],
];
const TEMPO=[[22.6,'slow'],[62.56,'']];
const STOPS={"cell":10.78,"crowd":31.66,"seats":54.45};
const MARK={"dive":17.87,"bench":39.1,"open":42,"full":61.96};
const FACTS=(()=>{
 const across=7.82;
 const gram=29e-12,litre=90e-15;
 const weight=64500,mole=6.022e23,sheet=100;
 const many=gram/weight*mole,room=litre*1e24/many;
 return{across,row:Math.round(sheet/across),millions:10*Math.round(many/1e7),seats:4,room:Math.round(room),apart:Math.cbrt(room)};
})();
const CELL=[0,0,0],SITE=[0,1.23e-6,2.7e-6];
const TRIP=wayPath(WAY({CELL,SITE,down:wayPath.ground}),{far:40});
const FX=fxLight({cuts:FXMELT});
const RULER=wayRuler(TRIP,{marks:[['paper',1e-4],['cell',7.82e-6],['bug',1e-6],['virus',1.2e-7],['globin',6.4e-9],['haem',1.4e-9]],tempo:TEMPO,top:-3,bot:-9});
SETS.trip=RULER.set;
SETS.cell=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('cell');if(late())yield;const L=TRIP.level(set,SETS.cell.world);if(late())yield;const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};if(late())yield;
 FX.of(set).gain(1,1,1).fog(5,.12);if(late())yield;
 const full={value:0};if(late())yield;const others={value:1};if(late())yield;const blood={rough:.36,coat:.3,wrap:.35,thin:.25,grain:{tile:3,scale:3,bump:.1,col:.12},uniforms:{uFull:full},head:'uniform float uFull;',body:'m.col *= mix(vec3(0.21, 0.012, 0.022), vec3(0.52, 0.02, 0.018), uFull);'};if(late())yield;
 const geo=MODELS.geo('blood','cell',0);if(late())yield;const hero=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{...blood,geo,near:1})));if(late())yield;
 const n=22;if(late())yield;const g=FX.inst(MODELS.geo('blood','cell',1),n);if(late())yield;const{iPos,iQuat}=g.attributes;if(late())yield;const q=new THREE.Quaternion();if(late())yield;
 for(let i=0;i<n;i++){if(late())yield;const a=5.6+i*2.4,r=12+17*hash(i);iPos.setXYZW(i,r*Math.cos(a),11*(hash(i+50)-.5)-.12*r,r*Math.sin(a)-20,1);q.setFromEuler(new THREE.Euler(6*hash(i+9),6*hash(i+19),0));iQuat.setXYZW(i,q.x,q.y,q.z,q.w);}if(late())yield;
 const rest=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{...blood,geo:g,part:others,near:1,move:'at.xyz += 0.5 * sin(uT * 0.13 + vec3(0.0, 2.0, 4.0) + float(gl_InstanceID)); q = normalize(q + 0.35 * sin(uT * 0.09 + float(gl_InstanceID) + vec4(0.0, 1.0, 2.0, 3.0)));'})));if(late())yield;
 hero.name='cell';if(late())yield;rest.name='others';if(late())yield;rest.frustumCulled=false;if(late())yield;L.g.add(hero,rest);if(late())yield;
 const N=TRIP.names(L,[['cell',[2.4,1.6,1.6],1,MARK.dive]]);if(late())yield;
 return Object.assign(set,{
 mood:{top:'#1a1420',low:'#0c080b',pool:'#5a3a34',size:1.1},
 params:{cell_a:1},
 update(S){if(!L.put(S))return;full.value=S.globin_o2/4;others.value=L.win(9,9,-6.2,-6.6);rest.visible=others.value>0;},
 anchors:N.anchors,labels:N.labels,
 });
});
SETS.cell.world={unit:1e-6,at:CELL,lw:[9,9,-7.5,-7.75]};
SETS.cell.prep=ms=>MODELS.prep('blood',ms);
SETS.globin=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('globin');if(late())yield;const L=TRIP.level(set,SETS.globin.world);if(late())yield;const M=MODELS.meta('blood');if(late())yield;const A=.1;if(late())yield;const hash=i=>{const x=Math.sin(i*91.7+47.3)*43758.5453;return x-Math.floor(x);};if(late())yield;
 const f=FX.of(set).gain(1,1,1).fog(3.4,.3);if(late())yield;f.panel=true;if(late())yield;
 const add=(m,name)=>{m.name=name;m.frustumCulled=false;L.g.add(m);return m;};if(late())yield;const free={value:-2.3};if(late())yield;const crowd={uniforms:{uClear:free},head:'uniform float uClear;'};if(late())yield;
 const to=p=>`length(fxSeat() - (uSI * modelMatrix * vec4(${p}, 1.0)).xyz)`;if(late())yield;const clear=p=>`smoothstep(0.9, 1.4, ${to(p)}) * smoothstep(uClear, uClear + 0.9, ${to(p)} - ${to('vec3(0.0)')})`;if(late())yield;
 const P=MODELS.arr('blood','crowd');if(late())yield;const N=P.length/3;if(late())yield;const NEAR=[0,40,340];if(late())yield;const drift='0.45 * sin(uT * vec3(0.7, 0.9, 0.8) + float(gl_InstanceID) * vec3(1.0, 2.0, 3.0))';if(late())yield;const put=(a,i,r)=>a.set([P[3*i]/100,P[3*i+1]/100,P[3*i+2]/100,r]);if(late())yield;
 const off=Float32Array.from({length:N},(_,i)=>Math.hypot(P[3*i],P[3*i+1],P[3*i+2])/100);if(late())yield;const seen=(m,from,n,name)=>add(FX.seen(set,m,off.subarray(from,from+n),3.5),name);if(late())yield;
 for(const l of[0,1]){if(late())yield;
 const from=NEAR[l],n=NEAR[l+1]-from,g=FX.inst(MODELS.geo('blood','copy',l),n),q=new THREE.Quaternion();
 for(let i=0;i<n;i++){if(late8())yield;put(g.attributes.iPos.array.subarray(4*i,4*i+4),from+i,A);q.setFromEuler(new THREE.Euler(6*hash(i),6*hash(i+.3),6*hash(i+.6)));g.attributes.iQuat.array.set([q.x,q.y,q.z,q.w],4*i);}
 seen(new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{...crowd,geo:g,wrap:.3,coat:.15,move:`at.xyz += ${drift}; at.w *= ${clear('at.xyz')}; if (at.w < 0.001) on = 0.0;`}))),from,n,'crowd');
 }if(late())yield;
 const balls=FX.beads(set,N-NEAR[2],{...crowd,rough:.55,wrap:.3,move:`P += ${drift}; r *= ${clear('P')};`});if(late())yield;
 for(let i=0;i<N-NEAR[2];i++){if(late())yield;put(balls.at.iPos.subarray(4*i,4*i+4),i+NEAR[2],2.7);balls.at.iCol.set([i%2?180:196,i%2?52:86,i%2?62:84,0],4*i);}if(late())yield;
 seen(balls.sent(),NEAR[2],N-NEAR[2],'balls');if(late())yield;
 add(new THREE.Mesh(new THREE.SphereGeometry(1000,64,32),(late()?(yield):0,FX.solid(set,{col:'#a03038',rough:.5,wrap:.3,grain:{tile:5,scale:.011,bump:1,col:.5}}))),'ground').position.y=-1030;if(late())yield;
 const one=new THREE.Group();if(late())yield;const solid={value:1};if(late())yield;const shell={value:0};if(late())yield;const geo=MODELS.geo('blood','body',0);if(late())yield;L.g.add(one);if(late())yield;
 const body=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{geo,wrap:.3,coat:.15,part:solid})));if(late())yield;const glass=new THREE.Mesh(geo,(late()?(yield):0,FX.glass(set,{geo,cover:.05,edge:.5,part:shell})));if(late())yield;const inner=new THREE.Group();if(late())yield;
 const taken=M.iron.map((p,i)=>{const g=MODELS.geo('blood','haem',i),u={value:0};inner.add(new THREE.Mesh(g,FX.solid(set,{geo:g,rough:.4,wrap:.4,uniforms:{uTaken:u},head:'uniform float uTaken;',body:'m.col *= mix(vec3(0.20, 0.03, 0.09), vec3(0.95, 0.05, 0.02), uTaken); m.emi = m.col * (0.25 + 0.9 * uTaken);'})));return u;});if(late())yield;
 const NO=30;if(late())yield;const dots=FX.beads(set,4+2*NO,{rough:.3,glow:1.3});if(late())yield;const at=dots.at.iPos;if(late())yield;const way=Array.from({length:NO},(_,i)=>{const a=i*2.4,z=1.8*hash(i+7)-.9,r=Math.sqrt(1-z*z),d=38+26*hash(i+70);return[d*r*Math.cos(a),d*z,d*r*Math.sin(a)*(i<4? .2:1)];});if(late())yield;
 for(let i=0;i<4+2*NO;i++){if(late())yield;dots.at.iCol.set(i<4?[255,205,120,90]:[190,235,255,200],4*i);}if(late())yield;
 yield*inTurn(M.iron,function*(p,i){at.set([...p,1.1],4*i)});inner.add(dots);if(late())yield;one.scale.setScalar(A);if(late())yield;one.add(body,glass,inner);if(late())yield;body.name='body';if(late())yield;glass.name='glass';if(late())yield;inner.name='seats';if(late())yield;
 const names=TRIP.names(L,[['globin',[0,3.3,0],MARK.bench,MARK.open],['haem',M.iron[0].map(v=>v*A),MARK.open+1,MARK.full]]);if(late())yield;
 return Object.assign(set,{
 mood:{top:'#22090e',low:'#120507',pool:'#5c1a20',size:1.2},
 params:{globin_a:1,globin_open:0,globin_o2:0},
 update(S,t){
 if(!L.put(S))return;const open=S.globin_open;one.visible=L.lw<-7.6;free.value=3.1*L.win(-7.8,-8.3)-2.3;f.fog(3.4+.5*open,.3+.7*open);
 solid.value=1-open;shell.value=open;body.visible=open<1;glass.visible=inner.visible=open>0;dots.visible=open>.5;
 one.rotation.set(.12*Math.sin(.31*t),.3*Math.sin(.17*t),0);
 for(let i=0;i<NO;i++){
 const x=i<4?Math.max(0,Math.min(1,S.globin_o2-i)):0,u=x*x*(3-2*x),w=way[i],s=M.seat[i%4];if(i<4)taken[i].value=Math.max(0,2*x-1);
 for(let k=0;k<2;k++)for(let c=0;c<3;c++)at[4*(4+2*i+k)+c]=u*s[k][c]+(1-u)*(w[c]+4*Math.sin(.6*t+2.1*c+i)+(k? .6:-.6)*Math.sin(1.3*t+i+1.6*c));
 at[4*(4+2*i)+3]=at[4*(5+2*i)+3]=1.2;
 }
 dots.geometry.attributes.iPos.needsUpdate=true;
 },
 anchors:names.anchors,labels:names.labels,
 });
});
SETS.globin.world={unit:1e-9,at:SITE,lw:[-6.5,-6.8,-12,-12]};
SETS.globin.prep=ms=>MODELS.prep('blood',ms);
const TIMELINE={"v":1,"chapters":[{"key":"cell","name":"The ferry","a":0,"b":21},{"key":"crowd","name":"Packed full","a":21,"b":38.5},{"key":"seats","name":"Four seats","a":38.5,"b":73}],"start":{"trip_at":0,"globin_open":0,"globin_o2":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"trip","view":"default"},{"t":0,"on":"trip_at","what":"ramp","dur":73,"from":0,"to":73,"note":"the way itself: story seconds, at an even pace"},{"t":0.3,"on":"panel","what":"line","line":"cell.title"},{"t":0.3,"on":"panel","what":"line","line":"cell.lede"},{"t":1.2,"on":"panel","what":"line","line":"cell.credits"},{"t":1.4,"on":"panel","what":"line","line":"cell.hero"},{"t":8.78,"on":"panel","what":"line","line":"cell.ferry"},{"t":15.87,"on":"panel","what":"line","line":"cell.in"},{"t":17.87,"on":"sound","what":"cue","name":"whoosh","set":"trip","at":"origin","opt":{"gain":0.3,"dur":5,"pitch":0.9},"note":"down into the cell"},{"t":21.3,"on":"panel","what":"line","line":"crowd.title"},{"t":22.4,"on":"panel","what":"line","line":"crowd.full"},{"t":29.66,"on":"panel","what":"line","line":"crowd.many"},{"t":38.8,"on":"panel","what":"line","line":"seats.title"},{"t":39.9,"on":"panel","what":"line","line":"seats.iron"},{"t":42,"on":"globin_open","what":"ramp","dur":2.6,"from":0,"to":1},{"t":42,"on":"sound","what":"cue","name":"rise","set":"trip","at":"origin","opt":{"gain":0.16},"note":"the body clears"},{"t":49.95,"on":"panel","what":"line","line":"seats.first"},{"t":49.95,"on":"globin_o2","what":"ramp","dur":3.6,"from":0,"to":1},{"t":53.45,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.3},"note":"the first seat"},{"t":57.21,"on":"globin_o2","what":"ramp","dur":0.7,"from":1,"to":2,"note":"two"},{"t":57.81,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.3,"pitch":1.12},"note":"the second"},{"t":57.96,"on":"globin_o2","what":"ramp","dur":0.5,"from":2,"to":3,"note":"three"},{"t":58.36,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.3,"pitch":1.26},"note":"the third"},{"t":58.55,"on":"globin_o2","what":"ramp","dur":0.6,"from":3,"to":4,"note":"four"},{"t":59.05,"on":"sound","what":"cue","name":"snap","set":"trip","at":"origin","opt":{"gain":0.34,"pitch":1.5},"note":"the fourth"},{"t":59.96,"on":"panel","what":"line","line":"seats.full"},{"t":62.36,"on":"sound","what":"cue","name":"whoosh","set":"trip","at":"origin","opt":{"gain":0.3,"dur":5,"pitch":1.1},"note":"back out"},{"t":71.21,"on":"panel","what":"line","line":"seats.go"},{"t":71.21,"on":"panel","what":"line","line":"seats.credits"}],"fp":"4ba191d8","narration":{"sync":[[0,0],[80.3,73]],"ends":{}}};
const TEXT={"langs":["en"],"strings":{"ch.cell":{"en":"The ferry"},"ch.crowd":{"en":"Packed full"},"ch.seats":{"en":"Four seats"},"cell.title":{"en":"Four seats for oxygen"},"cell.lede":{"en":"What a red blood cell is full of"},"cell.hero":{"en":"A red blood cell, <b>{0}</b> micrometres across. {1} in a row are as wide as a sheet of paper is thick."},"cell.hero.say":{"en":"This is a red blood cell. Put thirteen of them side by side, and they are just as wide as a sheet of paper is thick."},"cell.ferry":{"en":"It is a <b>ferry</b>, and its passengers are oxygen."},"cell.ferry.say":{"en":"Think of it as a ferry. Its passengers are oxygen. And about once a minute, it sails right round your body."},"cell.in":{"en":"So where do they <b>sit</b>?"},"cell.in.say":{"en":"But where do the passengers sit? Let's go in, and have a look."},"cell.credits":{"en":"The cell's shape: Evans and Fung 1972. Haemoglobin: Protein Data Bank 2DN1. Colours are for telling apart."},"crowd.title":{"en":"Packed with one protein"},"crowd.full":{"en":"Of all the proteins in it, nearly every one is the same: <b>haemoglobin</b>."},"crowd.full.say":{"en":"Under its thin skin, nearly every protein is one and the same. Haemoglobin. That is what makes your blood red."},"crowd.many":{"en":"About <b>{0} million</b> in this one cell, some {1} nanometres from one to the next."},"crowd.many.say":{"en":"There are about two hundred and seventy million of them in here, shoulder to shoulder. And each of them is a bench, with four seats."},"seats.title":{"en":"A bench with four seats"},"seats.iron":{"en":"In each seat sits one atom of <b>iron</b>. The oxygen holds on to it."},"seats.iron.say":{"en":"Here is one of those benches. Look right through it, and there are the seats. In the middle of each one sits a single atom of iron. That's what the oxygen holds on to."},"seats.first":{"en":"The first one finds it hard. Then the others get in <b>more easily</b>."},"seats.first.say":{"en":"The first passenger finds it hard to get in. But once it sits, the whole bench shifts a little. And now the others get in more easily. Two. Three. Four."},"seats.full":{"en":"{0} million benches, {1} seats each: about <b>a billion</b> oxygens in one cell. Full, it turns bright red."},"seats.full.say":{"en":"Two hundred and seventy million benches, with four seats each. That's about a billion passengers, on one small ferry. And with every seat taken, the whole cell turns a brighter red."},"seats.go":{"en":"Try it yourself"},"seats.credits":{"en":"The molecule is drawn full all along; in life its shape shifts as the seats fill, and all of this is over in a blink."},"ch.explore":{"en":"Explore"},"scene.trip":{"en":"The way"},"scene.trip.about":{"en":"From a red blood cell down to one of its proteins."},"tab.way":{"en":"The way"},"ctl.cell":{"en":"The cell"},"ctl.crowd":{"en":"The crowd"},"ctl.seats":{"en":"Four seats"},"x.way":{"en":"Along the way"},"x.wide":{"en":"{0} across"},"x.way.page":{"en":"Zoom with the wheel, or pick a place. Drag to look around."},"x.way.xr":{"en":"Zoom with the right stick, or press a place."},"x.o2":{"en":"Seats taken"},"x.of":{"en":"{0} of {1}"},"x.o2.note":{"en":"Empty the seats, then go back to the cell: it turns dark, as blood does on its way back to the lungs."},"mark.paper":{"en":"a sheet of paper"},"mark.cell":{"en":"a red blood cell"},"mark.bug":{"en":"a bacterium"},"mark.virus":{"en":"a flu virus"},"mark.globin":{"en":"haemoglobin"},"mark.haem":{"en":"one seat"},"pace.slow":{"en":"far slower than life"},"lbl.cell":{"en":"Red blood cell"},"lbl.globin":{"en":"Haemoglobin"},"lbl.globin.is":{"en":"one protein, four parts"},"lbl.haem":{"en":"A seat"},"lbl.haem.is":{"en":"a haem, iron in its middle"}}};
const SET_ORDER=['trip','cell','globin'];
const SETS_END=true;
//#from e2_scene
//#use head GL
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
//#use LOOK
//#from e3_story
//#use head
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE~2 C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT~2 narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
//#use storyHTML
const panelSays=()=>({
 amber:['cell.in','crowd.many','seats.full'],
 values:{'cell.hero':[FACTS.across.toFixed(1),FACTS.row],'crowd.many':[FACTS.millions,FACTS.apart.toFixed(0)],'seats.full':[FACTS.millions,FACTS.seats]},
});
function buildStory(){
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
const SCENES=[['trip',T('scene.trip'),T('scene.trip.about')]];
const TABS=[['way',T('tab.way')]];
const HAND=wayHand({label:T('x.way')});
const XDEF={
 way:{first:STOPS.seats,kind:'num',num:HAND.num,set:HAND.set},
 o2:{first:4,kind:'num',num:{label:T('x.o2'),min:0,max:4,step:1,text:v=>T('x.of',v,FACTS.seats)},param:'globin_o2'},
};
const COLLAB_V=1;
const PANES={
 way:()=>[
 {sub:{page:T('x.way.page'),xr:T('x.way.xr')}},
 {chips:HAND.stops},{field:'way'},{field:'o2'},
 {note:T('x.o2.note'),room:40,lines:3},
 ],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS STEP orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use pickWith pickPos pickText choosePick
//#use _rc pickAt bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#use xrZoom~2
const xrSize=d=>1.25*XR.baseR*clamp(Math.pow(3.6/d,0.85),0.12,10);
const XR_NEAREST=1.2;
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
//#use sigMainX
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
//#use drawMainFoot
//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
//#use drawTabPane drawPane flow head~2 vSlider
//#use sigFoot drawFoot drawFootX
//#use stats~3
//#use numRow
//#from e7_app
//#use AUD
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
const APP={
 mode:'story',t:0,playing:true,
 seek(t){this.t=clamp(t,0,T_END-0.01);if(this.mode!=='story')this.enterStory(this.t);},
 togglePlay(){if(this.mode!=='story')return;if(this.t>=T_END-0.05)this.t=0;this.playing=!this.playing;},
 enterExplore(){
 if(this.mode==='explore')return;
 this.mode='explore';
 document.body.classList.add('exploring');
 $('#btnMode').textContent='Replay story';
 const ts=storyT(this.t),S=storyState(ts);
 for(const n in DEF)XS[n]=S[n];
 const S2=storyState(Math.min(ts+1.5,T_END));
 let best=SET_ORDER[0],ba=0;
 for(const k of SET_ORDER){const a=Math.max(S[k+'_a'],0.9*S2[k+'_a']);if(a>ba+0.01&&SCENES.some(s=>s[0]===k)){ba=a;best=k;}}
 const v=storyCam(ts).slice(0,6),r=-setYaw(best,ts)*D2R,x=v[3],z=v[5];
 v[0]+=r/D2R;v[3]=x*Math.cos(r)+z*Math.sin(r);v[5]=-x*Math.sin(r)+z*Math.cos(r);
 orbit.cur=v;orbit.to=null;
 X.scene=best;X.t0=performance.now();
 const s=GL.sets[best];
 X.ctl[best]={};
 for(const ct of ctlsOf(best)){
 let bo=ct.options[0][0],bd=Infinity;
 for(const[v]of ct.options){
 const c={t:1e3};
 for(const c2 of s.controls||[])c[c2.key]=c2===ct?v:ctlValue(best,c2);
 const tg=s.explore?s.explore(c):{};
 let d=0;
 for(const n in tg)if(n in S&&!n.endsWith('_a'))d+=(tg[n]-S[n])**2;
 if(d<bd){bd=d;bo=v;}
 }
 X.ctl[best][ct.key]=bo;
 }
 ST.labels.forEach(L=>{L.el.style.opacity=0;L.o=0;});
 showTab(X.tab);pushState();renderAll();
 $('#panel').scrollTop=0;
 },
 enterStory(t){
 this.mode='story';
 document.body.classList.remove('exploring');
 $('#btnMode').textContent='Explore now';
 NEXT.length=0;pushState();
 $('#tip').style.opacity=0;
 this.t=t||0;this.playing=true;curCh=null;
 },
};
//#use lastNow EXV
//#use frameLife pageIdle frame applyTheme LOAD
function initEnd(){
//#use initStart initKeys initPlay
 if(hp.has('explore')){
 APP.enterExplore();
 const sc=hp.get('scene');
 if(sc&&GL.sets[sc])openScene(sc,false);
 orbit.cur=view(X.scene,viewCam(X.scene)||'default');orbit.to=null;
 for(const c of ctlsOf(X.scene)){
 const q=String(hp.get(c.key)||'').toLowerCase(),o=q&&c.options.find(([v,n])=>v.toLowerCase()===q||String(n).toLowerCase()===q);
 if(o)setCtl(X.scene,c.key,o[0]);
 }
 if(hp.get('tab')&&TABS.some(t=>t[0]===hp.get('tab')))pickTab(hp.get('tab'));
 if(hp.has('now')){Object.assign(XS,exploreTargets());orbit.cur=orbit.to||orbit.cur;orbit.to=null;}
 renderAll();
 }
//#use initGo
}
LOAD.t=setTimeout(init,40);
//#use ARR
//#use storyReturn
//#use frameSets frameDraw labelEnd benchHide
//#use loadTurns loadSend loadFilm
})),void(function(){
});

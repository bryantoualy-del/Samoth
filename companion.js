'use strict';
/* Samoth Companion V3. One canonical state, one transaction per committed action. */
const KEY='samoth-companion-v3',MAX={1:4,2:3,3:3,4:3,5:2,6:1},SP_COST={1:2,2:3,3:5,4:6,5:7};
const SPELLS=[
{id:'disintegrate',name:'Désintégration',lv:6,kind:'save',save:'DEX',dice:[10,6],flatBonus:40,element:'force',half:false,range:'18 m',components:'V, S, M (magnétite et poussière)',desc:'Sur échec au JdS DEX, 10d6 + 40 dégâts de force. Réussite : 0 dégât. Une créature laissée à 0 PV par ces dégâts est réduite en poussière avec son équipement non magique. Seuls Souhait et Résurrection suprême peuvent la ramener à la vie. Un objet non magique ou une création de force magique de taille G ou inférieure est désintégré automatiquement. À partir de la taille TG, seule une portion cubique de 3 m d’arête est détruite. Les objets magiques sont épargnés. Au-delà du niveau 6, +3d6 par niveau supérieur.'},
{id:'rayon',name:'Rayon de givre',lv:0,kind:'attack',dice:[2,8],cold:true,range:'18 m',components:'V, S',desc:'Attaque +10. Touché : froid, vitesse de la cible réduite de 3 m jusqu’au début du prochain tour.',twin:true},
{id:'water',name:'Façonnage de l’eau',lv:0,range:'9 m',components:'S',duration:'Instantané ou 1 h',desc:'Déplacer, colorer, façonner ou geler un cube de 1,5 m d’eau ; deux effets non instantanés.'},
{id:'frostbite',name:'Gelure',lv:0,kind:'save',save:'CON',dice:[2,6],cold:true,twin:true,range:'18 m',components:'V, S',desc:'Échec au JDS : froid et désavantage à la prochaine attaque avec arme avant la fin du prochain tour.'},
{id:'illusion',name:'Illusion mineure',lv:0,range:'9 m',components:'S, M',duration:'1 min',desc:'Son ou image dans un cube de 1,5 m ; interaction physique révèle l’illusion.'},
{id:'magehand',name:'Main de mage',lv:0,range:'9 m',components:'V, S',duration:'1 min',desc:'Manipuler à distance un objet de 5 kg maximum, sans attaque ni objet magique.'},
{id:'prestidigitation',name:'Prestidigitation',lv:0,range:'3 m',components:'V, S',duration:'Jusqu’à 1 h',desc:'Effets magiques mineurs ; jusqu’à trois effets persistants simultanément.'},
{id:'shield',name:'Bouclier',lv:1,kind:'reaction',range:'Personnelle',components:'V, S',duration:'1 round',desc:'+5 CA jusqu’au début de votre prochain tour ; annule Projectile magique contre vous.'},
{id:'orb',name:'Orbe chromatique',lv:1,kind:'attack',dice:[3,8],range:'27 m',components:'V, S, M',twin:true,desc:'Attaque +10 ; 3d8 du type choisi, +1d8 par niveau supérieur. Choisir froid pour la spécialisation.'},
{id:'bindingice',name:'Entrave de givre',lv:2,kind:'save',save:'CON',dice:[3,8],cold:true,half:true,range:'Cône 9 m',components:'S, M',targetMode:'multi',desc:'Cône de froid. Échec : dégâts de froid et vitesse réduite à 0 jusqu’à ce que la glace soit brisée avec une action ; réussite : moitié des dégâts sans entrave. +1d8 par niveau supérieur.'},
{id:'dragonbreath',name:'Souffle du dragon',lv:2,castTime:'bonus',concentration:true,range:'Contact',components:'V, S, M',duration:'1 min',desc:'Imprègne une créature consentante. Choisir acide, froid, feu, foudre ou poison ; elle peut ensuite utiliser son action pour souffler un cône de 4,5 m, DEX DD18, 3d6 dégâts, moitié en réussite. +1d6 par niveau supérieur.'},
{id:'cure',name:'Soins',lv:1,kind:'heal',twin:true,range:'Contact',components:'V, S',desc:'1d8 + modificateur de la caractéristique choisie (Charisme pour Samoth) ; +1d8 par niveau supérieur. Don des dragons métalliques : une incantation gratuite au niveau 1 par repos long, ou avec un emplacement. Ne compte pas dans les sorts connus de classe.'},
{id:'haste',name:'Hâte',lv:3,concentration:true,twin:true,range:'9 m',components:'V, S, M',duration:'10 rounds',desc:'+2 CA, avantage JDS DEX, vitesse doublée et action supplémentaire limitée. Léthargie un tour à la fin.'},
{id:'counter',name:'Contresort',lv:3,kind:'reaction',range:'18 m',components:'S',desc:'Interruption automatique si niveau du sort cible ≤ niveau de l’emplacement ; sinon test de Charisme +7, DD 10 + niveau ciblé.'},
{id:'vortex',name:'Vortex de glace',lv:3,kind:'save',save:'DEX',dice:[8,6],cold:true,half:true,range:'45 m',components:'V, S, M',targetMode:'multi',desc:'Sphère rayon 6 m ; 8d6 froid, moitié en réussite, +1d6 par niveau supérieur. Adaptation maison de Boule de feu.'},
{id:'invisibility',name:'Invisibilité supérieure',lv:4,concentration:true,twin:true,range:'Contact',components:'V, S',duration:'10 rounds',desc:'Invisible même après une attaque ou une incantation.'},
{id:'radiance',name:'Rayonnement écœurant',lv:4,concentration:true,range:'36 m',components:'V, S',duration:'10 min',desc:'Sphère rayon 9 m ; CON DD18, 4d10 radiant et un épuisement en échec à chaque exposition.'},
{id:'storm',name:'Tempête de grêle',lv:4,kind:'storm',save:'DEX',half:true,range:'90 m',components:'V, S, M',targetMode:'multi',desc:'Cylindre rayon 6 m ; 2d8 contondant +4d6 froid, moitié en réussite. Terrain difficile un tour.'},
{id:'cone',name:'Cône de froid',lv:5,kind:'save',save:'CON',dice:[8,8],cold:true,half:true,range:'Cône 18 m',components:'V, S, M',targetMode:'multi',desc:'8d8 froid, moitié en réussite ; +1d8 par niveau supérieur.'},
{id:'dragon',name:'Convocation d’esprit draconique',lv:5,kind:'summon',concentration:true,range:'18 m',components:'V, S, M (objet gravé ≥500 po)',duration:'1 h',desc:'Esprit métallique d’argent, CA19, PV50. Deux Déchirements et Souffle ; agit après Samoth.'},
{id:'animateobjects',name:'Animation d’objets',lv:5,concentration:true,range:'36 m',components:'V, S',duration:'1 min',desc:'Anime jusqu’à 10 unités d’objets non magiques non portés : TP/P = 1 unité, M = 2, G = 4, TG = 8. Samoth donne un ordre commun avec une action bonus ; sans nouvel ordre, les objets poursuivent leur tâche.'}
];
const STAFF_SPELLS={
hands:{id:'hands',name:'Mains givrantes',cost:1,save:'CON',kind:'save',dice:[2,8],cold:true,half:true,targetMode:'multi',desc:'Cône glacé à courte portée. Échec : dégâts de froid ; réussite : moitié.'},
fog:{id:'fog',name:'Nappe de brouillard',cost:1,kind:'utility',concentration:true,desc:'Crée une zone de brouillard fortement obscurcie. Concentration.'},
vortex:{id:'vortex',name:'Vortex de glace',cost:3,save:'DEX',kind:'save',dice:[8,6],cold:true,half:true,targetMode:'multi',desc:'Le Vortex peut être lancé soit avec 3 charges du bâton, soit avec un emplacement de sort.'},
storm:{id:'storm',name:'Tempête de grêle',cost:4,save:'DEX',kind:'storm',cold:true,half:true,targetMode:'multi',desc:'2d8 contondant + 4d6 froid ; réussite : moitié ; terrain difficile.'},
cone:{id:'cone',name:'Cône de froid',cost:5,save:'CON',kind:'save',dice:[8,8],cold:true,half:true,targetMode:'multi',desc:'8d8 froid ; réussite : moitié.'},
wall:{id:'wall',name:'Mur de glace',cost:4,kind:'utility',concentration:true,desc:'Apparition : 10d6 froid, JdS DEX. Brèche : 5d6 froid, JdS CON à la première traversée du rideau glacé pendant un tour.'}
};
const STAFF_ONLY=new Set(['storm','cone','hands','fog','wall']);
const SPELL_SOURCE={disintegrate:'desintegration',rayon:'rayon-de-givre',water:'faconnage-de-l-eau',frostbite:'gelure',illusion:'illusion-mineure',magehand:'main-de-mage',prestidigitation:'prestidigitation',shield:'bouclier',orb:'orbe-chromatique',bindingice:'https://dnd5e.wikidot.com/spell:rimes-binding-ice',dragonbreath:'souffle-du-dragon',cure:'soins',haste:'hate',counter:'contresort',vortex:'boule-de-feu',invisibility:'invisibilite-superieure',radiance:'rayonnement-ecoeurant',storm:'tempete-de-grele',cone:'cone-de-froid',dragon:'convocation-d-esprit-draconique',animateobjects:'animation-d-objets'};
const SPELL_ROLES={froid:['rayon','frostbite','bindingice','vortex','storm','cone'],defense:['shield','counter'],soin:['cure'],invocation:['dragon','animateobjects'],soutien:['dragonbreath','haste','invisibility'],controle:['radiance','illusion'],arcane:['orb','water','magehand','prestidigitation']};
const ROLE_LABEL={froid:'Givre · dégâts',defense:'Défense · réaction',soin:'Soins',invocation:'Invocation',soutien:'Soutien · concentration',controle:'Contrôle',arcane:'Arcanes'};
const spellRole=s=>Object.keys(SPELL_ROLES).find(role=>SPELL_ROLES[role].includes(s.id))||'arcane';
const initialItems=[
['Bâton de confluence','equipment',1,'10 charges. Mains givrantes 1, Nappe de brouillard 1, Vortex de glace 3, Tempête de grêle 4, Cône de froid 5, Mur de glace 4 ; récupère 1d6+4 charges à l’aube.'],
['Broche protectrice','equipment',1,'Broche équipée : +1 CA. CA de Samoth portée à 15.'],['Dague','equipment',2,'+4, 1d4+1 perforant.'],['Fiole sanguine','equipment',1,'Liée : +2 à l’attaque de sort et au DD déjà intégrés ; +5 SP une fois/jour si dé de vie dépensé.'],['Anneau de chaleur constante','equipment',1,'Effet à confirmer à la table.'],['Anneau de transplanation chaotique','equipment',1,'Effet à confirmer à la table.'],['Anneau en bois','equipment',1,'Régénération 1d6 PV par heure selon validation du MJ.'],['Potion de soin mineur','misc',6,'Consommable ; montant des soins selon le MJ.'],['Potion de soin majeur','misc',2,'Consommable ; montant des soins selon le MJ.'],['Potion d’immunité au froid','misc',1,'Consommable.'],['Potion de résistance tonnerre','misc',1,'Consommable.'],['Antivenin','misc',1,'Consommable.']].map(([name,category,qty,note])=>({id:crypto.randomUUID(),name,category,qty,note,image:'',equipped:category==='equipment'}));
function fresh(){return SamothFeatRules.migrate({schema:3,hp:78,maxHp:78,tempHp:0,rollMode:'normal',dragonRollMode:'normal',round:1,phase:'samoth',eco:{action:false,bonus:false,reaction:false,move:false},dragonEco:{action:false,move:false,rends:0,breath:false},turnDamage:0,dragonDamage:0,slots:{...MAX},sp:11,featSp:0,featEnabled:false,intensified:false,concentration:'',dragon:null,animatedObjects:null,sharedResistance:'',affinityColdUntil:0,cureFree:1,wings:4,flame:1,flameArmed:false,vial:1,staff:10,hitDice:11,bonusSpell:false,leveledAction:false,meta:'none',selectedSpell:'rayon',history:[],notes:'',npcs:[],items:structuredClone(initialItems),preview:true,undo:null});}
function migrateOld(){let oldRaw=localStorage.getItem('samoth-v3');if(!oldRaw)return fresh();let old=JSON.parse(oldRaw);if(old.schema!==3||!Number.isFinite(old.hp)||!old.slots)throw Error('Ancien combat incompatible');let next=fresh();next.hp=Math.max(0,Math.min(78,old.hp>0?old.hp+6:0));next.tempHp=Math.max(0,old.tempHp||0);next.slots={...MAX,...old.slots};next.sp=Math.max(0,Math.min(11,Number(old.spCore??10)+1));next.featEnabled=false;next.featSp=0;next.intensified=false;next.concentration=old.concentration||old.conc||'';next.dragon=old.dragon?{hp:old.dragonHp||50,max:50,ac:19,level:5}:null;next.phase=old.phase==='dragon'&&next.dragon?'dragon':'samoth';next.round=old.round||1;next.eco={...next.eco,...old.eco};next.wings=old.wings??4;next.cureFree=old.freeHeal??1;next.flame=old.pure??1;next.flameArmed=!!old.pureArmed;next.vial=old.vial??1;next.staff=Math.max(0,Math.min(10,Number(old.staff??8)+2));next.turnDamage=old.turnDamage||0;next.history=(old.journal||[]).slice(0,150).map(e=>({at:new Date().toISOString(),round:e.round||1,actor:'samoth',title:e.title||'Ancien événement',detail:e.detail||'',kind:e.type||'action'}));let surfacesRaw=localStorage.getItem('companion-v3:samoth:'+location.pathname.replace(/index\.html$/,''));if(surfacesRaw){let x=JSON.parse(surfacesRaw);if(x.schema===1){next.items=(x.items||[]).map(i=>({...i,id:crypto.randomUUID(),category:i.category==='equipment'?'equipment':'misc',equipped:!!i.active}));next.notes=x.notes||'';next.npcs=x.npcs||[];next.preview=x.preview??true}}return next}
let state;let loadError='';try{let raw=localStorage.getItem(KEY);state=raw?JSON.parse(raw):migrateOld();if(state.schema!==3||!Array.isArray(state.history)||!Array.isArray(state.items)||!state.slots||!state.eco)throw Error('Sauvegarde incompatible');}catch(e){CompanionStorage.block(KEY);state=fresh();loadError='Ancienne sauvegarde illisible conservée : exportez-la depuis le stockage du navigateur avant remise à zéro.';}
if(!['normal','adv','dis'].includes(state.rollMode))state.rollMode='normal';if(!['normal','adv','dis'].includes(state.dragonRollMode))state.dragonRollMode='normal';
// Don de niveau 8 corrigé sans réinitialiser les ressources.
SamothFeatRules.migrate(state);if(!state.level11Migrated){const oldMax=Number(state.maxHp)||72;if(oldMax===72){state.maxHp=78;state.hp=Math.min(78,Math.max(0,Number(state.hp)||0)+(Number(state.hp)>0?6:0));state.sp=Math.min(11,(Number(state.sp)||0)+1);state.hitDice=Math.min(11,(Number(state.hitDice)||0)+1);state.staff=Math.min(10,(Number(state.staff)||0)+2);}state.slots={...state.slots,6:1};state.level11Migrated=true;}if(!['awakened','dormant'].includes(state.malachorStage))state.malachorStage='awakened';if(state.malachorUses===undefined)state.malachorUses=3;if(state.malachorThoughts===undefined)state.malachorThoughts=1;if(state.malachorSuggestion===undefined)state.malachorSuggestion=1;if(state.malachorCurseReady===undefined)state.malachorCurseReady=true;if(state.malachorTriggerRound===undefined)state.malachorTriggerRound=0;state.maxHp=78;state.sp=Math.min(11,Math.max(0,Number(state.sp)||0));if(!('animatedObjects' in state))state.animatedObjects=null;
if(!state.items.some(i=>/malachor/i.test(i.name)))state.items.push({id:crypto.randomUUID(),name:'Couronne Noire de Malachor',category:'equipment',qty:1,note:'Vestige de la Divergence, harmonisation. Résistance psychique, télépathie, emprise gravitationnelle et sorts selon état. Malédiction résiduelle.',image:'',equipped:true});
if(!state.items.some(i=>/broche protectrice/i.test(i.name))){state.items.push({id:crypto.randomUUID(),name:'Broche protectrice',category:'equipment',qty:1,note:'Broche équipée : +1 CA. CA de Samoth portée à 15.',image:'',equipped:true});persist?.();}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clone=x=>structuredClone(x),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let castDraft={},lastIceSelection='';
function draftFor(s){return castDraft[s.id]??={level:s.lv||0,fail:1,success:0,element:'froid',resistance:'froid',objectSize:'tiny',free:s.id==='cure'&&!!state.cureFree,useStaff:STAFF_ONLY.has(s.id)}}
function readCastDraft(s){let d=draftFor(s);$$('#castSetup [data-cast-field]').forEach(el=>{if(el.dataset.castField==='free'){d.free=el.value==='free';d.level=d.free?1:Number(el.value)}else if(el.type==='checkbox')d[el.dataset.castField]=el.checked;else d[el.dataset.castField]=el.type==='number'?Number(el.value):el.value});return d}
function persist(){SamothFeatRules.migrate(state);if(!CompanionStorage.write(KEY,JSON.stringify(state)))return false;queueMicrotask(()=>window.CompanionAPI?.sync());return true}
function roll(sides){return Math.floor(Math.random()*sides)+1}
function dice(n,s,cold=false){let raw=Array.from({length:n},()=>roll(s));return{raw,values:raw.map(v=>cold&&v===1?2:v),get total(){return this.values.reduce((a,b)=>a+b,0)}}}
function damageDice(n,s,cold=false,empowered=false){let d=dice(n,s,cold),before=[...d.values];if(empowered){let indexes=d.values.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]).slice(0,3);for(let[,i]of indexes){d.raw[i]=roll(s);d.values[i]=cold&&d.raw[i]===1?2:d.raw[i]}}return{total:d.total,detail:d.values.join('+')+(empowered?' [relance '+before.join('+')+']':''),dice:[...d.values],originalDice:empowered?before:null}}
const ANIMATED_OBJECT_PROFILES={
 tiny:{key:'tiny',label:'Très petit',units:1,max:10,ac:18,hp:20,attack:8,damage:[1,4],bonus:4,str:4,dex:18},
 small:{key:'small',label:'Petit',units:1,max:10,ac:16,hp:25,attack:6,damage:[1,8],bonus:2,str:6,dex:14},
 medium:{key:'medium',label:'Moyen',units:2,max:5,ac:13,hp:40,attack:5,damage:[2,6],bonus:1,str:10,dex:12},
 large:{key:'large',label:'Grand',units:4,max:2,ac:10,hp:50,attack:6,damage:[2,10],bonus:2,str:14,dex:10},
 huge:{key:'huge',label:'Très grand',units:8,max:1,ac:10,hp:80,attack:8,damage:[2,12],bonus:4,str:18,dex:6}
};
const animatedProfile=key=>ANIMATED_OBJECT_PROFILES[key]||ANIMATED_OBJECT_PROFILES.tiny;
const DRAGON_ASSET_URL='assets/fx/samoth-dragon-hd.jpg?v=2';
const dragonPreload=new Image();dragonPreload.src=DRAGON_ASSET_URL;
let resultTimer;function resultTone(title,detail){const t=String(title||'').toLowerCase(),x=t+' '+String(detail||'').toLowerCase();if(t==='dégâts reçus'||/pv perdus|pv perdu/.test(x))return'damage';if(t==='soins reçus'||/pv récupérés|pv rendus/.test(x))return'heal';if(/déjà|aucun|aucune|absent|indisponible|impossible|invalide|raté|échec|terminée|terminé|terminez|rien à annuler|annul/.test(x))return'neutral';return'info'}
function applyResultTone(title,detail){const result=$('#result');if(!result)return;result.classList.remove('tone-neutral','tone-damage','tone-heal');const tone=resultTone(title,detail);if(tone!=='info')result.classList.add('tone-'+tone)}
function message(msg){let lines=String(msg).split('\n'),title=lines.shift()||'Dernier résultat',detail=lines.join(' · ')||'Action enregistrée.';$('#resultTitle').textContent=title;$('#resultText').textContent=detail;applyResultTone(title,detail);$('#result').classList.remove('collapsed');clearTimeout(resultTimer);resultTimer=setTimeout(()=>$('#result').classList.add('collapsed'),3800)}
function effect(kind,level=0,opts={}){
 if(window.CompanionCompact?.enabled()===false||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const stage=document.querySelector('#samothFx');if(!stage)return;
 const summon=kind==='summon',major=summon||kind==='crit'||level>=5,scale=Math.max(1,Math.min(2.25,1+level*.24)),pureFlame=!!opts.pureFlame;
 const palette=kind==='meta'?'#b7b2ff':kind==='flame'?'#ffd0a3':'#9feaff';
 stage.className='samoth-fx '+kind+(pureFlame?' pure-infused':'');stage.replaceChildren();stage.style.setProperty('--glow',palette);stage.style.setProperty('--scale',scale);
 const rune=document.createElement('div');rune.className='fx-rune';stage.append(rune);
 const shock=document.createElement('div');shock.className='fx-shockwave';stage.append(shock);
 const mist=document.createElement('div');mist.className='fx-mist';stage.append(mist);
 if(kind==='vortex'){
   const tier=level>=5?3:level>=4?2:1;
   const vortex=document.createElement('div');vortex.className='bankai-vortex bankai-tier-'+tier;
   vortex.innerHTML='<span class="bankai-pressure"></span><span class="bankai-rift"></span><span class="bankai-blade blade-a"></span><span class="bankai-blade blade-b"></span><span class="bankai-blade blade-c"></span><span class="bankai-pillar"></span><span class="bankai-freeze"></span><span class="bankai-cracks"></span><span class="bankai-haze"></span>';
   stage.append(vortex);
  }
 if(kind==='flame'){
   const flame=document.createElement('div');flame.className='pure-flame';
   flame.innerHTML='<span class="pure-flame-sigil"></span><span class="pure-flame-core"></span><span class="pure-flame-crown"></span><span class="pure-flame-ring"></span>';
   stage.append(flame);
  }
 if(pureFlame){
   const infusion=document.createElement('div');infusion.className='pure-infusion';
   infusion.innerHTML='<span class="pure-thread one"></span><span class="pure-thread two"></span><span class="pure-glint"></span>';
   stage.append(infusion);
  }
 if(summon){
   const scene=document.createElement('div');scene.className='dragon-summon-scene materialize';
   scene.innerHTML='<span class="dragon-summon-darkfall"></span><span class="dragon-materialize-aura"></span><span class="dragon-materialize-scan"></span><span class="dragon-materialize-stars"></span><span class="dragon-summon-frost"></span><div class="dragon-summon-echo"><img alt="" decoding="async"></div><div class="dragon-summon-art"><img alt="" decoding="async"><span class="dragon-summon-label">ESPRIT DRACONIQUE · ARGENT</span></div>';
   stage.append(scene);
   const dragonImgs=[...scene.querySelectorAll('.dragon-summon-art img,.dragon-summon-echo img')];
   dragonImgs.forEach(img=>{img.src=DRAGON_ASSET_URL;img.classList.add('ready')});
  }
 if(['storm','cone','hands','fog','wall','rayon','frostbite','breath','cold','crit'].includes(kind)){const form=document.createElement('div');form.className='frost-form';stage.append(form)}
 const count=summon?96:kind==='vortex'?(level>=5?104:level>=4?76:48):kind==='flame'?54:Math.round((major?46:18)+level*8);
 for(let i=0;i<count;i++){const shard=document.createElement('i');const angle=Math.random()*Math.PI*2,span=(major?330:145)*scale*(.45+Math.random());shard.style.setProperty('--x',Math.cos(angle)*span+'px');shard.style.setProperty('--y',Math.sin(angle)*span+'px');shard.style.setProperty('--delay',(Math.random()*(summon?.62:.28))+'s');shard.style.setProperty('--size',(3+Math.random()*10*scale)+'px');stage.append(shard)}
 stage.classList.remove('play');void stage.offsetWidth;stage.classList.add('play');clearTimeout(effect.timer);effect.timer=setTimeout(()=>{stage.classList.remove('play');stage.replaceChildren()},summon?4550:kind==='vortex'?(level>=5?3650:level>=4?3250:2850):kind==='flame'?2350:major?2300:1750);
}
function commit(before,title,detail,kind='action',visual=null){let snapshot=clone(before);snapshot.undo=null;state.undo=snapshot;state.history.unshift({at:new Date().toISOString(),round:state.round,actor:state.phase,title,detail,kind});state.history=state.history.slice(0,150);persist();render();if(kind==='resource'){$('#cockpitResourceStatus').textContent=detail;return;}message(`${title}\n${detail}`);if(visual){if(visual.kind!=='disintegrate')effect(visual.kind,visual.level,{pureFlame:!!visual.pureFlame});}else if(['crit','summon','flame'].includes(kind))effect(kind);else if(/Dragon · Souffle|Souffle du dragon/i.test(title))effect('breath');else if(/Dragon · Déchirement/.test(title))effect('dragon');else if(/froid|givre|grêle|glace/i.test(title+' '+detail))effect('cold');else if(/métamagie|sorcellerie/i.test(title))effect('meta')}
function transaction(title,fn){const before=clone(state),result=fn();if(result===false)return false;commit(before,title,typeof result==='string'?result:'');return true}
function requireCost(cost){if(state.phase==='dragon'&&cost!=='reaction'){message('Terminez d’abord le tour du dragon.');return false}if(state.eco[cost]){message(`${cost==='bonus'?'Action bonus':cost==='reaction'?'Réaction':'Action'} déjà utilisée.`);return false}return true}
function spendPoints(cost){if(state.sp<cost)return false;state.sp-=cost;return true}
function canPoints(cost){return state.sp>=cost}
function getSpell(id){return SPELLS.find(s=>s.id===id)||STAFF_SPELLS[id]}
let pendingHitDecision=null;
function choose(title,body,buttons,variant=''){return new Promise(resolve=>{
 if(variant==='hit'&&window.RPGConnect?.getStatus?.().controlled){
  pendingHitDecision=hit=>{const choice=hit===null?null:hit?'yes':'no';if(choice!==null&&!buttons.some(b=>b.value===choice))throw Error('Décision impossible pour ce jet naturel');pendingHitDecision=null;resolve({choice,data:{}});window.CompanionAPI?.sync()};
  message(`${title} · jet transmis à Encounter · en attente de la décision du MJ.`);
  window.CompanionAPI?.sync();return;
 }
 const dlg=$('#resolution');dlg.classList.toggle('hit-confirm',variant==='hit'||variant==='rest');dlg.classList.toggle('rest-confirm',variant==='rest');$('#resolutionTitle').textContent=title;$('#resolutionBody').innerHTML=body;$('#resolutionActions').replaceChildren();$('#resolutionActions').className='dialog-actions';
 function finish(choice){let data={};$$('#resolutionBody input,#resolutionBody select,#resolutionBody textarea').forEach(e=>data[e.name]=e.value);pendingHitDecision=null;dlg.close();resolve({choice,data});if(variant==='hit')window.CompanionAPI?.sync()}
 for(const b of buttons){let btn=document.createElement('button');btn.type='button';btn.textContent=b.label;btn.className=b.value===null?'cancel':variant==='hit'?`hit-${b.value}`:variant==='rest'?`rest-${b.value}`:'';btn.onclick=()=>finish(b.value);$('#resolutionActions').append(btn)}
 dlg.oncancel=e=>{e.preventDefault();finish(null)};dlg.showModal();if(variant==='hit'){pendingHitDecision=hit=>{const choice=hit===null?null:hit?'yes':'no';if(choice!==null&&!buttons.some(b=>b.value===choice))throw Error('Décision impossible pour ce jet naturel');finish(choice)};window.CompanionAPI?.sync();dlg.querySelector('.hit-yes')?.focus()}
})}
function confirmHit(title,attack){
 if(pendingHitDecision)return Promise.resolve({choice:null,data:{}});
 window.__lastAttackHit=null;
 const bless=window.RPGPlayerSaves?.takeAttackBless?.()||0;if(bless)attack.display+=' + Bénédiction (1d4 = '+bless+')';attack.blessRoll=bless;const bonus=(attack.bonus??10)+bless;window.__pendingAttack={actor:state.phase,attackKind:attack.kind||(state.phase==='dragon'?'weapon':'spell'),name:title,spellLevel:attack.spellLevel,total:attack.nat+bonus,nat:attack.nat,dice:attack.rolls,blessRoll:bless,modeOfRoll:attack.mode,crit:attack.nat===20};const buttons=attack.nat===1?[{label:'Confirmer le raté · 1 naturel',value:'no'},{label:'Annuler',value:null}]:attack.nat===20?[{label:'Confirmer le critique · 20 naturel',value:'yes'},{label:'Annuler',value:null}]:[{label:'Raté',value:'no'},{label:'Touché',value:'yes'},{label:'Annuler',value:null}];
 return choose(title,`<div class="hit-roll">${attack.nat+bonus}</div><div class="hit-detail">${esc(attack.display)} + bonus ${bonus}</div><p class="hit-question">Est-ce que cette attaque touche la cible ?</p>`,buttons,'hit').then(result=>{const choice=result.choice==='yes'?'hit':result.choice==='no'?'miss':null;window.__pendingAttack=null;window.__lastAttackHit=choice===null?null:choice==='hit';return {...result,choice}})
}
async function askNumber(label,def=1,min=0,max=999){let x=await choose(label,`<label>${esc(label)} <input name="amount" type="number" min="${min}" max="${max}" value="${def}"></label>`,[{label:'Valider',value:'ok'},{label:'Annuler',value:null}]);if(x.choice===null)return null;let n=Number(x.data.amount);if(!Number.isFinite(n)||n<min||n>max){message('Valeur invalide.');return null}return Math.floor(n)}
async function askText(title,fields,existing={}){let body=fields.map(f=>`<label>${esc(f.label)} ${f.type==='textarea'?`<textarea name="${f.key}" rows="4">${esc(existing[f.key]||'')}</textarea>`:`<input name="${f.key}" type="${f.type||'text'}" value="${esc(existing[f.key]??'')}" maxlength="${f.max||5000}">`}</label>`).join('');let r=await choose(title,body,[{label:'Enregistrer',value:'save'},{label:'Annuler',value:null}]);return r.choice?r.data:null}
function attackRoll(){let isDragon=state.phase==='dragon',manualField=$(isDragon?'#dragonManual':'#manual'),manual=Number(manualField.value),requested=isDragon?(state.dragonRollMode||'normal'):(state.rollMode||'normal'),mode=isDragon?requested:(window.RPGHealth?.weaponRollMode(requested)||requested);if(isDragon&&window.RPGHealth?.online()&&window.RPGResolution?.controlled?.())mode=RPGSummons.rollMode('dragon',mode,true);if(manualField.value!==''&&(!Number.isInteger(manual)||manual<1||manual>20)){message('Dé physique : indique un d20 de 1 à 20.');return null;}if(manualField.value!==''&&Number.isInteger(manual)&&manual>=1&&manual<=20){manualField.value='';return{nat:manual,rolls:[manual],mode:'manual',display:`d20 manuel ${manual}`}}let a=roll(20),b=mode==='normal'?null:roll(20);return{nat:b===null?a:mode==='adv'?Math.max(a,b):Math.min(a,b),rolls:b===null?[a]:[a,b],mode,display:b===null?`d20 ${a}`:`d20 ${a} / ${b} (${mode==='adv'?'avantage':'désavantage'})`}}
function usableSpell(s,level,meta,free){let cost=s.kind==='reaction'?'reaction':s.castTime==='bonus'?'bonus':meta==='quick'?'bonus':'action';if(!requireCost(cost))return false;if(s.kind==='reaction'&&meta!=='none'){message('Métamagie indisponible sur cette réaction.');return false}if(meta==='quick'&&s.kind==='reaction'){message('Une réaction ne peut pas être accélérée.');return false}if(cost==='action'&&state.bonusSpell&&s.lv>0&&state.bonusSpell!=='house-l1'){message('Après un sort en action bonus, seul un tour de magie à 1 action est autorisé, sauf règle maison Accéléré N1.');return false}if(cost==='bonus'&&state.leveledAction&&!(meta==='quick'&&s.lv===1)){message('Un sort de niveau a déjà été lancé avec l’action ce tour. La règle maison n’autorise ici que Sort accéléré sur un sort N1.');return false}if(!free&&s.lv&&state.slots[level]<=0){message(`Plus d’emplacements de niveau ${level}.`);return false}let points=meta==='quick'?2:meta==='twin'?(level||1):meta==='heighten'?3:meta==='empower'?1:0;if(meta==='empower'&&!['attack','save','storm','automatic'].includes(s.kind)){message('Sort renforcé nécessite des dés de dégâts.');return false}if(meta==='twin'&&!s.twin||meta==='heighten'&&!(s.kind==='save'||s.kind==='storm'||s.id==='radiance')){message('Cette métamagie ne s’applique pas à ce sort.');return false}if(!['none',...SamothFeatRules.profile.metamagic].includes(meta)){message('Métamagie indisponible dans la progression de Samoth.');return false}if(!canPoints(points)){message('Points de sorcellerie insuffisants.');return false}return{cost,points}}
function spellDice(s,level){if(s.id==='disintegrate')return[10+3*Math.max(0,level-6),6];if(s.id==='orb')return[3+level-1,8];if(s.id==='bindingice')return[3+level-2,8];if(s.id==='vortex')return[8+level-3,6];if(s.id==='cone')return[8+level-5,8];return s.dice||[0,0]}
function applyCast(s,level,meta,free,guard){if(!free&&level)state.slots[level]--;if(free)state.cureFree=0;spendPoints(guard.points);state.eco[guard.cost]=true;if(guard.cost==='bonus')state.bonusSpell=(meta==='quick'&&s.lv===1)?'house-l1':true;else if(guard.cost==='action'&&s.lv>0)state.leveledAction=true;state.meta='none';if(s.concentration){state.rpgConcentrationInstance=crypto.randomUUID();if(state.dragon){state.dragon=null;state.sharedResistance=''}if(state.animatedObjects)state.animatedObjects=null;state.concentration=s.name}}
function spellPotentialsActive(){return !window.RPGConnect?.getStatus?.()?.controlled}
function malachorPreviewAvailable(){return spellPotentialsActive()&&state.malachorPreviewRound===state.round}
function spellSaveResult(title,ability,components,half,detail=''){
 const failure=components.reduce((sum,c)=>sum+c.amount,0);
 const success=half?Math.floor(failure/2):0;
 return {eventId:crypto.randomUUID(),title:title+' · '+ability+' DD18',potential:true,
  damages:components,detail:'Échec : '+failure+' · Réussite : '+success+(detail?' · '+detail:'')};
}
function rpgSaveContext(options={}){try{const rc=window.RPGConnect,x0=rc?.getStatus?.()||{};if(!x0.controlled)return{connected:false,target:null,targets:[]};if(options.targetMode)rc?.prepareTargets?.({...options,open:false});const x=rc?.getStatus?.()||x0,targets=Array.isArray(x.targets)?x.targets:(x.target?[x.target]:[]);return{connected:true,target:targets[0]||null,targets}}catch{return{connected:false,target:null,targets:[]}}}
function saveConditionForSpell(s){if(s.id==='frostbite')return{name:'Désavantage prochaine attaque',durationType:'untilEnd',consumeOnMatch:true,source:s.name};if(s.id==='bindingice')return{name:'Vitesse 0 (glace)',durationType:'indefinite',source:s.name};return null}
function sendEncounterSave(payload){try{return !!window.RPGConnect?.requestSave?.(payload)}catch{return false}}
let castInProgress=false;
async function launchSpell(id){
 if(castInProgress)return;
 castInProgress=true;
 try{await cast(id);}finally{castInProgress=false;}
}
async function cast(id){let s=getSpell(id);if(!s)return;if(pendingHitDecision){message('Attaque en attente de la décision du MJ.');return}if(id==='counter'&&window.RPGConnect?.getStatus().controlled){message('Choisissez Contresort dans la fenêtre de réaction ouverte par Encounter.');return}let draft=readCastDraft(s);if(draft.useStaff&&STAFF_SPELLS[id]){await useStaffSpell(id);return}let meta=state.meta,free=s.id==='cure'&&draft.free&&!!state.cureFree,level=free?1:Number(draft.level)||s.lv;
 if(s.lv&&!free&&(!Number.isInteger(level)||level<s.lv||level>6||!state.slots[level])){message('Choisissez un emplacement disponible dans la préparation du sort.');return}
 let guard=usableSpell(s,level,meta,free);if(!guard)return;
 if(s.kind==='attack'&&$('#manual').value!==''&&!/^(?:[1-9]|1[0-9]|20)$/.test($('#manual').value)){
  message('Dé physique : indique un d20 de 1 à 20.');return;
 }
 if(['haste','invisibility','shield'].includes(id)&&window.RPGCombatEffectsClient?.online()){await window.__CompanionBridge.connectedCast(s,level,meta,free,guard,()=>{const freshGuard=usableSpell(s,level,meta,free);if(!freshGuard)return false;const before=clone(state);applyCast(s,level,meta,free,freshGuard);commit(before,s.name,'Effet confié à Encounter.','spell');});return;}
 if(['haste','invisibility','shield','animateobjects'].includes(id)&&window.RPGHealth?.authoritative()&&!RPGHealth.online())return message('Connexion Encounter requise · aucune ressource dépensée.');
 if(s.kind==='heal'&&window.RPGHealth?.online()){
  if(RPGHealth.busy()){message('Soin en attente de résolution Encounter.');return}
  const count=meta==='twin'?2:1,targets=await RPGHealth.choose({min:count,max:count,title:count===2?'Soins jumelés · deux alliés distincts':'Soins · choisir un allié'});
  if(targets.length!==count)return;
  guard=usableSpell(s,level,meta,free);if(!guard||(!free&&!state.slots[level])||(free&&!state.cureFree))return;
  const d=damageDice(level,8),amount=d.total+SamothFeatRules.healingModifier(state);
  if((await RPGHealth.perform({source:count===2?'Soins jumelés':'Soins',amount,targetIds:targets},()=>applyCast(s,level,meta,free,guard)))){message(amount+' PV demandés à Encounter · '+count+' cible(s).');window.CompanionResultFocus?.showStructured?.({eventId:crypto.randomUUID(),title:s.name+' — soins demandés',heals:[{kind:'healing',amount,formula:level+'d8',dice:d.dice,bonus:SamothFeatRules.healingModifier(state)}]});}return;
 }
 const saveLike=['save','storm'].includes(s.kind),targetMode=s.targetMode||'single',rpgSave=rpgSaveContext({targetMode}),networkSave=saveLike&&rpgSave.connected&&!spellPotentialsActive();
 if(networkSave&&!rpgSave.target){message('Sélectionnez une cible Encounter avant de lancer ce sort.');return}
 if(networkSave&&meta==='twin'){message('Sort jumelé sur JdS réseau sera activé avec le multi-cible. Utilisez une cible pour ce test.');return}
 let detail='',pendingDamage=0,critical=false,attackResults=[],pureFlameFx=false,networkSavePayload=null,structuredResult=null;
 let orbCold=true;if(s.id==='orb'){let element=draft.element;if(!['froid','acide','feu','foudre','poison','tonnerre'].includes(element)){message('Choisissez un type de dégâts.');return}orbCold=element==='froid';s={...s,cold:orbCold,element}}
 let dragonBreathElement='';if(s.id==='dragonbreath'){dragonBreathElement=draft.element;if(!['froid','acide','feu','foudre','poison'].includes(dragonBreathElement)){message('Choisissez un type de souffle.');return}}
 let objectProfile=null;if(s.id==='animateobjects'){objectProfile=animatedProfile(draft.objectSize);if(!objectProfile){message('Choisissez une taille d’objet.');return}}
 let fail=0,success=0;
 if(saveLike&&!networkSave&&!spellPotentialsActive()){fail=id==='disintegrate'?Number(draft.disintegrationSave!=='success'):Number(draft.fail);success=id==='disintegrate'?1-fail:Number(draft.success);if(!Number.isInteger(fail)||!Number.isInteger(success)||fail<0||success<0||fail+success>50||(meta==='twin'&&fail+success>2)){message('Nombre de cibles invalide.');return}}
 let summonResistance='';if(s.kind==='summon'){summonResistance=draft.resistance;if(!['froid','acide','feu','foudre','poison'].includes(summonResistance)){message('Choisissez la résistance partagée.');return}}
 if(s.kind==='summon'&&window.RPGHealth?.authoritative()&&!RPGHealth.online())return message('Connexion Encounter requise.');const before=clone(state);applyCast(s,level,meta,free,guard);if(s.kind==='summon')state.sharedResistance=summonResistance;
 // Native spell costs are paid at launch, before the MJ's hit/save decision.
 if(s.kind==='attack'){
   if(rpgSave.connected&&!rpgSave.target){Object.assign(state,before);persist();render();message('Sélectionnez une cible Encounter avant de lancer.');return}
   persist();render();window.CompanionAPI?.sync();
   const hits=meta==='twin'?2:1;
   for(let i=0;i<hits;i++){const ar=attackRoll();if(!ar)return;const nat=ar.nat,r=await confirmHit(`${s.name} · cible ${i+1}`,{...ar,spellLevel:s.lv});if(!r.choice){if(!window.RPGResolution?.free())Object.assign(state,before);persist();render();return}attackResults.push({nat,hit:r.choice==='hit',rolls:ar.rolls,mode:ar.mode,bonus:10,blessRoll:ar.blessRoll||0});}
 }

 if(s.kind==='attack'){let pieces=[];window.__lastDamageComponents=[];for(let [i,r]of attackResults.entries()){if(!r.hit){window.CompanionResultFocus?.showStructured?.({eventId:crypto.randomUUID(),title:s.name+' · cible '+(i+1)+' — RATÉ',attack:{dice:r.rolls,mode:r.mode,bonus:r.bonus,extra:r.blessRoll,total:r.nat+r.bonus+r.blessRoll}});pieces.push(`Cible ${i+1} : ${r.nat}+10=${r.nat+10} · raté${r.nat===1?' (1 naturel)':''}`);continue}let[n,faces]=spellDice(s,level),d=damageDice(n*(r.nat===20?2:1),faces,!!s.cold,meta==='empower'),bonus=s.cold?3:0;let extra=state.flameArmed&&level>0?damageDice(level,10):null;if(extra){pureFlameFx=true;state.flameArmed=false;state.flame=0}let amount=d.total+bonus+(extra?.total||0);window.__lastDamageComponents.push({amount:d.total+bonus,type:s.cold?'froid':s.element||'',dice:d.dice,formula:(n*(r.nat===20?2:1))+'d'+faces,bonus});if(extra)window.__lastDamageComponents.push({amount:extra.total,type:'radiants',dice:extra.dice,formula:level+'d10'});pendingDamage+=amount;critical ||=r.nat===20;window.CompanionResultFocus?.showStructured?.({eventId:crypto.randomUUID(),title:s.name+' · cible '+(i+1),attack:{dice:r.rolls,mode:r.mode,bonus:r.bonus,extra:r.blessRoll,total:r.nat+r.bonus+r.blessRoll,critical:r.nat===20},damages:[{type:s.cold?'froid':s.element||'',amount:d.total+bonus,dice:d.dice,formula:(n*(r.nat===20?2:1))+'d'+faces,bonus},...(extra?[{type:'radiants',amount:extra.total,dice:extra.dice,formula:level+'d10'}]:[])],potential:true});pieces.push(`Cible ${i+1} : ${r.nat}+10=${r.nat+10}${r.nat===20?' · CRITIQUE':''}\n${amount} dégâts (${d.total}${s.cold?' froid':s.element?' '+s.element:''}${bonus?' + 3 affinité':''}${extra?' + '+extra.total+' radiant':''}) · dés ${d.detail}`)}detail=pieces.join('\n');}
 else if(s.kind==='save'||s.kind==='storm'){let d,parts,components=[];if(s.kind==='storm'){let a=damageDice(2+level-4,8,false,false),b=damageDice(4,6,true,false);d={total:a.total+b.total+3,detail:`${a.detail} contondant + ${b.detail} froid +3 affinité`};parts=`${a.total} contondant + ${b.total+3} froid`;components=[{amount:a.total,type:'contondants',dice:a.dice,formula:(2+level-4)+'d8'},{amount:b.total+3,type:'froid',dice:b.dice,formula:'4d6',bonus:3}]}else{let[n,faces]=spellDice(s,level);d=damageDice(n,faces,!!s.cold,meta==='empower');d.total+=(s.cold?3:0)+(s.flatBonus||0);parts=`${d.total} ${s.cold?'froid':'dégâts'}`;components=[{amount:d.total,type:s.cold?'froid':String(s.element||''),dice:d.dice,formula:spellDice(s,level).join('d'),bonus:(s.cold?3:0)+(s.flatBonus||0)}]}let extra=state.flameArmed&&level>0&&(networkSave||spellPotentialsActive()||fail+success>0)?damageDice(level,10):null;if(extra){pureFlameFx=true;state.flameArmed=false;state.flame=0;components.push({amount:extra.total,type:'radiants',dice:extra.dice,formula:level+'d10'})}let full=components.reduce((n,x)=>n+x.amount,0),half=s.half?Math.floor(full/2):0;structuredResult={eventId:crypto.randomUUID(),title:s.name+' — sauvegarde '+s.save+' DD18',damages:components,potential:true};if(networkSave){const condition=saveConditionForSpell(s);networkSavePayload={ability:s.save,dc:18,source:s.name,targetMode:s.targetMode||'single',damageRollMode:'shared',halfOnSuccess:!!s.half,damage:full,damageType:components.length===1?components[0].type:'mixte',components,condition,spellLevel:s.lv,saveMode:meta==='heighten'?'dis':'normal'};detail=`${s.save} DD18 · JdS confié à Encounter sur ${rpgSave.target.name}\n${full} dégâts sur échec${s.half?' · moitié sur réussite':''} (${parts}${extra?' + '+extra.total+' radiant':''}) · dés : ${d.detail}${meta==='heighten'?' · Sort intensifié : désavantage transmis à Encounter':''}`;if(condition)detail+=` · Échec : état « ${condition.name} » transmis à Encounter.`}else if(spellPotentialsActive()){
  const condition=saveConditionForSpell(s);
  const rules=[condition?'Échec : '+condition.name:'',s.id==='disintegrate'?'Désintégration si ces dégâts laissent la cible à 0 PV':'',meta==='heighten'?'Premier JdS avec désavantage':''].filter(Boolean).join(' · ');
  structuredResult=spellSaveResult(s.name,s.save,components,s.half,rules);
  detail=structuredResult.title+' · '+structuredResult.detail;
 }else{pendingDamage=fail*full+success*half;detail=`${s.save} DD18 · ${fail} échec(s), ${success} réussite(s)\n${pendingDamage} dégâts cumulés (${parts}${extra?' + '+extra.total+' radiant':''}) · ${full} par échec, ${half} par réussite. Dés : ${d.detail}${meta==='heighten'?' · premier JDS avec désavantage':''}`;if(s.id==='disintegrate'){
  structuredResult.title=s.name+(fail?' · JdS DEX échoué':' · JdS DEX réussi');
  structuredResult.potential=false;
  if(success)structuredResult.damages=[{type:'force',amount:0}];
  if(fail)detail+=' · Désintègre la créature si ces dégâts la laissent à 0 PV.';
 }if(s.id==='bindingice'&&fail)detail+=` · ${fail} cible(s) entravée(s) par la glace : vitesse 0 jusqu’à action pour briser l’entrave.`}}
 else if(s.kind==='automatic'){let count=3+level-1,d=damageDice(count,4),extra=state.flameArmed?damageDice(level,10):null;if(extra){state.flameArmed=false;state.flame=0}pendingDamage=d.total+count+(extra?.total||0);structuredResult={eventId:crypto.randomUUID(),title:s.name+' — toucher automatique',damages:[{type:'force',amount:d.total+count,formula:count+'d4',dice:d.dice,bonus:count},...(extra?[{type:'radiants',amount:extra.total,formula:level+'d10',dice:extra.dice}]:[])],potential:true};detail=`${count} projectiles · ${d.total+count} force (${d.detail} + ${count})${extra?` + ${extra.total} radiant · Flammes pures (${extra.detail})`:''} · ${pendingDamage} dégâts cumulés · répartition libre, toucher automatique.`}
 else if(s.kind==='heal'){let d=damageDice(level,8);structuredResult={eventId:crypto.randomUUID(),title:s.name,heals:[{kind:'healing',amount:d.total+SamothFeatRules.healingModifier(state),formula:level+'d8',dice:d.dice,bonus:SamothFeatRules.healingModifier(state)}]};detail=`${d.total+SamothFeatRules.healingModifier(state)} PV rendus (dés ${d.detail} +${SamothFeatRules.healingModifier(state)}). ${free?'Usage gratuit consommé.':'Emplacement niveau '+level+'.'}${meta==='twin'?' Deux cibles distinctes.':''}`}
 else if(s.kind==='summon'){state.dragon={instanceId:crypto.randomUUID(),createdAt:Date.now(),hp:50,max:50,tempHp:0,ac:19,level:5};state.dragonEco={action:false,move:false,rends:0,breath:false};detail=`Dragon d’argent invoqué · 50 PV · CA19 · résistance partagée : ${state.sharedResistance} · joue après Samoth.`}
 else if(s.id==='animateobjects'){state.animatedObjects={instanceId:crypto.randomUUID(),size:objectProfile.key,label:objectProfile.label,active:objectProfile.max,max:objectProfile.max,ac:objectProfile.ac,hpEach:objectProfile.hp,attackBonus:objectProfile.attack,damage:[...objectProfile.damage],damageBonus:objectProfile.bonus,startedRound:state.round,expiresRound:state.round+10,lastOrder:'',pending:null};detail=`${objectProfile.max} objet${objectProfile.max>1?'s':''} ${objectProfile.label.toLowerCase()}${objectProfile.max>1?'s':''} animé${objectProfile.max>1?'s':''} · CA ${objectProfile.ac} · ${objectProfile.hp} PV chacun · +${objectProfile.attack} au toucher · ${objectProfile.damage[0]}d${objectProfile.damage[1]}+${objectProfile.bonus} · concentration 1 min.`}
 else if(s.id==='dragonbreath')detail=`Souffle du dragon actif · type ${dragonBreathElement} · concentration 1 min. La cible peut utiliser son action pour souffler un cône de 4,5 m : DEX DD18, ${3+level-2}d6 dégâts, moitié en réussite.`
 else if(s.id==='counter'){let d=roll(20);detail=`Emplacement ${level} : interruption automatique des sorts de niveau ≤${level}. Si niveau supérieur : test de Charisme d20 ${d}+7=${d+7} contre DD 10 + niveau du sort adverse.`}
 else if(s.id==='shield'){if(window.RPGTable?.active())state.rpgTableShieldActive=true;detail='+5 CA jusqu’au début du prochain tour ; immunité au Projectile magique.';}
 else if(s.id==='absorb')detail='Résistance au type déclencheur jusqu’au début du prochain tour ; bonus à la prochaine attaque de mêlée.';
 else if(s.id==='radiance')detail='Zone maintenue. Pour chaque exposition : CON DD18, échec 4d10 radiant et 1 épuisement. Concentrez-vous.';
 else detail=`${s.desc}${s.concentration?' · Concentration active.':''}`;
 if(networkSavePayload&&!sendEncounterSave(networkSavePayload)){
   // La requête Encounter a été refusée : annuler l'incantation et ses coûts.
   for(const key of Object.keys(state))if(!Object.prototype.hasOwnProperty.call(before,key))delete state[key];
   Object.assign(state,before);persist();render();
   message('JdS non transmis : incantation et ressources restaurées. Vérifiez les cibles ou la connexion RPG Connect.');
   return;
 }
 if(s.lv>=1&&['attack','save','storm','automatic'].includes(s.kind)&&pendingDamage>0&&!rpgSave.connected)state.malachorTriggerRound=state.round;
 if(s.lv>=1&&saveLike&&spellPotentialsActive()&&structuredResult?.damages?.some(part=>part.amount>0))state.malachorPreviewRound=state.round;
 state.turnDamage+=pendingDamage;commit(before,s.name,detail+(meta!=='none'?`\nMétamagie : ${meta} (${guard.points} point(s)).`:''),critical?'crit':s.kind==='summon'?'summon':'spell',{kind:s.id==='disintegrate'?'disintegrate':s.kind==='summon'?'summon':critical?'crit':s.cold||s.id==='storm'?s.id:s.id==='orb'&&orbCold?'vortex':s.id==='missile'?'meta':s.id==='cure'?'heal':'meta',level,pureFlame:pureFlameFx});
 if(structuredResult){
  if(s.id==='disintegrate'){
   try{structuredResult.presentation=window.SamothDisintegrationFX?.play()??null;}
   catch{structuredResult.presentation=null;}
  }
  window.CompanionResultFocus?.showStructured?.(structuredResult);
 }

 if(s.id==='animateobjects'&&state.animatedObjects){let a=state.animatedObjects;window.CompanionAPI?.emitLocal('summon:created',{actor:'animated-objects',owner:'samoth',kind:'animated-objects',count:a.max,size:a.size,ac:a.ac,hpEach:a.hpEach,attackBonus:a.attackBonus,damage:{dice:`${a.damage[0]}d${a.damage[1]}`,bonus:a.damageBonus},expiresRound:a.expiresRound});}
}
async function dragonAction(type){if(window.RPGHealth?.authoritative()&&!RPGHealth.online())return message('Connexion Encounter requise.');if(type==='damage'||type==='heal'){if(window.RPGHealth?.authoritative()){if(!state.dragon||!RPGHealth.online())return message('Connexion Encounter requise.');const n=await askNumber(type==='damage'?'Dégâts au dragon':'Soins du dragon',1,1,999);if(n!==null)return type==='damage'?RPGSummons.damage('dragon',n):RPGSummons.heal('dragon',n);return}if(!state.dragon){message('Dragon absent.');return}let n=await askNumber(type==='damage'?'Dégâts au dragon':'Soins du dragon',1,0,999);if(n===null)return;transaction(type==='damage'?'Dragon blessé':'Dragon soigné',()=>{let d=state.dragon,old=d.hp;d.hp=Math.min(d.max,Math.max(0,d.hp+(type==='heal'?n:-n)));let line=`${old} → ${d.hp}/${d.max} PV.`;if(!d.hp){state.dragon=null;state.sharedResistance='';state.concentration='';line+=' Invocation terminée.';if(state.phase==='dragon')state.phase='samoth';state.rpgTableShieldActive=false;state.round++;state.eco={action:false,bonus:false,reaction:false,move:false};state.bonusSpell=false;state.leveledAction=false}return line});return}
 if(type==='dismiss'){if(!state.dragon)return;transaction('Dragon renvoyé',()=>{state.dragon=null;state.concentration='';state.sharedResistance='';if(state.phase==='dragon'){state.phase='samoth';state.rpgTableShieldActive=false;state.round++;state.eco={action:false,bonus:false,reaction:false,move:false};state.bonusSpell=false;state.leveledAction=false}return 'Concentration terminée.'});return}
 if(window.RPGHealth?.authoritative()&&!RPGSummons.attackAllowed('dragon'))return message('Dragon absent ou état incapacitant.');if(!state.dragon||state.phase!=='dragon'){message('Le dragon joue immédiatement après Samoth : terminez d’abord le tour de Samoth.');return}
 if(type==='dodge'){if(state.dragonEco.action){message('Action du dragon déjà utilisée.');return}transaction('Dragon · Esquive',()=>{state.dragonEco.action=true;return 'Les attaques contre le dragon ont désavantage jusqu’à son prochain tour.'});return}
 if(type==='rend'){window.__lastDamageComponents=null;if(state.dragonEco.rends>=2||state.dragonEco.action){message('Deux Déchirements maximum pendant son action multiple.');return}let ar=attackRoll();if(!ar)return;let r=await confirmHit('Déchirement du dragon',ar);if(!r.choice)return;transaction('Dragon · Déchirement',()=>{state.dragonEco.rends++;let hit=r.choice==='hit',d=hit?damageDice(ar.nat===20?2:1,6):null,amount=hit?d.total+9:0;state.dragonDamage+=amount;window.__lastDamageComponents=hit?[{amount,type:'perforants',source:'Déchirement du dragon'}]:[];return `${ar.nat}+10=${ar.nat+10} · ${hit?`${amount} perforants (${d.detail}+9)`:'raté'} · ${state.dragonEco.rends}/2 attaques.`});return}
 if(type==='breath'){
  if(state.dragonEco.breath||state.dragonEco.action){message('Souffle déjà utilisé.');return}
  const net=rpgSaveContext();if(net.connected&&!net.target){message('Sélectionnez une cible Encounter avant le souffle du dragon.');return}
  if(net.connected){
    let r=await choose('Souffle du dragon',`<label>Type <select name="type">${['froid','acide','feu','foudre','poison'].map(t=>`<option>${t}</option>`).join('')}</select></label><p class="jds-help"><b>JdS géré par Encounter</b><br>Cible active : ${esc(net.target.name)}</p>`,[{label:'Envoyer au MJ',value:'go'},{label:'Annuler',value:null}]);if(!r.choice)return;
    transaction('Dragon · Souffle',()=>{let d=damageDice(2,6);state.dragonEco.breath=true;sendEncounterSave({actor:'dragon',ability:'DEX',dc:18,source:'Esprit draconique · Souffle',halfOnSuccess:true,damage:d.total,damageType:r.data.type,components:[{amount:d.total,type:r.data.type}]});return `DEX DD18 · ${d.total} ${r.data.type} (${d.detail}) · JdS transmis à Encounter, moitié en réussite.`});return
  }
  let r=await choose('Souffle du dragon',`<label>Type <select name="type">${['froid','acide','feu','foudre','poison'].map(t=>`<option>${t}</option>`).join('')}</select></label><div class="field-row"><label>Échecs <input name="fail" type="number" min="0" value="1"></label><label>Réussites <input name="success" type="number" min="0" value="0"></label></div>`,[{label:'Résoudre',value:'go'},{label:'Annuler',value:null}]);if(!r.choice)return;let f=Number(r.data.fail),s=Number(r.data.success);if(!Number.isInteger(f)||!Number.isInteger(s)||f<0||s<0||f+s>50){message('Nombre de cibles invalide.');return}transaction('Dragon · Souffle',()=>{let d=damageDice(2,6),amount=f*d.total+s*Math.floor(d.total/2);state.dragonEco.breath=true;state.dragonDamage+=amount;return `DEX DD18 · ${d.total} ${r.data.type} (${d.detail}) par échec, moitié en réussite · ${amount} dégâts cumulés.`})
 }
}
function renderAnimatedObjects(){
 let box=$('#animatedObjectsPanel'),a=state.animatedObjects;
 if(!a){box?.remove();return}
 if(!box){box=document.createElement('article');box.id='animatedObjectsPanel';box.className='card full animated-objects-card';document.querySelector('#combat .samoth-cockpit')?.append(box)}
 const [dn,df]=a.damage||[1,4],busy=state.phase==='dragon'||state.eco.bonus,pending=!!a.pending;
 box.innerHTML=`<div class="animated-head"><div><div class="eyebrow">Concentration · escouade contrôlée</div><h2>✦ Objets animés</h2><p>${a.active} objets vivants / ${a.max} · ${esc(a.label)} · expire au round ${a.expiresRound}</p></div><div class="animated-count"><b>${a.active}</b><small>objets</small></div></div>
 <div class="animated-stats"><span>CA <b>${a.ac}</b></span><span>PV <b>${a.hpEach}</b> chacun</span><span>Attaque <b>+${a.attackBonus}</b></span><span>Dégâts <b>${dn}d${df}+${a.damageBonus}</b></span></div>
 <div class="animated-main"><button class="primary animated-attack" data-animated="attack" ${busy||pending?'disabled':''}>⚔ Attaquer</button><button class="ability" data-animated="defend" ${busy?'disabled':''}>Défendre</button><button class="ability" data-animated="order" ${busy?'disabled':''}>Autre ordre</button></div>
 ${pending?`<div class="animated-pending"><b>Attaque groupée en attente de résolution</b><span>${a.pending.rolls.length} jets enregistrés</span><button class="ability" data-animated="resolve">Résoudre manuellement</button></div>`:''}
 <div class="animated-foot"><span class="meta">Un ordre commun utilise l’action bonus de Samoth.</span><button class="mini danger" data-animated="dismiss">Dissiper</button></div>
 ${a.lastOrder?`<p class="animated-last">Dernier ordre · ${esc(a.lastOrder)}</p>`:''}`;
}
function animatedRolls(count,bonus){return Array.from({length:count},(_,i)=>{let nat=roll(20);return{index:i,nat,total:nat+bonus}})}
async function resolveAnimatedBatch(hits,crits=0,attackId=null){
 let a=state.animatedObjects;if(!a||!a.pending)return false;
 if(attackId&&a.pending.id!==attackId)return false;
 hits=Math.floor(Number(hits));crits=Math.floor(Number(crits)||0);
 if(!Number.isFinite(hits)||hits<0||hits>a.pending.rolls.length||crits<0||crits>hits){message('Résolution groupée invalide.');return false}
 const normal=hits-crits,[n,f]=a.damage;let total=0,parts=[];
 for(let i=0;i<normal;i++){let d=damageDice(n,f);total+=d.total+a.damageBonus;parts.push(d.total+a.damageBonus)}
 for(let i=0;i<crits;i++){let d=damageDice(n*2,f);total+=d.total+a.damageBonus;parts.push(d.total+a.damageBonus)}
 const id=a.pending.id,before=clone(state);a.lastOrder=`Attaque : ${hits} touche(s)${crits?' · '+crits+' critique(s)':''}`;a.pending=null;state.turnDamage+=total;
 commit(before,'Objets animés · attaque groupée',`${hits}/${a.max} touche(s)${crits?' · '+crits+' critique(s)':''} · ${total} dégâts cumulés · ${parts.join(' + ')||'0'}`,'spell');
 window.CompanionAPI?.emitLocal('attack:batch-resolved',{attackId:id,actor:'animated-objects',hits,crits,total,damage:{dice:`${n}d${f}`,bonus:a.damageBonus}});
 return true;
}
window.SamothAnimatedObjects={resolveBatch:resolveAnimatedBatch};
async function animatedAction(type){
 let a=state.animatedObjects;if(!a){message('Aucun objet animé.');return}
 if(window.RPGHealth?.authoritative()){if(!RPGHealth.online())return message('Connexion Encounter requise.');if(type==='resolve')return message('Résolution collective effectuée dans Encounter.');if(type==='attack'){if(state.eco.bonus&&!a.orderTargetIds)return message('Action bonus déjà utilisée.');return window.__CompanionBridge.connectedObjectsAttack();}}
 if(type==='dismiss'){stopConcentration();return}
 if(type==='resolve'){if(!a.pending)return;let r=await choose('Résoudre l’attaque groupée',`<div class="field-row"><label>Touches <input name="hits" type="number" min="0" max="${a.pending.rolls.length}" value="0"></label><label>Critiques <input name="crits" type="number" min="0" max="${a.pending.rolls.length}" value="0"></label></div><p class="meta">Indique le nombre de touches et de critiques.</p>`,[{label:'Calculer les dégâts',value:'go'},{label:'Annuler',value:null}]);if(!r.choice)return;await resolveAnimatedBatch(r.data.hits,r.data.crits,a.pending.id);return}
 if(state.phase==='dragon'||state.eco.bonus){message('Action bonus déjà utilisée.');return}
 if(type==='attack'){
   const before=clone(state),id='ao-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),rolls=animatedRolls(a.max,a.attackBonus);
   state.eco.bonus=true;a.pending={id,rolls,at:new Date().toISOString()};a.lastOrder='Attaquer';
   commit(before,'Objets animés · attaque',`${a.max} attaques · +${a.attackBonus} · jets : ${rolls.map(r=>r.nat+'→'+r.total).join(', ')}`,'action');
   window.CompanionAPI?.emitLocal('attack:batch-rolled',{attackId:id,actor:'animated-objects',count:a.max,size:a.size,bonus:a.attackBonus,rolls,damage:{dice:`${a.damage[0]}d${a.damage[1]}`,bonus:a.damageBonus}});
   return;
 }
 if(type==='defend'&&window.RPGCombatEffectsClient?.online()){RPGCombatEffectsClient.perform({family:'object:order-request',order:'defend',source:'Objets animés · Défendre'},()=>{state.eco.bonus=true;a.lastOrder='Défendre';a.orderTargetIds=null;persist();render();});return;}
 if(type==='defend'){transaction('Objets animés · ordre',()=>{state.eco.bonus=true;a.lastOrder='Défendre / tenir la position';return 'Action bonus utilisée · les objets se défendent et tiennent la position.'});window.CompanionAPI?.emitLocal('summon:order',{actor:'animated-objects',order:'defend',count:a.max});return}
 if(type==='order'){let r=await choose('Ordre aux objets animés','<label>Ordre commun<textarea name="order" rows="3" maxlength="240" placeholder="Ex. Bloquez la porte, suivez cette créature…"></textarea></label>',[{label:'Donner l’ordre',value:'go'},{label:'Annuler',value:null}]);if(!r.choice||!r.data.order.trim())return;let order=r.data.order.trim();if(window.RPGCombatEffectsClient?.online()){RPGCombatEffectsClient.perform({family:'object:order-request',order,source:'Objets animés · Ordre'},()=>{state.eco.bonus=true;a.lastOrder=order;a.orderTargetIds=null;persist();render();});return;}transaction('Objets animés · ordre',()=>{state.eco.bonus=true;a.lastOrder=order;return `Action bonus · ${order}`});window.CompanionAPI?.emitLocal('summon:order',{actor:'animated-objects',order,count:a.max});}
}
function stopConcentration(){if(!state.concentration)return;let hadObjects=!!state.animatedObjects;transaction('Concentration terminée',()=>{let prev=state.concentration;state.concentration='';state.dragon=null;state.animatedObjects=null;state.sharedResistance='';if(state.phase==='dragon'){state.phase='samoth';state.rpgTableShieldActive=false;state.round++;state.eco={action:false,bonus:false,reaction:false,move:false};state.bonusSpell=false;state.leveledAction=false}return prev+' terminé ; invocation éventuelle disparue.'});if(hadObjects)window.CompanionAPI?.emitLocal('summon:removed',{actor:'animated-objects',reason:'concentration-ended'})}
async function useAbility(id){if(id==='restShort'||id==='restLong'){rest(id==='restLong');return}if(id==='radianceTick'){
 if(state.concentration!=='Rayonnement écœurant'){message('Rayonnement écœurant doit être maintenu.');return}
 const net=rpgSaveContext();if(net.connected&&!net.target){message('Sélectionnez une cible Encounter avant de résoudre son exposition.');return}
 if(net.connected){transaction('Exposition au rayonnement',()=>{let d=damageDice(4,10);sendEncounterSave({ability:'CON',dc:18,source:'Rayonnement écœurant · exposition',damage:d.total,damageType:'radiants',components:[{amount:d.total,type:'radiants'}],failureEffect:'+1 niveau d’épuisement'});return `CON DD18 · ${d.total} radiants (${d.detail}) sur échec · aucun dégât sur réussite · +1 épuisement sur échec · JdS transmis à Encounter.`});return}
 let r=await choose('Exposition au rayonnement',`<div class="field-row"><label>Échecs <input name="fail" type="number" min="0" value="1"></label><label>Réussites <input name="success" type="number" min="0" value="0"></label></div>`,[{label:'Résoudre',value:'go'},{label:'Annuler',value:null}]);if(!r.choice)return;let f=Number(r.data.fail),s=Number(r.data.success);if(!Number.isInteger(f)||!Number.isInteger(s)||f<0||s<0||f+s>50){message('Nombre de cibles invalide.');return}transaction('Exposition au rayonnement',()=>{let d=damageDice(4,10),total=f*d.total;state.turnDamage+=total;return `CON DD18 · ${f} échec(s), ${s} réussite(s) · ${total} radiants (${d.detail}, ${d.total} par échec) et 1 épuisement par cible en échec. Aucun emplacement dépensé.`});return
}if(id==='endConcentration'){stopConcentration();return}if(id==='flame'){transaction('Flammes de magie pure',()=>{if(!state.flame&&!state.flameArmed){message('Pouvoir déjà consommé aujourd’hui.');return false}state.flameArmed=!state.flameArmed;return state.flameArmed?'Prêt : le prochain sort de dégâts sera infusé de Flammes pures.':'Déclenchement annulé.'});return}
 if(id==='wings'){if(!requireCost('reaction')||!state.wings){message('Réaction utilisée ou ailes épuisées.');return}if(!(await RPGDialogs.confirm('Une attaque vient de toucher Samoth ou une créature visible à 1,50 m ? Valider Ailes avant les dégâts : +4 CA contre cette attaque uniquement.')))return;if(!requireCost('reaction')||!state.wings)return;transaction('Ailes protectrices',()=>{state.eco.reaction=true;state.wings--;return `+4 CA à Samoth ou un allié à 1,5 m contre une attaque ; ${state.wings}/4 usages restants.`});return}
 if(id==='slotToPoints'||id==='pointsToSlot'){if(!requireCost('bonus'))return;let level=Number($('#convertLevel').value);if(id==='slotToPoints'&&(!state.slots[level]||state.sp+level>11)){message('Emplacement absent ou capacité de 10 points de sorcellerie dépassée.');return}if(id==='pointsToSlot'&&(state.sp<SP_COST[level]||state.slots[level]>=MAX[level])){message('Points insuffisants ou maximum d’emplacements atteint.');return}transaction('Incantation flexible',()=>{state.eco.bonus=true;if(id==='slotToPoints'){state.slots[level]--;state.sp+=level;return `Emplacement N${level} converti en ${level} point(s).`}state.sp-=SP_COST[level];state.slots[level]++;return `${SP_COST[level]} points convertis en emplacement N${level}.`});return}
 if(id==='vial'){if(!state.vial||state.hitDice===10){message('La fiole exige des dés de vie dépensés, une fois par jour.');return}transaction('Fiole sanguine',()=>{state.vial=0;let amount=Math.min(5,11-state.sp);state.sp+=amount;return `+${amount} point(s) de sorcellerie, ${state.sp}/11.`});return}
 if(id==='resist'){if(state.sp<1){message('Il faut 1 point de sorcellerie ordinaire.');return}transaction('Affinité élémentaire',()=>{state.sp--;state.affinityColdUntil=Date.now()+3600000;return 'Résistance au froid pendant 1 heure (1 SP consommé).'});return}
 if(id==='staffDawn'){transaction('Aube · bâton',()=>{let d=roll(6)+4,old=state.staff;state.staff=Math.min(10,state.staff+d);return `${old} → ${state.staff}/10 charges (récupération 1d6+4 = ${d}).`});return}
 if(id==='hitDice'&&window.RPGHealth?.online()){
  if(RPGHealth.busy()||state.hitDice<=0){message('Dé de vie indisponible ou soin en attente.');return}
  const n=await askNumber('Dés de vie à dépenser',1,1,state.hitDice);if(n===null||!Number.isInteger(n)||n<1||n>state.hitDice)return;
  const targets=await RPGHealth.choose({self:true});if(!targets.length||n>state.hitDice)return;
  const results=Array.from({length:n},()=>roll(6)+2),amount=results.reduce((a,b)=>a+b,0);
  if((await RPGHealth.perform({source:'Dés de vie · Samoth',amount,targetIds:targets},()=>{state.hitDice-=n;if(state.vial&&state.sp<11){state.sp+=Math.min(5,11-state.sp);state.vial=0}})))message(amount+' PV demandés à Encounter · '+n+' dé(s) de vie.');return;
 }
 if(id==='hitDice'){let n=await askNumber('Dés de vie à dépenser',1,1,state.hitDice);if(n===null)return;transaction('Dés de vie',()=>{let results=Array.from({length:n},()=>roll(6)+2),heal=results.reduce((a,b)=>a+b,0),old=state.hp;state.hp=Math.min(state.maxHp||78,state.hp+heal);state.hitDice-=n;let vial='';if(state.vial&&state.sp<11){let gain=Math.min(5,11-state.sp);state.sp+=gain;state.vial=0;vial=` · Fiole sanguine : +${gain} SP (usage du jour consommé)`}return `${n}d6+${n*2} → ${heal} PV (${old} → ${state.hp}/${state.maxHp||78})${vial}.`});return}
 if(id==='feat'||id==='intensified'){message('Don des dragons métalliques acquis au niveau 8 · 10 SP de classe.');return}}
function nextTurn(){let expired=false;transaction('Tour suivant',()=>{if(state.phase==='samoth'&&state.dragon){state.phase='dragon';state.dragonEco={action:false,move:false,rends:0,breath:false};state.dragonDamage=0;return 'Tour du dragon immédiatement après Samoth.'}let dodge=state.phase==='dragon'&&state.dragon&&!state.dragonEco.rends&&!state.dragonEco.breath&&!state.dragonEco.action;state.phase='samoth';state.rpgTableShieldActive=false;state.round++;state.eco={action:false,bonus:false,reaction:false,move:false};state.turnDamage=0;state.malachorTriggerRound=0;state.malachorPreviewRound=0;state.bonusSpell=false;state.leveledAction=false;if(state.animatedObjects&&!window.RPGHealth?.authoritative()&&state.round>=state.animatedObjects.expiresRound){expired=true;state.animatedObjects=null;if(state.concentration==='Animation d’objets')state.concentration='';return `Round ${state.round} · Animation d’objets terminée après 1 minute.`}return `${dodge?'Le dragon sans ordre a esquivé. ':''}Round ${state.round} · économie de Samoth restaurée ; concentration maintenue.`});if(expired)window.CompanionAPI?.emitLocal('summon:removed',{actor:'animated-objects',reason:'duration-ended'});if(state.phase==='dragon')view('dragon');else view('combat')}
async function rest(long){
 const title=long?'Repos long':'Repos court';
 const body=long
  ?'<div class="rest-symbol">☾</div><p class="hit-question">Effectuer un repos long ?</p><div class="rest-detail">PV, emplacements, 11 SP et usages journaliers seront restaurés. La récupération du bâton reste séparée.</div>'
  :'<div class="rest-symbol">↻</div><p class="hit-question">Effectuer un repos court ?</p><div class="rest-detail">Aucun emplacement ni SP récupéré. Les dés de vie restent à dépenser manuellement.</div>';
 const answer=window.CompanionCompact?.consumeRestConfirmation(long?'long':'short')?{choice:'yes'}:await choose(title,body,[{label:long?'Confirmer le repos long':'Confirmer le repos court',value:'yes'},{label:'Annuler',value:null}],'rest');
 if(answer.choice!=='yes')return;
 transaction(title,()=>{if(!long)return 'Les emplacements et points de sorcellerie ne reviennent pas. Dépensez les dés de vie avec le bouton Ressources ; la fiole s’active automatiquement.';let old=state.hp;
 state.hp=78;state.maxHp=78;state.tempHp=0;state.slots={...MAX};state.sp=11;state.featSp=0;state.hitDice=Math.min(11,state.hitDice+5);state.cureFree=1;state.wings=4;state.flame=1;state.flameArmed=false;state.vial=1;state.malachorUses=3;state.malachorThoughts=1;state.malachorSuggestion=1;state.malachorTriggerRound=0;state.malachorPreviewRound=0;
 // Reset complet de l'état de combat.
 state.round=1;state.phase='samoth';state.eco={action:false,bonus:false,reaction:false,move:false};state.dragonEco={action:false,move:false,rends:0,breath:false};state.turnDamage=0;state.dragonDamage=0;state.bonusSpell=false;state.leveledAction=false;state.meta='none';state.concentration='';state.dragon=null;state.animatedObjects=null;state.sharedResistance='';state.affinityColdUntil=0;state.rollMode='normal';
 castDraft={};
 return `PV ${old} → 78, ressources restaurées et état de combat remis à zéro · Tour 1 · Samoth. Bâton : récupération à l’aube séparée.`})
}
function applyIncomingHp(amount, kind) {
 const damage = kind === 'damage';
 transaction(damage ? 'Dégâts reçus' : 'Soins reçus', () => {
  const oldHp = state.hp, oldTemp = state.tempHp;
  if (damage) {
   const absorbed = Math.min(oldTemp, amount);
   state.tempHp -= absorbed;
   state.hp = Math.max(0, oldHp - (amount - absorbed));
  } else {
   state.hp = Math.min(state.maxHp || 78, oldHp + amount);
  }
  return `${amount} ${damage ? 'dégâts' : 'PV de soins'} · PV ${oldHp}→${state.hp}/${state.maxHp || 78}, temporaires ${oldTemp}→${state.tempHp}.`;
 });
 if (damage) window.RPGConcentrationLocal?.damage(amount);
}

let spellFilter='all';
function showPowerTab(tab){$$('[data-power-pane]').forEach(e=>e.classList.toggle('active',e.dataset.powerPane===tab));$$('[data-power-tab]').forEach(e=>{let active=e.dataset.powerTab===tab;e.classList.toggle('active',active);e.setAttribute('aria-pressed',String(active))})}
const mobileGroups={combat:['combat','dragon'],powers:['powers'],social:['social','inventory'],history:['history','rules']};
function updateMobileNavigation(id){let group=Object.keys(mobileGroups).find(key=>mobileGroups[key].includes(id))||'combat';$$('[data-mobile-view]').forEach(b=>{let active=b.dataset.mobileView===group;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});let labels={combat:'Samoth',dragon:'Dragon',social:'Profil',inventory:'Inventaire',history:'Journal / Notes',rules:'Règles'};$('#mobileSubnav').innerHTML=mobileGroups[group].length>1?mobileGroups[group].map(key=>`<button data-sub-view="${key}" class="${key===id?'active':''}" aria-current="${key===id?'page':'false'}">${labels[key]}</button>`).join(''):'';}
const desktopGroups={combat:[['combat','Attaques'],['dragon','Dragon']],powers:[['powers','Sorts & pouvoirs']],social:[['social','Profil'],['inventory','Inventaire']],history:[['history','Journal / Notes'],['rules','Référence']]};
const desktopNav=document.createElement('nav');desktopNav.className='samoth-desktop-nav';desktopNav.setAttribute('aria-label','Navigation principale');
const desktopSubnav=document.createElement('nav');desktopSubnav.className='samoth-desktop-subnav';desktopSubnav.setAttribute('aria-label','Sous-sections');
desktopNav.innerHTML='<button data-desktop-group="combat">Combat</button><button data-desktop-group="powers">Sorts & pouvoirs</button><button data-desktop-group="social">Social</button><button data-desktop-group="history">Journal</button>';
const desktopSubnavRow=document.createElement('div');desktopSubnavRow.className='samoth-desktop-subnav-row';desktopSubnavRow.append(desktopSubnav);
document.querySelector('.nav')?.after(desktopNav,desktopSubnavRow);
const desktopLayout=window.matchMedia('(min-width:768px)');
const saveSettings = $('[data-combat-saves]');
const tabletCombatLayout = window.matchMedia('(min-width:1040px) and (orientation:landscape)');
function placeCombatTools() {
  const tools = $('.rpg-combat-tools');
  const connect = $('.rpg-connect');
  const combat = desktopLayout.matches && desktopSubnavRow.dataset.group === 'combat';
  desktopNav.toggleAttribute('data-rpg-launcher-home', desktopLayout.matches);
  if (saveSettings) {
    const host = tabletCombatLayout.matches && desktopSubnav.querySelector('[data-desktop-view=combat].active') ? desktopSubnavRow : $('#combat');
    if (saveSettings.parentElement !== host) {
      if (host === desktopSubnavRow) desktopSubnav.after(saveSettings);
      else host.prepend(saveSettings);
    }
  }
  if (tools) {
    if (desktopLayout.matches && tools.parentElement !== desktopSubnavRow) desktopSubnavRow.append(tools);
    if (!desktopLayout.matches && tools.parentElement !== $('#combat')) $('#combat').prepend(tools);
  }
  if (connect) {
    const host = desktopLayout.matches ? desktopNav : document.body;
    if (!connect.closest('dialog') && connect.parentElement !== host) host.append(connect);
  }
}
desktopLayout.addEventListener('change',placeCombatTools);
tabletCombatLayout.addEventListener('change',placeCombatTools);
document.addEventListener('DOMContentLoaded',placeCombatTools,{once:true});
desktopNav.onclick=e=>{const key=e.target.closest('[data-desktop-group]')?.dataset.desktopGroup;if(key)view(desktopGroups[key][0][0])};
desktopSubnav.onclick=e=>{const key=e.target.closest('[data-desktop-view]')?.dataset.desktopView;if(key)view(key)};
function updateDesktopNavigation(id){const group=Object.keys(desktopGroups).find(key=>desktopGroups[key].some(([view])=>view===id))||'combat';desktopNav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.desktopGroup===group));desktopSubnavRow.dataset.group=group;desktopSubnavRow.hidden=desktopGroups[group].length===1;desktopSubnav.innerHTML=desktopGroups[group].length>1?desktopGroups[group].map(([key,label])=>`<button data-desktop-view="${key}" class="${key===id?'active':''}">${label}</button>`).join(''):'';placeCombatTools()}
function view(id){$$('.view').forEach(e=>e.classList.toggle('active',e.id===id));$$('.nav button').forEach(e=>e.classList.toggle('active',e.dataset.view===id));updateMobileNavigation(id);updateDesktopNavigation(id);placeSpellControls();if(window.matchMedia('(min-width:768px)').matches)window.scrollTo({top:0,behavior:'instant'})}
function selectedSpell(){return getSpell(state.selectedSpell)||SPELLS[0]}
function metaFits(s,meta){return meta==='none'||meta==='quick'&&s.kind!=='reaction'&&s.castTime!=='bonus'||meta==='twin'&&!!s.twin||meta==='empower'&&['attack','save','storm','automatic'].includes(s.kind)}
function spellBlocked(s){if(state.phase==='dragon')return 'Tour du dragon en cours';let meta=state.meta;if(!metaFits(s,meta))return 'Métamagie incompatible avec ce sort';let points=meta==='quick'?2:meta==='twin'?(s.lv||1):meta==='heighten'?3:meta==='empower'?1:0;if(!canPoints(points))return 'Points de sorcellerie insuffisants';let cost=s.kind==='reaction'?'reaction':s.castTime==='bonus'||meta==='quick'?'bonus':'action';if(state.eco[cost])return `${cost==='bonus'?'Action bonus':cost==='reaction'?'Réaction':'Action'} déjà utilisée`;if(cost==='action'&&state.bonusSpell&&s.lv>0&&state.bonusSpell!=='house-l1')return 'Seul un tour de magie à 1 action est possible';if(cost==='bonus'&&state.leveledAction&&!(meta==='quick'&&s.lv===1))return 'Sort de niveau déjà lancé avec l’action';if(s.lv&&!(s.id==='cure'&&state.cureFree)&&!Object.keys(MAX).some(n=>Number(n)>=s.lv&&state.slots[n]>0))return 'Aucun emplacement compatible';return ''}
function renderCastSetup(s){let d=draftFor(s),fields=[],staff=STAFF_SPELLS[s.id],staffOnly=STAFF_ONLY.has(s.id);
 if(staff){if(staffOnly)d.useStaff=true;fields.push(`<label class="staff-source-toggle ${staffOnly?'locked':''}"><span><input type="checkbox" data-cast-field="useStaff" ${d.useStaff?'checked':''} ${staffOnly?'disabled':''}> <b>Bâton</b></span><strong>${state.staff}/10 · coût ${staff.cost}</strong></label>`)}
 if(s.lv&&!staffOnly){let opts=Object.keys(MAX).map(Number).filter(n=>n>=s.lv&&state.slots[n]>0),free=s.id==='cure'&&state.cureFree;let choices=[...(free?['<option value="free">Gratuit</option>']:[]),...opts.map(n=>`<option value="${n}">N${n} · ${state.slots[n]} restant(s)</option>`)];let value=free&&d.free?'free':opts.includes(Number(d.level))?String(d.level):free?'free':String(opts[0]||'');d.free=value==='free';d.level=d.free?1:Number(value);fields.push(`<label class="cast-choice compact-field">Emplacement<select data-cast-field="${free?'free':'level'}" id="castLevel" ${d.useStaff?'disabled':''}>${choices.join('')}</select></label>`)}
 if(s.id==='orb')fields.push(`<label class="cast-choice compact-field">Dégâts<select data-cast-field="element">${['froid','acide','feu','foudre','poison','tonnerre'].map(t=>`<option ${d.element===t?'selected':''}>${t}</option>`).join('')}</select></label>`);
 if(s.id==='dragonbreath')fields.push(`<label class="cast-choice compact-field">Souffle<select data-cast-field="element">${['froid','acide','feu','foudre','poison'].map(t=>`<option ${d.element===t?'selected':''}>${t}</option>`).join('')}</select></label>`);
 if(s.id==='animateobjects')fields.push(`<label class="cast-choice compact-field">Taille des objets<select data-cast-field="objectSize">${Object.values(ANIMATED_OBJECT_PROFILES).map(p=>`<option value="${p.key}" ${d.objectSize===p.key?'selected':''}>${p.label} · ${p.max} objet${p.max>1?'s':''}</option>`).join('')}</select></label>`);
 if(['save','storm'].includes(s.kind)&&!spellPotentialsActive()){const net=rpgSaveContext();if(net.connected)fields.push(`<div class="jds-help"><b>JdS géré par Encounter</b><br>${net.target?'Cible active : '+esc(net.target.name):'Sélectionnez une cible dans RPG Connect avant de lancer.'}</div>`);else if(s.id==='disintegrate')fields.push(`<label class="compact-field">JdS DEX<select data-cast-field="disintegrationSave"><option value="fail" ${d.disintegrationSave!=='success'?'selected':''}>Échec</option><option value="success" ${d.disintegrationSave==='success'?'selected':''}>Réussite</option></select></label>`);else fields.push(`<label class="compact-field">Échecs JdS<input data-cast-field="fail" type="number" min="0" max="50" inputmode="numeric" value="${Number.isInteger(d.fail)?d.fail:1}"></label>`,`<label class="compact-field">Réussites JdS<input data-cast-field="success" type="number" min="0" max="50" inputmode="numeric" value="${Number.isInteger(d.success)?d.success:0}"></label>`)}
 if(s.kind==='summon')fields.push(`<label class="cast-choice compact-field">Résistance<select data-cast-field="resistance">${['froid','acide','feu','foudre','poison'].map(t=>`<option ${d.resistance===t?'selected':''}>${t}</option>`).join('')}</select></label>`);
 if(s.id==='wall'&&state.concentration==='Mur de glace')fields.push(`<div class="jds-help"><button class="ability" data-wall-roll="appearance" ${state.iceWallAppearanceRolled?'disabled':''}>Apparition · 10d6 froid</button><button class="ability" data-wall-roll="breach">Rideau glacé · 5d6 froid</button><small>Apparition : créatures dont le mur coupe l’espace. Rideau : première traversée pendant un tour après destruction d’une section (CA 12, 30 PV, vulnérabilité au feu).</small></div>`);
 $('#castSetup').innerHTML=fields.length?`<div class="cast-fields compact-cast-fields">${fields.join('')}</div>`:'';
 $('#castSetup').hidden=!fields.length;
 let level=$('#castLevel');if(level)level.value=d.free?'free':String(d.level);
}
function spellRollSummary(s,level=s.lv,element){
 const formula=spellDice(s,level||s.lv).join('d');
 const bonus=s.flatBonus||(s.cold||s.id==='orb'&&element==='froid'?3:0);
 const damage=`${formula}${bonus?` + ${bonus}`:''}`;
 if(s.kind==='attack')return `Attaque +10 · ${damage}`;
 if(s.kind==='save')return `${s.save} DD 18 · ${damage} ${s.cold?'froid':s.element||''}`.trim();
 if(s.kind==='storm')return 'DEX DD 18 · 2d8 contondant + 4d6 froid + 3';
 if(s.kind==='heal')return `${level||1}d8 + ${SamothFeatRules.healingModifier(state)} PV`;
 if(s.id==='radiance')return 'CON DD 18 · 4d10 radiants';
 if(s.id==='dragonbreath')return 'DEX DD 18 · 3d6';
 return '';
}
function renderCombatSelector(){let selected=selectedSpell();state.selectedSpell=selected.id;let select=$('#combatSpell');
 const normal=[...new Set(SPELLS.filter(s=>!STAFF_ONLY.has(s.id)).map(s=>s.lv))].sort((a,b)=>a-b).map(lv=>`<optgroup label="${lv?'Niveau '+lv+' · '+state.slots[lv]+'/'+MAX[lv]+' emplacements':'Tours de magie · illimités'}">${SPELLS.filter(s=>s.lv===lv&&!STAFF_ONLY.has(s.id)).map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</optgroup>`).join('');
 const staffOnly=['hands','fog','storm','cone','wall'].map(id=>STAFF_SPELLS[id]).filter(Boolean);
 const staffGroup=`<optgroup label="Bâton de confluence · ${state.staff}/10 charges">${staffOnly.map(s=>`<option value="${s.id}">${esc(s.name)} · ${s.cost} charge${s.cost>1?'s':''}</option>`).join('')}</optgroup>`;
 select.innerHTML=normal+staffGroup;select.value=selected.id;
 let role=spellRole(selected),iceKey=selected.id+(selected.id==='orb'?':'+(draftFor(selected).element||'froid'):''),isIce=role==='froid'||selected.cold===true||['vortex','cone','storm','hands','wall','fog','rayon','frostbite'].includes(selected.id),draft=draftFor(selected),staff=STAFF_SPELLS[selected.id],usingStaff=!!(staff&&draft.useStaff),blocked=usingStaff?(state.phase==='dragon'?'Tour du dragon en cours':state.eco.action?'Action déjà utilisée':state.staff<staff.cost?'Charges du bâton insuffisantes':''):spellBlocked(selected),cost=selected.kind==='reaction'?'Réaction':usingStaff?'Action':selected.castTime==='bonus'?'Action bonus':state.meta==='quick'?'Action bonus':'Action',chosenLevel=selected.lv&&draft.level>=selected.lv&&state.slots[draft.level]?draft.level:selected.lv,slots=usingStaff?`Bâton · ${state.staff}/10 charges · coût ${staff.cost}`:selected.lv?selected.id==='cure'&&state.cureFree&&draft.free?'usage gratuit disponible':`N${chosenLevel} · ${state.slots[chosenLevel]??0}/${MAX[chosenLevel]??0} disponibles`:'Tour de magie · illimité';$('#combat').dataset.spellRole=role;
 if(iceKey!==lastIceSelection){lastIceSelection=iceKey;let picker=document.querySelector('.caster-picker');if(picker){picker.classList.remove('ice-pulse');if(isIce){void picker.offsetWidth;picker.classList.add('ice-pulse');clearTimeout(renderCombatSelector.icePulseTimer);renderCombatSelector.icePulseTimer=setTimeout(()=>picker.classList.remove('ice-pulse'),900)}}}const resource=$('#casterResource');resource.textContent=slots;$('#combatPreview').innerHTML=`<div class="caster-preview role-${role}"><div><h3>${esc(selected.name)}</h3><small>${esc(spellRollSummary(selected,draft.level,draft.element)||ROLE_LABEL[role])}</small></div><div class="caster-facts"><span>${cost}</span><span>${esc(selected.range||'Bâton')}</span>${selected.concentration?'<span>Concentration</span>':''}</div></div>`;const previewIcon=window.SamothGrimoireV2?.icon(selected.id);
 const preview=$('#combatPreview .caster-preview');
 if(previewIcon)preview.prepend(previewIcon);
 preview.querySelector('h3').parentElement.append(resource);
 renderCastSetup(selected);$('#combatCast').dataset.cast=selected.id;$('#combatCast').textContent=`Lancer ${selected.name}`;$('#combatCast').disabled=!!blocked;$('#combatBlocked').textContent=blocked;$('#attackControls').hidden=selected.kind!=='attack';$('#flameState').textContent=state.flameArmed?'Armées':state.flame?'1/1':'0/1';let flame=$('#flameQuick');flame.classList.toggle('armed',!!state.flameArmed);flame.disabled=!state.flame&&!state.flameArmed;flame.querySelector('b').textContent=state.flameArmed?'Flammes pures armées':state.flame?'Armer Flammes pures':'Flammes pures utilisées';flame.querySelector('small').textContent=state.flameArmed?'Prochain sort de niveau infligeant des dégâts · toucher pour désarmer':state.flame?'1 usage · +1d10 radiant par niveau du sort':'Rechargement au repos long';}
function rollIceWallDamage(phase){
 if(state.concentration!=='Mur de glace'||(phase==='appearance'&&state.iceWallAppearanceRolled))return;
 const appearance=phase==='appearance';
 const count=appearance?10:5;
 const ability=appearance?'DEX':'CON';
 const damage=damageDice(count,6,true);
 const affinity=state.iceWallAffinityUsed?0:3;
 const full=damage.total+affinity;
 const title='Mur de glace · '+(appearance?'Apparition':'Rideau glacé');
 const detail=`${count}d6 froid (${damage.detail})${affinity?' +3 affinité':''} · JdS ${ability} DD18 · ${full} si échec, ${Math.floor(full/2)} si réussite · résolution par le MJ.`;
 transaction(title,()=>{
  state.iceWallAffinityUsed=true;
  if(appearance)state.iceWallAppearanceRolled=true;
  return detail;
 });
 window.CompanionResultFocus?.showStructured?.({eventId:crypto.randomUUID(),title,damages:[{type:'froid',amount:full,formula:count+'d6',dice:damage.dice,bonus:affinity}],potential:true});
}

function renderStaffCombat(){const box=$('#staffCombat');if(!box)return;const actionBusy=state.phase==='dragon'||state.eco.action;const order=['hands','fog','vortex','storm','cone','wall'];box.innerHTML=`<div class="staff-combat-head"><div><div class="eyebrow">Bâton de confluence · source magique</div><h2>Bâton de Samoth</h2><p>Les sorts ci-dessous consomment des charges, pas d’emplacement. Vortex reste également disponible depuis le grimoire avec un emplacement.</p></div><div class="staff-charge-orb"><b>${state.staff}</b><small>/ 10 charges</small></div></div><div class="staff-pips">${Array.from({length:10},(_,i)=>`<span class="${i<state.staff?'on':''}"></span>`).join('')}</div><div class="staff-spells">${order.map(id=>{let s=STAFF_SPELLS[id],disabled=actionBusy||state.staff<s.cost;return `<button class="staff-spell staff-${id}" data-staff-spell="${id}" ${disabled?'disabled':''}><span><b>${s.name}</b><small>${s.desc}</small></span><strong>${s.cost} charge${s.cost>1?'s':''}</strong></button>`}).join('')}</div>`;}
async function useStaffSpell(id){const s=STAFF_SPELLS[id];if(!s)return;if(!requireCost('action'))return;if(state.staff<s.cost){message('Charges insuffisantes pour '+s.name+'.');return}const saveLike=s.kind==='save'||s.kind==='storm',rpgSave=rpgSaveContext({targetMode:s.targetMode||'single'}),networkSave=saveLike&&rpgSave.connected&&!spellPotentialsActive();if(networkSave&&!rpgSave.target){message('Sélectionnez une cible Encounter avant de lancer ce sort avec le bâton.');return}let fail=0,success=0;if(saveLike&&!networkSave&&!spellPotentialsActive()){let r=await choose(s.name,`<p class="jds-help"><b>Combien de créatures sont dans la zone ?</b><br>Échec = nombre de créatures qui ratent leur JdS DD18 ; Réussite = nombre qui réussissent.</p><div class="field-row"><label>Échecs au JdS <input name="fail" type="number" min="0" max="50" value="1"></label><label>Réussites au JdS <input name="success" type="number" min="0" max="50" value="0"></label></div>`,[{label:'Lancer avec le bâton',value:'go'},{label:'Annuler',value:null}]);if(!r.choice)return;fail=Number(r.data.fail);success=Number(r.data.success);if(!Number.isInteger(fail)||!Number.isInteger(success)||fail<0||success<0||fail+success>50){message('Nombre de cibles invalide.');return}}
 const before=clone(state);state.staff-=s.cost;state.eco.action=true;let detail=`${s.cost} charge(s) dépensée(s) · ${state.staff}/10 restantes.`,pending=0,networkSavePayload=null,result=null;
 if(id==='hands'||id==='vortex'||id==='cone'){const [n,diceFaces]=s.dice,d=damageDice(n,diceFaces,true,false);let full=d.total+3,half=Math.floor(full/2),components=[{amount:full,type:'froid'}];if(networkSave){networkSavePayload={ability:s.save,dc:18,source:'Bâton · '+s.name,targetMode:s.targetMode||'single',damageRollMode:'shared',halfOnSuccess:true,damage:full,damageType:'froid',components};detail+=` ${s.save} DD18 · JdS confié à Encounter sur ${rpgSave.target.name} · ${full} froid sur échec, ${half} sur réussite (dés ${d.detail} +3 affinité).`}else if(spellPotentialsActive()){result=spellSaveResult('Bâton · '+s.name,s.save,components,true);detail+=' '+result.detail;}else{pending=fail*full+success*half;detail+=` ${s.save} DD18 · ${fail} échec(s), ${success} réussite(s) · ${pending} dégâts cumulés · ${full} par échec, ${half} par réussite (dés ${d.detail} +3 affinité).`}}
 else if(id==='storm'){let a=damageDice(2,8),b=damageDice(4,6,true),full=a.total+b.total+3,half=Math.floor(full/2),components=[{amount:a.total,type:'contondants'},{amount:b.total+3,type:'froid'}];if(networkSave){networkSavePayload={ability:'DEX',dc:18,source:'Bâton · '+s.name,targetMode:s.targetMode||'single',damageRollMode:'shared',halfOnSuccess:true,damage:full,damageType:'mixte',components};detail+=` DEX DD18 · JdS confié à Encounter sur ${rpgSave.target.name} · ${full} mixtes sur échec, ${half} environ sur réussite (2d8 contondant + 4d6 froid +3).`}else if(spellPotentialsActive()){result=spellSaveResult('Bâton · '+s.name,s.save,components,true);detail+=' '+result.detail;}else{pending=fail*full+success*half;detail+=` DEX DD18 · ${fail} échec(s), ${success} réussite(s) · ${pending} dégâts cumulés · ${full} par échec, ${half} par réussite (2d8 contondant + 4d6 froid +3).`}}
 else if(id==='fog'){state.rpgConcentrationInstance=crypto.randomUUID();state.concentration='Nappe de brouillard';detail+=' Zone fortement obscurcie créée · concentration active.';}
 else if(id==='wall'){applyCast(s,0,'none',false,{cost:'action',points:0});state.iceWallAffinityUsed=false;state.iceWallAppearanceRolled=false;detail+=' Mur de glace dressé · concentration active ; dégâts/sections à résoudre selon la table.';}
 state.turnDamage+=pending;commit(before,'Bâton · '+s.name,detail,'staff',{kind:id,level:s.cost});if(result)window.CompanionResultFocus?.showStructured?.(result);if(networkSavePayload&&!sendEncounterSave(networkSavePayload))message('JdS non transmis : vérifiez la connexion RPG Connect.');}

/* Vestige de Malachor : l'état exalté n'est pas débloqué. */
function renderMalachor(){
 const box=document.getElementById('malachorState');if(!box)return;
 box.value=state.malachorStage;
 const awake=state.malachorStage==='awakened';
 const confirmed=state.malachorTriggerRound===state.round,preview=malachorPreviewAvailable();
 const count=document.getElementById('malachorUses');if(count)count.textContent=(state.malachorUses??3)+'/3';
 $('#malachorStageLabel').textContent=awake?'Éveillé':'Dormant';
 $('#malachorEmprise').textContent=(awake?'3d8 · 4,5 m':'2d8 · 3 m')+(confirmed?' · déclenchable':preview?' · confirmer les dégâts N1+ à l’activation':' · après dégâts N1+');
 $('#malachorStatus').textContent='Résistance psychique · Télépathie réciproque à vue, 18 m · DD 17.';
 $('#malachorThoughts').textContent=state.malachorThoughts+'/1';
 $('#malachorSuggestionUses').textContent=state.malachorSuggestion+'/1';
 $('#malachorLocalSave').hidden=!!window.RPGConnect?.getStatus?.()?.controlled||(!confirmed&&!preview)||state.eco.bonus||!state.malachorUses||state.phase==='dragon';
 for(const b of document.querySelectorAll('[data-malachor]')){
  const action=b.dataset.malachor;
  if(action==='push'||action==='pull')b.disabled=state.malachorUses<=0||state.eco.bonus||(!confirmed&&!preview)||state.phase==='dragon';
  if(action==='thoughts')b.disabled=!state.malachorThoughts||state.eco.action||state.phase==='dragon';
  if(action==='suggestion')b.disabled=!awake||!state.malachorSuggestion||state.eco.action||state.phase==='dragon';
 }
 const suggestion=document.getElementById('malachorSuggestion');if(suggestion)suggestion.hidden=!awake;
 const curse=document.getElementById('malachorCurse');if(curse)curse.textContent=state.malachorCurseReady?'Écho de Vecna · prochain sort':'Écho de Vecna · résolu';
}
function malachorCurse(){
 if(!state.malachorCurseReady)return '';
 state.malachorCurseReady=false;
 const d20=roll(20);
 if(d20>=13)return ' · Écho de Vecna : SAG '+d20+' contre DD13 — réussi.';
 const damage=roll(6)+roll(6);
 if(!window.RPGHealth?.authoritative()){
  const effective=Math.floor(damage/2),absorbed=Math.min(state.tempHp,effective);
  state.tempHp-=absorbed;state.hp=Math.max(0,state.hp-(effective-absorbed));
  return ' · Écho de Vecna : SAG '+d20+' contre DD13 — échec, '+damage+' psychiques bruts, '+Math.floor(damage/2)+' après résistance.';
 }
 return ' · Écho de Vecna : SAG '+d20+' contre DD13 — échec, '+damage+' psychiques à faire appliquer par Encounter (ne modifie pas les PV du MJ).';
}
async function useMalachor(type){
 if(type==='aube'){transaction('Malachor · nouvelle aube',()=>{state.malachorCurseReady=true;return 'Écho de Vecna réarmé à l’aube.'});return}
 if(type==='thoughts'||type==='suggestion'){
  if(state.phase==='dragon'||state.eco.action)return message('Malachor : action indisponible.');
  if(type==='thoughts'&&!state.malachorThoughts||type==='suggestion'&&(state.malachorStage!=='awakened'||!state.malachorSuggestion))return;
  const name=type==='thoughts'?'Détection des pensées':'Suggestion';
  const spell={name,lv:2,concentration:true};
  const guard=usableSpell(spell,2,'none',true);
  if(!guard)return;
  const before=clone(state);
  if(type==='thoughts')state.malachorThoughts--;else state.malachorSuggestion--;
  const curse=malachorCurse();
  state.eco.action=true;state.leveledAction=true;
  state.rpgConcentrationInstance=crypto.randomUUID();
  state.dragon=null;state.animatedObjects=null;state.sharedResistance='';
  state.concentration=name;
  commit(before,'Malachor · '+name,'Sans emplacement ni composantes · concentration '+(type==='suggestion'?'jusqu’à 8 h · SAG DD17.':'jusqu’à 1 min.')+curse,'spell');
  return;
 }
 if(type!=='push'&&type!=='pull')return;
 if(state.phase==='dragon'||state.eco.bonus||state.malachorUses<=0||(state.malachorTriggerRound!==state.round&&!malachorPreviewAvailable()))return message('Emprise : action bonus après les dégâts d’un sort N1+ du même tour, 3 utilisations/repos long.');
 const pendingConfirmation=state.malachorTriggerRound!==state.round;
 if(pendingConfirmation){
  if($('#resolution').open)return;
  const round=state.round;
  const answer=await choose('Emprise gravitationnelle','<p>Le sort de niveau 1 ou supérieur a-t-il effectivement infligé des dégâts durant ce tour ?</p>',[{label:'Dégâts confirmés',value:'yes'},{label:'Annuler',value:null}]);
  if(answer.choice!=='yes'||state.round!==round||state.phase==='dragon'||state.eco.bonus||state.malachorUses<=0||!malachorPreviewAvailable())return;
 }
 const controlled=!!window.RPGConnect?.getStatus?.()?.controlled,target=window.RPGConnect?.getStatus?.()?.target;
 if(controlled&&!target)return message('Sélectionnez une cible dans Encounter avant Emprise gravitationnelle.');
 const awake=state.malachorStage==='awakened',diceCount=awake?3:2,range=awake?'4,5 m':'3 m',d=damageDice(diceCount,8);
 if(controlled){
  const payload={ability:'FOR',dc:17,source:'Malachor · Emprise gravitationnelle',targetMode:'single',damageRollMode:'shared',halfOnSuccess:true,damage:d.total,damageType:'force',components:[{amount:d.total,type:'force',dice:d.dice,formula:diceCount+'d8'}],failureEffect:(type==='push'?'Pousser':'Attirer')+' '+range+' (sur échec uniquement)'};
  if(!sendEncounterSave(payload))return message('JdS non transmis à Encounter. Vérifiez la connexion.');
 }
 const failed=$('#malachorSave').value==='fail';
 const amount=failed?d.total:Math.floor(d.total/2);
 transaction('Malachor · Emprise gravitationnelle',()=>{
  if(pendingConfirmation){state.malachorTriggerRound=state.round;state.malachorPreviewRound=0;}
  state.eco.bonus=true;state.malachorUses--;
  if(!controlled)state.turnDamage+=amount;
  const movement=(type==='push'?'Pousser':'Attirer')+' de '+range;
  const result=controlled?`JdS confié à Encounter · ${d.total} force sur échec et ${movement.toLowerCase()} ; moitié sur réussite`:`${failed?'Échec':'Réussite'} · ${amount} dégâts de force · ${failed?movement:'aucun déplacement'}`;
  return `FOR DD17 · ${result} · ${state.malachorUses}/3 usages.`;
 });
}

function render(){renderMalachor();$("#hp").max=state.maxHp||78;$("#healthMaxHp").textContent="PV · max "+(state.maxHp||78);document.querySelectorAll('[data-rollmode]').forEach(b=>b.classList.toggle('on',b.dataset.rollmode===state.rollMode));document.querySelectorAll('[data-dragon-rollmode]').forEach(b=>{const active=b.dataset.dragonRollmode===state.dragonRollMode;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active));});const d=state.dragon,dragonPhase=state.phase==='dragon';$('#hp').value=state.hp;$('#tempHp').value=state.tempHp||'';$('#turn').textContent=state.round;$('#round').textContent=state.round;$('#actor').textContent=dragonPhase?'Dragon':'Samoth';$('#damageTurn').textContent=dragonPhase?state.dragonDamage:state.turnDamage;$('#damageActor').textContent=dragonPhase?'par le dragon':'par Samoth';$('#concText').textContent=state.concentration||'Aucune';$('#concButton').classList.toggle('used',!state.concentration);$('#nextTurn').textContent=dragonPhase?'Fin du tour du dragon ›':d?'Tour du dragon ›':'Round suivant ›';$('#undo').disabled=!state.undo;renderResources();renderSpellList();
 $$('[data-econ]').forEach(b=>{let key=b.dataset.econ,used=dragonPhase?(key==='action'?state.dragonEco.action||state.dragonEco.rends>=2&&state.dragonEco.breath:key==='move'?state.dragonEco.move:key==='reaction'?state.eco.reaction:false):state.eco[key];b.classList.toggle('used',!!used);b.querySelector('small').textContent=used?'Utilisée':key==='move'?(dragonPhase?'9 / 18 m':'9 m'):'Libre';b.disabled=dragonPhase&&key==='bonus'});
 renderCombatSelector();renderAnimatedObjects();$$('[data-cast]').forEach(b=>{if(b.id==='combatCast')return;let s=getSpell(b.dataset.cast);if(!s)return;let reason=spellBlocked(s)||(b.classList.contains('dragon-summon')&&d?'Dragon déjà invoqué':'');b.disabled=!!reason;b.title=reason});
 $$('[data-ability="wings"]').forEach(b=>b.disabled=dragonPhase||state.eco.reaction||!state.wings);
 $$('[data-ability="radianceTick"]').forEach(b=>b.disabled=state.concentration!=='Rayonnement écœurant');
 $('#dragonStatus').textContent=d?`· ${d.hp}/${d.max} PV${d.tempHp?" · "+d.tempHp+" PV temp":""}${d.conditions?.length?" · "+d.conditions.map(c=>c.name).join(", "):""}`:'· non invoqué';$('#dragonResistance').textContent=d?`Résistance partagée : ${state.sharedResistance}.`:'La convocation exige un emplacement N5 et la concentration.';$('#dragonTurnState').textContent=d?`${dragonPhase?'À jouer maintenant':'Attend son tour'} · Déchirements ${state.dragonEco.rends}/2 · Souffle ${state.dragonEco.breath?'utilisé':'libre'} · ${state.dragonDamage} dégâts ce tour.`:'Invoquez-le depuis Combat ou Sorts.';
 $$('[data-dragon="rend"],[data-dragon="breath"],[data-dragon="dodge"]').forEach(b=>b.disabled=!d||!dragonPhase||state.dragonEco.action||(b.dataset.dragon==='rend'&&state.dragonEco.rends>=2)||(b.dataset.dragon==='breath'&&state.dragonEco.breath)||(b.dataset.dragon==='dodge'&&(state.dragonEco.rends>0||state.dragonEco.breath)));
 renderCockpit();renderInventory();renderHistory();}
const cockpitResources = [
  ['sp', 'Points de sorcellerie', 11],
  ...Object.entries(MAX).map(([level, max]) => ['slot-' + level, 'N' + level, max]),
  ['staff', 'Bâton de confluence', 10],
  ['flame', 'Flammes pures', 1],
];
function cockpitResourceValue(key) {
  return key.startsWith('slot-') ? state.slots[key.slice(5)] : state[key];
}
function renderCockpit() {
  const panel = $('#cockpitResources');
  if (!panel.children.length) {
    const icons = {sp:'sorcery', staff:'staff', flame:'flame'};
    panel.innerHTML = cockpitResources.map(([key, label]) => `<div class="cockpit-resource" data-resource-row="${key}">
      <svg class="cockpit-resource-icon" aria-hidden="true"><use href="assets/samoth-resources.svg#${icons[key] || 'slot'}"/></svg>
      <span>${label}</span><output></output><button type="button" data-resource="${key}" data-step="-1" aria-label="Diminuer ${label}">−</button>
      <button type="button" data-resource="${key}" data-step="1" aria-label="Augmenter ${label}">+</button>
    </div>`).join('');
  }
  cockpitResources.forEach(([key, , max], index) => {
    const row = panel.children[index];
    const value = cockpitResourceValue(key);
    row.querySelector('output').value = `${value}/${max}`;
    row.querySelector('[data-step="-1"]').disabled = value <= 0 || (key === 'flame' && state.flameArmed);
    row.querySelector('[data-step="1"]').disabled = value >= max || (key === 'flame' && state.flameArmed);
  });

  const quickIds = (window.SamothGrimoireV2?.getCombatShortcuts() ?? [])
    .filter(id => SPELLS.some(spell => spell.id === id && !STAFF_ONLY.has(id)));
  const shortcuts = $('#cockpitFavorites');
  if (shortcuts.dataset.spellIds !== quickIds.join(',')) {
    shortcuts.replaceChildren(...quickIds.map(id => getSpell(id)).filter(Boolean).map(spell => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ability';
      button.dataset.quickSpell = spell.id;
      const icon = window.SamothGrimoireV2?.icon(spell.id);
      if (icon) button.append(icon);
      const label = document.createElement('span');
      label.className = 'quick-spell-name';
      label.textContent = spell.name;
      button.append(label);
      return button;
    }));
    shortcuts.dataset.spellIds = quickIds.join(',');
    shortcuts.hidden = quickIds.length === 0;
  }
  shortcuts.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.quickSpell === state.selectedSpell));
  });
  $('#cockpitDragonStatus').textContent = state.dragon
    ? `${state.dragon.hp}/${state.dragon.max} PV${state.phase === 'dragon' ? ' · À jouer' : ''}`
    : 'Non invoqué';
}
$('#cockpitResources').onclick = event => {
  const button = event.target.closest('button[data-resource]');
  if (!button || button.disabled || pendingHitDecision) return;
  const [key, label, max] = cockpitResources.find(([id]) => id === button.dataset.resource);
  const old = cockpitResourceValue(key);
  const next = Math.max(0, Math.min(max, old + Number(button.dataset.step)));
  if (next === old) return;
  const before = clone(state);
  if (key.startsWith('slot-')) state.slots[key.slice(5)] = next;
  else state[key] = next;
  commit(before, 'Ressource ajustée', `${label} : ${old} → ${next}/${max}.`, 'resource');
};
$('#cockpitFavorites').onclick = event => {
  const button = event.target.closest('button[data-quick-spell]');
  if (!button) return;
  const select = $('#combatSpell');
  select.value = button.dataset.quickSpell;
  select.dispatchEvent(new Event('change', {bubbles:true}));
};
$('#manageCockpitFavorites').onclick = () => {
  showPowerTab('spells');
  view('powers');
};
$('#cockpitPowers').onclick = () => { view('powers'); showPowerTab('resources'); };
$('#cockpitDragon').onclick = () => view('dragon');

function renderResources(){
 $('#resourcesBody').innerHTML=`<div class="resource-flow">
   <div class="resource-orb resource-orb-sp"><span>SP</span><strong>${state.sp}</strong><small>/ 11</small></div>
   <div class="resource-flow-copy"><b>Réserve de sorcellerie</b><small>11 points maximum · aucune réserve séparée</small></div>
   <button class="resource-action" data-ability="hitDice"><span><img class="ds-icon" src="assets/icons/gold/v1.0.1/webp/statistics/hit-dice.webp" width="19" height="19" alt=""> Dés de vie</span><strong>${state.hitDice}/11</strong><small>Dépenser</small></button>
 </div>`;
 const options=[['none','Aucune','Sort normal',0],['quick','Accéléré','Action → bonus',2],['twin','Jumeau','Deux cibles · coût du niveau',1],['empower','Renforcé','Relance 3 dés faibles',1]];
 $('#combatSp').textContent=`${state.sp}/11 SP`;
 $('#metaBody').innerHTML=options.map(([key,label,description,cost])=>{let selected=state.meta===key,spell=selectedSpell(),points=key==='twin'?(spell.lv||1):cost,unavailable=state.phase==='dragon'||!canPoints(points)||!metaFits(spell,key),price=key==='none'?'':key==='twin'?points+(spell.lv?'+':'')+' SP':cost+' SP';return `<button class="meta-chip ${selected?'selected':''}" data-meta="${key}" aria-pressed="${selected}" aria-label="${label}${price?' · '+price:''} · ${description}" title="${unavailable&&!metaFits(spell,key)?'Non applicable à '+spell.name:description}" ${unavailable?'disabled':''}><span>${label}</span>${price?`<small>${price}</small>`:''}</button>`}).join('');
 $('#metaStatus').textContent=state.phase==='dragon'?'Tour du dragon':state.meta==='none'?'Choisir avant le sort':`${options.find(option=>option[0]===state.meta)?.[1]||'Métamagie'} · ${options.find(option=>option[0]===state.meta)?.[2]||''}`;

 $('#convertLevel').innerHTML=Object.keys(MAX).filter(n=>Number(n)<=5).map(n=>`<option value="${n}">Niveau ${n} · coût ${SP_COST[n]} SP</option>`).join('');
 $('#chargesBody').innerHTML=`<div class="power-stack">
   <div class="power-ribbon staff"><div><small>Bâton de confluence</small><b>${state.staff}/10 charges</b><span>Mains 1 · Brouillard 1 · Vortex 3 · Grêle 4 · Cône 5 · Mur 4</span></div><button class="power-ribbon-action" data-ability="staffDawn">Aube · récupérer</button></div>
   <div class="power-ribbon wings"><div><small>Réaction défensive</small><b>Ailes protectrices · ${state.wings}/4</b><span>+4 CA à Samoth ou un allié proche</span></div><button class="power-ribbon-action" data-ability="wings">Déployer</button></div>
   <div class="power-ribbon flame"><div><small>Puissance draconique</small><b>Flammes pures · ${state.flame}/1</b><span>Activation depuis Combat</span></div></div>
   <div class="power-ribbon heal"><div><small>Présent draconique</small><b>Soins gratuit · ${state.cureFree}/1</b><span>Sans emplacement de sort</span></div></div>
   <button class="power-resist" data-ability="resist"><span>Résistance au froid</span><strong>1 SP</strong></button>
 </div>`;
}
function placeSpellControls(){
 const controls=$('#sharedCastControls');
 const inBook=$('#powers').classList.contains('active')&&$('[data-power-pane="spells"]').classList.contains('active');
 const target=inBook&&$('#bookCastHome')||$('#combatCastHome');
 if(controls.parentElement!==target)target.append(controls);
}
const SPELL_SCHOOL={disintegrate:'Transmutation',rayon:'Évocation',water:'Transmutation',frostbite:'Évocation',illusion:'Illusion',magehand:'Invocation',prestidigitation:'Transmutation',shield:'Abjuration',orb:'Évocation',bindingice:'Évocation',dragonbreath:'Transmutation',cure:'Évocation',haste:'Transmutation',counter:'Abjuration',vortex:'Évocation',invisibility:'Illusion',radiance:'Évocation',dragon:'Invocation',animateobjects:'Transmutation'};
function renderSpellList(){
 const controls=$('#sharedCastControls');
 const savedScroll=$('.samoth-book-list')?.scrollTop||0;
 const descriptionOpen=!!$('.samoth-book-sheet .spell-doc')?.open;
 $('#combatCastHome').append(controls);
 const slots=Object.keys(MAX).map(n=>`<div class="slot-group"><b>N${n}</b><div class="dots" aria-label="Emplacements de niveau ${n}">${Array.from({length:MAX[n]},(_,i)=>`<button class="dot ${i<state.slots[n]?'on':''}" data-slot-level="${n}" data-slot-index="${i}" aria-label="Niveau ${n}, emplacement ${i+1} ${i<state.slots[n]?'disponible':'utilisé'}" title="Ajuster manuellement les emplacements"></button>`).join('')}</div><small>${state.slots[n]}/${MAX[n]}</small></div>`).join('');
 let sections=[...new Set(SPELLS.filter(s=>!STAFF_ONLY.has(s.id)).map(s=>s.lv))].sort((a,b)=>a-b).map(lv=>{let visible=SPELLS.filter(s=>s.lv===lv&&!STAFF_ONLY.has(s.id));if(!visible.length)return '';return `<article class="card full spell-section"><h2>${lv?'Niveau '+lv:'Tours de magie'}</h2><div class="spell-grid">${visible.map(s=>{let role=spellRole(s),rawSource=SPELL_SOURCE[s.id]||'',source=rawSource.startsWith('http')?rawSource:rawSource?'https://www.aidedd.org/dnd/sorts.php?vf='+rawSource:'';return `<article class="spell role-${role}"><div class="eyebrow">${s.kind==='reaction'?'Réaction':s.castTime==='bonus'?'Action bonus':'Action'} · ${SPELL_SCHOOL[s.id]||ROLE_LABEL[role]}</div><h3>${esc(s.name)}</h3><div class="meta">${esc(s.range)}${s.concentration?' · concentration':''}${s.id==='cure'&&state.cureFree?' · usage gratuit disponible':''}</div><p class="spell-summary">${esc(spellRollSummary(s,s.lv,s.id==='orb'?'froid':null)||s.desc.split(/(?<=\.)\s+/)[0])}</p>${source?`<a class="spell-doc-source" href="${source}" target="_blank" rel="noopener noreferrer">${s.id==='vortex'?'Base Aide DD · Boule de feu':s.id==='bindingice'?'Référence du sort':'Aide DD'} ↗</a>`:''}<details class="spell-doc"><summary>Description du sort</summary><div class="spell-doc-body"><b>Incantation :</b> ${s.kind==='reaction'?'1 réaction':s.castTime==='bonus'?'1 action bonus':'1 action'}<br><b>Portée :</b> ${esc(s.range)}<br><b>Composantes :</b> ${esc(s.components)}<br><b>Durée :</b> ${esc(s.duration||'Instantanée')}<p>${esc(s.desc)}</p>${s.id==='vortex'?'<p><em>Adaptation maison de Boule de feu : appliquer la fiche et le grimoire de Samoth pour les valeurs exactes.</em></p>':''}</div></details><button class="primary" data-cast="${s.id}">Lancer${s.id==='cure'&&state.cureFree?' · gratuit disponible':''}</button>${s.id==='radiance'&&state.concentration===s.name?'<button class="ability" data-ability="radianceTick">Résoudre une exposition</button>':''}</article>`}).join('')}</div></article>`}).join('');
 const roles=['froid','defense','soutien','controle','soin','invocation','arcane'];
 const listedSpells=SPELLS.filter(s=>!STAFF_ONLY.has(s.id));
 const filters=`<button class="${spellFilter==='all'?'active':''}" data-spell-filter="all" aria-pressed="${spellFilter==='all'}">Tous <small>${listedSpells.length}</small></button>${roles.map(role=>{let count=listedSpells.filter(s=>spellRole(s)===role).length;return `<button class="role-${role} ${spellFilter===role?'active':''}" data-spell-filter="${role}" aria-pressed="${spellFilter===role}" ${count?'':'disabled'}>${ROLE_LABEL[role]} <small>${count}</small></button>`}).join('')}`;
 $('#spellList').innerHTML=`<article class="card full spell-slots"><h2 class="sr">Emplacements de sorts</h2><div class="slot-groups">${slots}</div></article><div class="spell-legend" role="group" aria-label="Filtrer les sorts par type">${filters}</div>${sections}`;
 window.SamothGrimoireV2?.decorate(state.selectedSpell,spellFilter);
 const list=$('.samoth-book-list');if(list)list.scrollTop=savedScroll;
 const description=$('.samoth-book-sheet .spell-doc');if(description&&descriptionOpen)description.open=true;
 const meta=$('.meta-strip').cloneNode(true);
 for(const element of meta.querySelectorAll('[id]'))element.removeAttribute('id');
 $('#spellList .samoth-book-slots')?.after(meta);
 placeSpellControls();
}
const SOCIAL={Caractéristiques:Object.fromEntries(['FOR','DEX','CON','INT','SAG','CHA'].map((label,i)=>{const score=Object.values(SamothFeatRules.profile.scores)[i];return[label,[score,Math.floor((score-10)/2)]]})),'Jets de sauvegarde':{FOR:-1,DEX:1,CON:6,INT:1,SAG:0,CHA:7},Compétences:{Athlétisme:-1,Acrobaties:1,Discrétion:1,Escamotage:1,Arcanes:5,Histoire:1,Investigation:1,Nature:1,Religion:5,Dressage:0,Intuition:4,Médecine:0,Perception:0,Survie:0,Intimidation:7,Persuasion:7,Représentation:3,Tromperie:7}};
const dsAbilities = [["FOR", "Force", "strength"], ["DEX", "Dextérité", "dexterity"], ["CON", "Constitution", "constitution"], ["INT", "Intelligence", "intelligence"], ["SAG", "Sagesse", "wisdom"], ["CHA", "Charisme", "charisma"]];
const dsSigned = value => `${value >= 0 ? '+' : '−'}${Math.abs(value)}`;
function initCharacteristics() {
 const host = $('#samothCharacteristics');
 if (!host) return;
 const proficiency = SamothFeatRules.proficiency();
 $('#dsProficiency').textContent = '+' + proficiency;
 const prefix = 'assets/icons/gold/v1.0.1/webp/characteristics/';
 host.insertAdjacentHTML('beforeend', dsAbilities.map(([abbr,name,icon])=>{
  const [score, check] = SOCIAL.Caractéristiques[abbr];
  const save = window.__CompanionBridge.saveProfile(abbr).modifier;
  const mastered = save - check === proficiency;
  return `<article class="rpg-ds-characteristic" data-proficient="${mastered}">
   <strong><img class="rpg-ds-characteristic-icon" src="${prefix}${icon}.webp" width="27" height="27" alt=""><span>${abbr}</span><b>${score}</b></strong>
   <button type="button" data-roll="${abbr}" data-bonus="${check}" aria-label="Test de ${name} · ${dsSigned(check)}"><span>Test</span><b>${dsSigned(check)}</b></button>
   <button type="button" data-ds-save="${abbr}" aria-label="Jet de sauvegarde de ${name}${mastered ? ' · maîtrisé' : ''} · ${dsSigned(save)}"><span>JDS</span><b>${dsSigned(save)}</b></button>
  </article>`;
 }).join(''));
 host.addEventListener('click', event => {
  const ability = event.target.closest('[data-ds-save]')?.dataset.dsSave;
  if (ability) window.RPGPlayerSaves?.prepareLocal(ability);
 });
}
let socialPane='skills',socialMode='normal',journalPane='mechanical';
function renderSocial(){let container=$('#socialBody');if(!container)return;
 const abilities=SOCIAL.Caractéristiques,saves=SOCIAL['Jets de sauvegarde'],skills=SOCIAL.Compétences;
 const list=(values,kind)=>Object.entries(values).map(([name,val])=>{let score=Array.isArray(val)?val[0]:null,bonus=Array.isArray(val)?val[1]:val,label=(kind==='saves'?'JdS ':'')+name;return '<button type="button" class="social-roll" data-roll="'+esc(label)+'" data-bonus="'+bonus+'"><span><b>'+esc(name)+'</b>'+(score!==null?'<small>Score '+score+'</small>':'')+'</span><strong>'+(bonus>=0?'+':'')+bonus+'</strong></button>'}).join('');
 container.innerHTML='<div class="social-v3-heading"><div><h2>Social · Samoth</h2><p class="social-v3-sub">Jets de la fiche et informations utiles.</p></div></div>'+
 '<nav class="social-v3-tabs" aria-label="Profil social"><button type="button" data-social-pane="skills" class="'+(socialPane==='skills'?'active':'')+'">Compétences</button><button type="button" data-social-pane="abilities" class="'+(socialPane==='abilities'?'active':'')+'">Carac. & JdS</button><button type="button" data-social-pane="info" class="'+(socialPane==='info'?'active':'')+'">Infos utiles</button></nav>'+
 '<div class="social-v3-mode"><button type="button" data-social-mode="normal" class="'+(socialMode==='normal'?'active':'')+'">Normal</button><button type="button" data-social-mode="adv" class="'+(socialMode==='adv'?'active':'')+'">Avantage</button><button type="button" data-social-mode="dis" class="'+(socialMode==='dis'?'active':'')+'">Désavantage</button></div>'+
 (socialPane==='skills'?'<article class="social-v3-card"><h3>Compétences</h3><div class="social-v3-roll-grid">'+list(skills,'skills')+'</div></article>':socialPane==='abilities'?'<div class="social-v3-grid"><article class="social-v3-card"><h3>Caractéristiques</h3><div class="social-v3-roll-grid">'+list(abilities,'abilities')+'</div></article><article class="social-v3-card"><h3>Jets de sauvegarde</h3><div class="social-v3-roll-grid">'+list(saves,'saves')+'</div></article></div>':'<article class="social-v3-card"><h3>Informations utiles</h3><div class="social-v3-extra"><div><small>Langues</small><b>Commun, elfique, géant, orc, draconique, primordial</b></div><div><small>Vision</small><b>Vision dans le noir · 18 m</b></div><div><small>Ascendance féerique</small><b>Avantage aux JdS contre charme · immunité au sommeil magique</b></div><div><small>Passifs</small><b>Perception 10 · Intuition 14 · Investigation 11</b></div></div></article>');
}
function renderInventory(){let area=$('#itemsBody');area.innerHTML=['equipment','misc'].map(cat=>`<h3 class="section-label">${cat==='equipment'?'Équipements':'Objets divers et consommables'}</h3>${state.items.filter(i=>i.category===cat).map(i=>`<div class="item-row">${i.image&&/^(https:\/\/|data:image\/)/.test(i.image)?`<img src="${esc(i.image)}" alt="">`:'<img class="ds-icon" src="assets/icons/shared/v1.0.0/nav.inventory.webp" width="19" height="19" alt="">'}<div><b>${esc(i.name)}</b> ×${i.qty}${i.equipped?' · équipé':''}<p>${esc(i.note)}</p></div><button class="ability" data-item="${esc(i.id)}">Modifier</button>${i.qty>0?`<button class="ability" data-use="${esc(i.id)}">Utiliser</button>`:''}</div>`).join('')||'<p class="meta">Aucun objet.</p>'}`).join('')}
function renderHistory(){let logs=state.history;
 $('#journalMechanical').hidden=journalPane!=='mechanical';$('#journalNotes').hidden=journalPane!=='notes';
 $$('[data-journal-tab]').forEach(b=>b.classList.toggle('active',b.dataset.journalTab===journalPane));
 $('#journalCount').textContent=logs.length+' événement'+(logs.length>1?'s':'');
 $('#journalBody').innerHTML=logs.length?logs.slice(0,100).map(e=>{let time=new Date(e.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}),kind=esc(e.kind||'action');return '<article class="journal-entry journal-'+kind+'"><div class="journal-entry-top"><span>'+time+' · Round '+e.round+'</span><span class="journal-kind">'+kind+'</span></div><b>'+esc(e.title)+'</b><p>'+esc(e.detail)+'</p></article>'}).join(''):'<div class="journal-empty">Aucune action enregistrée.</div>';
 $('#npcBody').innerHTML=state.npcs.map((n,i)=>`<div class="npc-row">${n.image&&/^(https:\/\/|data:image\/)/.test(n.image)?`<img src="${esc(n.image)}" alt="">`:''}<div><b>${esc(n.name)}</b><p>${esc(n.note)}</p></div><button class="ability" data-npc="${i}">Modifier</button><button class="ability danger" data-npc-remove="${i}">×</button></div>`).join('')||'<div class="journal-empty">Aucun personnage rencontré enregistré.</div>';
 $('#preview').textContent=state.notes||'L’aperçu apparaîtra ici.';$('#notesPreview').open=state.preview;
}
async function itemEditor(id){let old=state.items.find(i=>i.id===id),data=await askText(old?'Modifier un objet':'Ajouter un objet',[{key:'name',label:'Nom',max:160},{key:'qty',label:'Quantité',type:'number'},{key:'note',label:'Description / notes',type:'textarea'},{key:'image',label:'Image HTTPS (ou choisir un fichier après enregistrement)'}],old||{qty:1});if(!data)return;let qty=Number(data.qty);if(!data.name.trim()||!Number.isInteger(qty)||qty<0||qty>9999){message('Nom ou quantité invalide.');return}let category=old?.category||'misc',equipped=old?.equipped||false;let c=await choose('Catégorie et port',`<label>Catégorie <select name="category"><option value="equipment" ${category==='equipment'?'selected':''}>Équipement</option><option value="misc" ${category==='misc'?'selected':''}>Divers / consommable</option></select></label><label>Équipé <select name="equipped"><option value="no">Non</option><option value="yes" ${equipped?'selected':''}>Oui</option></select></label>`,[{label:'Valider',value:'ok'},{label:'Annuler',value:null}]);if(!c.choice)return;let obj={id:old?.id||crypto.randomUUID(),name:data.name.trim().slice(0,160),qty,note:data.note.slice(0,5000),image:/^(https:\/\/|data:image\/)/.test(data.image)?data.image:old?.image||'',category:c.data.category,equipped:c.data.equipped==='yes'};transaction(old?'Objet modifié':'Objet ajouté',()=>{if(old)state.items[state.items.indexOf(old)]=obj;else state.items.push(obj);return `${obj.name} ×${obj.qty}.`});let p=await choose('Image de l’objet',`<p>Ajouter une icône locale ou supprimer l’objet ?</p>`,[{label:'Choisir une image',value:'image'},...(old?[{label:'Supprimer l’objet',value:'delete'}]:[]),{label:'Terminer',value:null}]);if(p.choice==='image'){$('#imageInput').dataset.item=obj.id;$('#imageInput').click()}if(p.choice==='delete'&&(await RPGDialogs.confirm('Supprimer cet objet ?')))transaction('Objet supprimé',()=>{state.items=state.items.filter(i=>i.id!==obj.id);return obj.name})}
function download(name,body,type='application/json'){let url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function npcEditor(index){let old=state.npcs[index]||{},data=await askText(old.name?'Modifier le PNJ':'Ajouter un PNJ',[{key:'name',label:'Nom',max:160},{key:'note',label:'Notes',type:'textarea'},{key:'image',label:'Image HTTPS'}],old);if(!data||!data.name.trim())return;let npc={name:data.name.trim().slice(0,160),note:data.note.slice(0,5000),image:/^https:\/\//.test(data.image)?data.image:''};transaction('Fiche PNJ',()=>{if(index>=0)state.npcs[index]=npc;else state.npcs.push(npc);return npc.name})}
async function resolveConnectedCounterspell(q,slot){
 const old=state.rpgCounterspellResults?.[q.reactionId];if(old)return old;
 if(!SPELLS.some(s=>s.id==='counter')||state.eco.reaction||!state.slots[slot]||slot<3)throw Error('Contresort indisponible');
 const context=window.RPGHealth?.getContext()||{};if(context.mechanics?.incapacitated)throw Error('État incapacitant');
 const spellLevel=Number(q.spellLevel);if(!Number.isInteger(spellLevel)||spellLevel<1||spellLevel>9)throw Error('Niveau du sort inconnu');
 const die=n=>{const a=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n+1};
 const automatic=slot>=spellLevel,dis=!!context.mechanics?.abilityDisadvantage,rolls=automatic?[]:Array.from({length:dis?2:1},()=>die(20)),natural=automatic?null:dis?Math.min(...rolls):rolls[0],synaptic=(context.conditions||[]).some(c=>String(c.name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes('perturbations synaptiques')),penalty=!automatic&&synaptic?die(6):0,total=automatic?null:natural+7-penalty,dc=10+spellLevel,success=automatic||total>=dc;
 const result={success,cancelSpell:success,consumed:true,slot,spellLevel,automatic,rolls,natural,modifier:7,penalty,total,dc,source:'Contresort',parentActionId:q.parentActionId};
 transaction('Contresort',()=>{state.eco.reaction=true;state.slots[slot]--;state.rpgCounterspellResults=state.rpgCounterspellResults||{};state.rpgCounterspellResults[q.reactionId]=result;return 'N'+slot+' contre '+q.source+' N'+spellLevel+' · '+(automatic?'automatique':total+' / DD '+dc)+' · '+(success?'SORT INTERROMPU':'ÉCHEC')});
 if(!automatic){if(!window.CompanionDiceEngine)await new Promise(resolve=>window.addEventListener('companiondice:ready',resolve,{once:true}));await window.CompanionDiceEngine.roll({label:'Contresort · '+q.source,verdict:success?'CONTRESORT RÉUSSI':'CONTRESORT ÉCHOUÉ',rolls,chosen:natural,total,detail:'d20 '+rolls.join(' / ')+' +7'+(penalty?' −1d6 ('+penalty+')':'')+' = '+total+' / DD '+dc+' · '+(success?'RÉUSSITE':'ÉCHEC'),mode:dis?'dis':'normal'})}
 return result;
}
window.__CompanionBridge={reactionKinds:['counterspell'],counterspell:resolveConnectedCounterspell,counterspellResult:id=>state.rpgCounterspellResults?.[id]||null,concentrationProfile:()=>({modifier:6}),id:'samoth',name:'Samoth',maxHp:78,initiative:{bonus:1,mode:'normal'},read:()=>state,healthRefresh:()=>{render();persist()},baseAc:()=>15,ac:()=>15+(state.rpgTableShieldActive?5:0),inventory:()=>state.items,resources:s=>({slots:s.slots,sorceryPoints:s.sp,wings:s.wings,staffCharges:s.staff,cureFree:s.cureFree,flame:s.flame,vial:s.vial,hitDice:s.hitDice}),statuses:s=>[s.dragon?'dragon invoqué':null,s.animatedObjects?'objets animés':null,s.flameArmed?'flamme armée':null,(Number(s.affinityColdUntil)||0)>Date.now()?'résistance froid':null].filter(Boolean),defenses:s=>{const r=['psychiques'];const sources=[{kind:'resistance',type:'psychiques',source:'Couronne Noire de Malachor'}];if(s.dragon&&s.sharedResistance){r.push(s.sharedResistance);sources.push({kind:'resistance',type:s.sharedResistance,source:'Esprit draconique · résistance partagée'})}if((Number(s.affinityColdUntil)||0)>Date.now()){r.push('froid');sources.push({kind:'resistance',type:'froid',source:'Affinité élémentaire',expiresAt:s.affinityColdUntil})}return{resistances:[...new Set(r)],immunities:[],vulnerabilities:[],conditionImmunities:[],sources}},custom:s=>({phase:s.phase,dragon:s.dragon?{...s.dragon,eco:s.dragonEco,damage:s.dragonDamage}:null,animatedObjects:s.animatedObjects?{...s.animatedObjects}:null,metamagic:s.meta,sharedResistance:s.sharedResistance}),actors:()=>[{id:'samoth',name:'Samoth'},...(state.dragon?[{id:'dragon',name:'Esprit draconique',owner:'samoth'}]:[]),...(state.animatedObjects?[{id:'animated-objects',name:'Objets animés',owner:'samoth'}]:[])],cancelPending:()=>{pendingHitDecision?.(null);window.__pendingAttack=null;window.__lastAttackHit=null},lastDamage:()=>window.__lastDamageComponents||[],pending:()=>pendingHitDecision?window.__pendingAttack:null,lastHit:()=>window.__lastAttackHit??null,commands:{damage:n=>applyIncomingHp(n,'damage'),heal:n=>applyIncomingHp(n,'heal'),setHP:n=>transaction('PV fixés',()=>{state.hp=Math.min(state.maxHp||78,n);return `${state.hp}/${state.maxHp||78} PV.`}),setTemporaryHP:n=>transaction('PV temporaires',()=>{state.tempHp=n;return `${n} PV temporaires.`}),setResource:(k,v)=>transaction('Ressource ajustée',()=>{if(k==='sp')state.sp=Math.min(11,v);else if(k==='featSp')throw Error('Ancienne ressource de don supprimée');else if(/^slot[1-6]$/.test(k))state.slots[k.slice(4)]=Math.min(MAX[k.slice(4)],v);else throw Error('Ressource inconnue');return `${k} : ${v}`}),changeResource:(k,d)=>window.__CompanionBridge.commands.setResource(k,Math.max(0,(k.startsWith('slot')?state.slots[k.slice(4)]:state[k])+d)),setRollMode:m=>{if(!['normal','adv','dis'].includes(m))throw Error('Mode indisponible');state.rollMode=m;persist();render()},resetCombat:()=>transaction('Prépa Fight',()=>{state.round=1;state.phase='samoth';state.eco={action:false,bonus:false,reaction:false,move:false};window.__CompanionBridge.correctionLog=text=>transaction('Correction',()=>text);state.dragonEco={action:false,move:false,rends:0,breath:false};state.turnDamage=0;state.dragonDamage=0;state.malachorTriggerRound=0;state.malachorPreviewRound=0;state.bonusSpell=false;state.leveledAction=false;state.meta='none';return 'Données de tour réinitialisées · Tour 1 · Samoth.'}),nextTurn,applyHitDecision:hit=>{if(!pendingHitDecision)throw Error('Aucune attaque en attente');pendingHitDecision(hit)},clearConcentration:stopConcentration,setConcentration:name=>transaction('Concentration',()=>{state.concentration=String(name||'');return state.concentration}),addInventoryItem:item=>transaction('Objet ajouté',()=>{let i={id:crypto.randomUUID(),name:String(item.name).slice(0,160),qty:Math.max(0,Number(item.qty)||1),category:item.category==='equipment'?'equipment':'misc',note:String(item.note||''),image:'',equipped:false};state.items.push(i);return i.name}),updateInventory:item=>transaction('Objet modifié',()=>{let i=state.items.find(x=>x.id===item.id);if(!i)throw Error('Objet inconnu');Object.assign(i,{qty:Math.max(0,Number(item.qty??i.qty)),note:String(item.note??i.note)});return i.name}),removeInventoryItem:id=>transaction('Objet retiré',()=>{state.items=state.items.filter(i=>i.id!==id);return String(id)}),undo:undoSamoth}};
window.__CompanionBridge.hasteAttack=async()=>{const before=clone(state),ar=attackRoll(),result=await confirmHit('Dague · Hâte',{...ar,bonus:4,kind:'weapon'});if(!result.choice)return false;if(result.choice==='hit'){const damage=damageDice(ar.nat===20?2:1,4),amount=damage.total+1;window.__lastDamageComponents=[{amount,type:'perforants'}];state.turnDamage+=amount;commit(before,'Dague · Hâte',amount+' dégâts perforants.','action');}return true;};
window.__CompanionBridge.saveProfile=ability=>({modifier:SOCIAL['Jets de sauvegarde'][ability]});
initCharacteristics();
window.addEventListener('rpg-connect:authority',()=>{renderMalachor();renderCombatSelector();});
window.__CompanionBridge.adjustTurnDamage=(delta,details)=>{if(details?.damage>0&&details.spellLevel>=1&&state.phase==='samoth')state.malachorTriggerRound=state.round;const field=state.phase==='dragon'?'dragonDamage':'turnDamage';state[field]=Math.max(0,(Number(state[field])||0)+delta);persist();render()};
$('#notes').value=state.notes;if(loadError)message(loadError);renderSocial();render();if(!loadError&&state.history.length){let last=state.history[0];$('#resultTitle').textContent=last.title;$('#resultText').textContent=last.detail}if(state.phase==='dragon')view('dragon');else{updateMobileNavigation('combat');updateDesktopNavigation('combat')}
$$('.nav button').forEach(b=>b.onclick=()=>view(b.dataset.view));$$('[data-mobile-view]').forEach(b=>b.onclick=()=>view(b.dataset.mobileView));$('#mobileSubnav').onclick=e=>{let b=e.target.closest('[data-sub-view]');if(b)view(b.dataset.subView)};$$('[data-power-tab]').forEach(b=>b.onclick=()=>showPowerTab(b.dataset.powerTab));$('#spellList').onclick=e=>{
 const fav=e.target.closest('[data-samoth-book-favorite]');if(fav){window.SamothGrimoireV2?.favorite(fav.dataset.samothBookFavorite);render();return}
 const choose=e.target.closest('[data-samoth-book-select]');if(choose){state.selectedSpell=choose.dataset.samothBookSelect;
 window.RPGConnect?.prepareTargets?.({targetMode:selectedSpell().targetMode||'single',open:false});
 if(!metaFits(selectedSpell(),state.meta))state.meta='none';
 $('#manual').value='';
 const oldDetails=$('.samoth-book-sheet .spell-doc');if(oldDetails)oldDetails.open=false;
 persist();render();$('.samoth-book-select[aria-pressed=true]')?.focus({preventScroll:true});return}
 if(e.target.closest('[data-samoth-book-favorites]')){window.SamothGrimoireV2?.toggleFavorites();render();return}
 const button=e.target.closest('[data-spell-filter]');if(button){spellFilter=button.dataset.spellFilter;render();return}
};
$('#spellList').oninput=e=>{
 if(e.target.id!=='samothSpellSearch')return;
 const value=e.target.value;window.SamothGrimoireV2?.setQuery(value);renderSpellList();
 const input=$('#samothSpellSearch');if(input){input.focus();try{input.setSelectionRange(value.length,value.length)}catch{}}
};$('#nextTurn').onclick=nextTurn;$('#shortRest').onclick=()=>rest(false);$('#longRest').onclick=()=>rest(true);$('#resultClose').onclick=e=>{e.stopPropagation();clearTimeout(resultTimer);$('#result').classList.toggle('collapsed')};$('#result').onclick=e=>{if(!e.target.closest('button')&&$('#result').classList.contains('collapsed')){$('#result').classList.remove('collapsed');clearTimeout(resultTimer)}};$('#concButton').onclick=()=>{if(state.concentration)stopConcentration();else{showPowerTab('spells');view('powers')}};function undoSamoth(){if(!state.undo)return;let prev=clone(state.undo);prev.undo=null;state=SamothFeatRules.migrate(prev);persist();render();message('Dernière opération annulée ; ressources et journal restaurés.')}$('#undo').onclick=()=>window.CompanionAPI?.undo?window.CompanionAPI.undo():undoSamoth();
$('#combatSpell').addEventListener('change',e=>{let spell=getSpell(e.target.value);if(!spell)return;state.selectedSpell=spell.id;window.RPGConnect?.prepareTargets?.({targetMode:spell.targetMode||'single',open:false});if(STAFF_ONLY.has(spell.id)||!metaFits(spell,state.meta))state.meta='none';if(spell.kind!=='attack')$('#manual').value='';persist();render()});
function refreshCastResource(){
 const s=selectedSpell(),draft=readCastDraft(s),staff=STAFF_SPELLS[s.id],level=$('#castLevel');
 const usingStaff=!!(staff&&draft.useStaff);
 if(level)level.disabled=usingStaff;
 if(usingStaff)$('#casterResource').textContent=`Bâton · ${state.staff}/10 · coût ${staff.cost}`;
 else if(s.lv)$('#casterResource').textContent=s.id==='cure'&&draft.free?'Usage gratuit':`N${draft.level||s.lv} · ${state.slots[draft.level||s.lv]}/${MAX[draft.level||s.lv]}`;
 const blocked=usingStaff?(state.phase==='dragon'?'Tour du dragon en cours':state.eco.action?'Action déjà utilisée':state.staff<staff.cost?'Charges du bâton insuffisantes':''):spellBlocked(s);
 $('#combatCast').disabled=!!blocked;
 $('#combatBlocked').textContent=blocked;
}$('#castSetup').addEventListener('input',refreshCastResource);$('#castSetup').addEventListener('change',refreshCastResource);$('#castSetup').addEventListener('change',e=>{if(e.target.dataset.castField==='element'){let s=selectedSpell(),d=draftFor(s);let picker=document.querySelector('.caster-picker');if(s.id==='orb'&&d.element==='froid'&&picker){picker.classList.remove('ice-pulse');void picker.offsetWidth;picker.classList.add('ice-pulse');clearTimeout(renderCombatSelector.icePulseTimer);renderCombatSelector.icePulseTimer=setTimeout(()=>picker.classList.remove('ice-pulse'),900)}}});
$('#malachorState').onchange=e=>transaction('Malachor · état',()=>{state.malachorStage=e.target.value==='awakened'?'awakened':'dormant';return 'Vestige '+state.malachorStage+' (évolution à confirmer avec le MJ).'});
$('#hp').onchange=e=>{let n=Number(e.target.value);if(!Number.isFinite(n)||n<0||n>(state.maxHp||78)){render();return}transaction('PV ajustés',()=>{let old=state.hp;state.hp=n;return `${old} → ${n}/${state.maxHp||78}.`})};$('#tempHp').onchange=e=>{let n=Number(e.target.value);if(!Number.isFinite(n)||n<0||n>999){render();return}transaction('PV temporaires ajustés',()=>{state.tempHp=n;return `${n} PV temporaires.`})};
$('#notes').oninput=e=>{state.notes=e.target.value;$('#preview').textContent=state.notes||'Aucune note.';persist()};$('#notesPreview').ontoggle=e=>{state.preview=e.target.open;persist()};$('#journalSearch').oninput=e=>{let q=e.target.value.trim().toLocaleLowerCase('fr');$$('#journalBody .journal-entry').forEach(line=>line.hidden=!!q&&!line.textContent.toLocaleLowerCase('fr').includes(q));};
$('#addItem').onclick=async ()=>(await itemEditor());$('#addNpc').onclick=()=>npcEditor(-1);$('#export').onclick=()=>download('samoth-companion-v3.json',JSON.stringify({format:'samoth-companion-v3',schema:3,state:{...state,undo:null}},null,2));$('#import').onclick=()=>$('#fileInput').click();$('#reset').onclick=async ()=>{if(!(await RPGDialogs.confirm('Effacer la partie de Samoth, inventaire et notes compris ? Exportez-la d’abord si besoin.')))return;let previous=localStorage.getItem(KEY);try{localStorage.setItem(KEY+':backup',previous||'');const next=fresh();localStorage.setItem(KEY,JSON.stringify(next));CompanionStorage.recover(KEY);state=next;location.reload()}catch{message('Remise à zéro impossible.')}};
$('#fileInput').onchange=async e=>{let file=e.target.files[0];if(!file)return;try{if(file.size>2500000)throw Error('Fichier trop volumineux.');let doc=JSON.parse(await file.text());if(doc.format!=='samoth-companion-v3'||doc.schema!==3||!doc.state||!Array.isArray(doc.state.items)||!Array.isArray(doc.state.history)||!doc.state.slots||!doc.state.eco||!Number.isFinite(doc.state.hp))throw Error('Sauvegarde Samoth V3 invalide.');if(!(await RPGDialogs.confirm('Remplacer la partie actuelle ? Une copie sera conservée localement.')))return;localStorage.setItem(KEY+':backup',localStorage.getItem(KEY)||'');const next=SamothFeatRules.migrate({...doc.state,undo:null});localStorage.setItem(KEY,JSON.stringify(next));CompanionStorage.recover(KEY);state=next;location.reload()}catch(err){message(err.message)}finally{e.target.value=''}};
$('#imageInput').onchange=async e=>{let f=e.target.files[0],id=e.target.dataset.item;if(!f)return;if(!f.type.startsWith('image/')||f.size>160000){message('Image requise, 160 Ko maximum pour préserver le stockage local.');return}let url=await new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(f)});transaction('Icône ajoutée',()=>{let item=state.items.find(i=>i.id===id);if(!item)return false;item.image=url;return item.name});e.target.value=''};
document.addEventListener('click',async e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.wallRoll){rollIceWallDamage(b.dataset.wallRoll);return}if(b.dataset.slotLevel){let level=b.dataset.slotLevel,index=Number(b.dataset.slotIndex),before=state.slots[level];transaction('Emplacement ajusté',()=>{state.slots[level]=index<before?index:index+1;return `Niveau ${level} : ${before} → ${state.slots[level]}/${MAX[level]} disponibles.`});return}if(b.dataset.staffSpell){await useStaffSpell(b.dataset.staffSpell);return}if(b.dataset.cast){if(b.id!=='combatCast'){state.selectedSpell=b.dataset.cast;if(!metaFits(selectedSpell(),state.meta))state.meta='none';persist();render();view('combat');$('#castSetup').scrollIntoView({block:'center',behavior:'smooth'});return}await launchSpell(b.dataset.cast);return}if(b.dataset.dragonRollmode){state.dragonRollMode=b.dataset.dragonRollmode;persist();render();return}if(b.dataset.dragon){await dragonAction(b.dataset.dragon);return}if(b.dataset.animated){await animatedAction(b.dataset.animated);return}if(b.dataset.malachor){await useMalachor(b.dataset.malachor);return}if(b.dataset.ability){await useAbility(b.dataset.ability);return}if(b.dataset.meta){state.meta=b.dataset.meta;persist();render();return}if(b.dataset.rollmode){state.rollMode=b.dataset.rollmode;persist();render();return}if(b.dataset.econ){let key=b.dataset.econ;if(state.phase==='dragon'&&key==='bonus')return;transaction('Économie du tour',()=>{let eco=state.phase==='dragon'?state.dragonEco:state.eco;eco[key]=!eco[key];return `${key} ${eco[key]?'utilisé':'restauré manuellement'}.`});return}if(b.dataset.hp){let n=await askNumber(b.dataset.hp==='damage'?'Dégâts subis':'Soins reçus',1,0,999);if(n===null)return;applyIncomingHp(n,b.dataset.hp);return}if(b.dataset.socialPane){socialPane=b.dataset.socialPane;renderSocial();return}if(b.dataset.socialMode){socialMode=b.dataset.socialMode;renderSocial();return}if(b.dataset.journalTab){journalPane=b.dataset.journalTab;renderHistory();return}if(b.dataset.roll){let a=roll(20),b2=socialMode==='normal'?null:roll(20),n=b2===null?a:socialMode==='adv'?Math.max(a,b2):Math.min(a,b2),bonus=Number(b.dataset.bonus),text=`d20 ${b2===null?a:a+' / '+b2+' → '+n} ${bonus>=0?'+':'−'}${Math.abs(bonus)} = ${n+bonus}${n===1?' · 1 naturel':n===20?' · 20 naturel':''}`;transaction(b.dataset.roll,()=>text);window.CompanionSocialDice?.show({label:b.dataset.roll,dice:b2===null?a:[a,b2],bonus,total:n+bonus,mode:socialMode});return}if(b.dataset.item){await itemEditor(b.dataset.item);return}if(b.dataset.use){let item=state.items.find(i=>i.id===b.dataset.use);if(item&&item.qty)transaction('Objet utilisé',()=>{if(item.category!=='equipment')item.qty--;return `${item.name} · ${item.qty} restant(s). ${item.category==='equipment'?'Équipement conservé.':'Consommable dépensé.'} Effet à appliquer selon l’objet.`});return}if(b.dataset.npc){await npcEditor(Number(b.dataset.npc));return}if(b.dataset.npcRemove&&(await RPGDialogs.confirm('Supprimer ce PNJ ?')))transaction('PNJ supprimé',()=>{let n=state.npcs.splice(Number(b.dataset.npcRemove),1)[0];return n?.name||''})});

window.__CompanionBridge.healthFeedback=r=>{const detail=r.ok?r.results.map(x=>RPGHealth.formatResult(x)+' (demandé '+x.requestedAmount+')').join(' · '):r.error;state.history.unshift({at:new Date().toISOString(),round:state.round,actor:state.phase,title:r.source||'Soins',detail,kind:'heal'});state.history=state.history.slice(0,150);persist();render();message((r.ok?(r.family==='summon:damage'?'Dégâts invocation':'Soins reçus'):'Demande refusée')+'\n'+detail)};

window.__CompanionBridge.summons=()=>{const a=state.animatedObjects;if(a){if(!a.instanceId){a.instanceId=crypto.randomUUID();persist()}return Array.from({length:a.max},(_,index)=>({kind:'animated-object',instanceId:a.instanceId+'-'+index,index,size:a.size,hp:a.hpEach,actionUsed:false}));}const d=state.dragon;if(!d)return [];if(!d.instanceId){d.instanceId=crypto.randomUUID();d.createdAt=Date.now();persist()}return [{kind:'dragon',instanceId:d.instanceId,createdAt:d.createdAt,hp:d.hp,temp:d.tempHp||0,actionUsed:state.dragonEco.action||state.dragonEco.rends>=2}]};
window.__CompanionBridge.applySummons=rows=>{if(state.animatedObjects){const a=state.animatedObjects,group=rows.filter(p=>p.kind==='animated-object'&&p.instanceId.startsWith(a.instanceId+'-'));if(group.length){a.objects=group;a.active=group.filter(p=>p.active).length;if(!a.active){state.animatedObjects=null;if(state.concentration==='Animation d’objets')state.concentration='';}render();persist();}}const d=state.dragon;if(!d)return;const p=rows.find(x=>x.kind==='dragon'&&x.instanceId===d.instanceId);if(!p)return;if(p.active){d.hp=p.health.current;d.max=p.health.max;d.tempHp=p.health.temp;d.conditions=p.conditions}else{state.dragon=null;state.sharedResistance='';if(state.concentration==='Convocation d’esprit draconique')state.concentration='';if(state.phase==='dragon')state.phase='samoth'}render();persist()};
window.__CompanionBridge.setSummonPhase=kind=>{if(kind==='dragon'&&state.dragon)state.phase='dragon';else if(kind==='owner')state.phase='samoth';render();persist()};

// Haste permits a weapon strike, not a spell or a summoned creature's attack.
window.__CompanionBridge.hasteWeapons=[{id:'staff',label:'Bâton · une main'},{id:'staff-two',label:'Bâton · deux mains'}];
window.__CompanionBridge.hasteAttack=async weapon=>{if(pendingHitDecision||state.phase==='dragon')return false;const before=clone(state),r=attackRoll();if(!r)return false;const bonus=4+SOCIAL.Caractéristiques.FOR[1];window.__lastDamageComponents=[];const attackId=crypto.randomUUID(),targetId=RPGConnect.getStatus().target?.id,promise=confirmHit('Bâton',{...r,bonus,kind:'weapon'});if(window.__pendingAttack)window.__pendingAttack.attackId=attackId;const result=await promise;if(result.choice===null)return false;let damage=0;if(result.choice==='hit'){const d=damageDice(r.nat===20?2:1,weapon==='staff-two'?8:6);damage=Math.max(0,d.total+SOCIAL.Caractéristiques.FOR[1]);window.__lastDamageComponents=[{amount:damage,type:'contondants'}];state.turnDamage+=damage;}const zero=result.choice==='hit'&&damage===0;if(zero)window.__CompanionBridge.emitsAttackDamage=true;commit(before,'Hâte · Bâton',result.choice==='hit'?damage+' dégâts contondants.':'Attaque ratée.','attack');if(zero)queueMicrotask(()=>{window.__CompanionBridge.emitsAttackDamage=false;CompanionAPI.emitLocal('attack:damage',{attackId,targetId,name:'Bâton',amount:0,components:[]},attackId+':damage');});return true;};

// Expose the native spell metadata to tactical shortcuts without duplicating spell rules.
window.__CompanionBridge.quickActionCost=selector=>{if(selector!=='#combatCast')return null;const s=getSpell(document.querySelector('#combatSpell')?.value);return s?.kind==='reaction'?'reaction':s?.castTime==='bonus'||state.meta==='quick'?'bonus':'action';};

window.__CompanionBridge.quickActionAvailable=selector=>{const s=selector==='#combatCast'?getSpell(document.querySelector('#combatSpell')?.value):selector==='[data-cast=shield]'?getSpell('shield'):null;return s?!spellBlocked(s):true;};

window.__CompanionBridge.localAcBonus=s=>s.rpgTableShieldActive?5:0;

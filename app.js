{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
const eur0=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const p2=n=>String(n).padStart(2,'0');
const now=new Date();
const today=`${now.getFullYear()}-${p2(now.getMonth()+1)}-${p2(now.getDate())}`;
let ym={y:now.getFullYear(),m:now.getMonth()+1};
const ymStr=()=>`${ym.y}-${p2(ym.m)}`;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* catégories de départ : montants à 0, à régler dans « Budget prévu par mois » */
const DEF=[['loyer','Loyer'],['eau','Eau'],['engie','Électricité'],['poubelle','Ordures ménagères'],['maaf','Assurance habitation'],['bouygue','Internet'],['courses','Courses'],
  ['da_c5','Assurance voiture 1'],['da_dasia','Assurance voiture 2'],['ess_c5','Essence voiture 1'],['ess_dasia','Essence voiture 2'],
  ['disney','Streaming vidéo'],['adn','Streaming animés'],['revolut','Banque'],
  ['lebara_sb','Forfait mobile 1'],['lebara_tb','Forfait mobile 2'],
  ['appel','Stockage cloud'],['loisir','Loisir'],
  ['revenus','Revenus','r']]
  .map(([id,name,t='d'])=>({k:'c_'+id,kind:'cat',t,name,planned:0}));
/* groupes de dépenses */
const GROUPS=[['Logement',['loyer','eau','engie','poubelle','maaf','bouygue']],['Alimentation',['courses']],['Voiture',['da_c5','da_dasia']],['Essence',['ess_c5','ess_dasia']],
  ['Téléphonie',['lebara_sb','lebara_tb','lebara_nb','lebara_kb']],['Abonnements',['disney','adn','appel','revolut']],['Loisirs',['loisir']]];
const GNAMES=[...GROUPS.map(g=>g[0]),'Autres'];
const GMAP=Object.fromEntries(GROUPS.flatMap(([g,ks])=>ks.map(k=>['c_'+k,g])));
const groupOf=c=>c.g||GMAP[c.k]||'Autres';
/* une couleur par groupe */
const GCOL={Logement:'#2f7de1',Alimentation:'#12a46b',Voiture:'#f0a020',Essence:'#84a91e',Téléphonie:'#8b5cf6',Abonnements:'#e0458f',Loisirs:'#0fb5c9',Autres:'#7a8aa3'};
const openG=new Set(GNAMES);
const NAT_DEF=['🌿 Bien-être','Restaurant','Sorties','Cinéma','Shopping','Sport','Voyage','Cadeaux','Jeux'];
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
/* logo : seule la pastille Carrefour est dessinée ici, les autres enseignes ont une pastille à initiale */
const LOGO={carrefour:'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff" stroke="#1e3f8f" stroke-width="2"/><path d="M20 9 L9 20 L20 31 Z" fill="#e2001a"/><path d="M20 9 L31 20 L20 31 Z" fill="#1e3f8f"/><text x="20" y="25.5" font-family="Arial,sans-serif" font-weight="700" font-size="15" text-anchor="middle" fill="#fff">C</text></svg>')};
const logoOf=n=>LOGO[norm(n).replace(/[^a-z]/g,'')];
const badge=n=>{const u=logoOf(n);return u?`<span class="lg"><img src="${u}" alt=""></span>`:`<span class="lg ini" aria-hidden="true">${esc((n.trim()[0]||'?').toUpperCase())}</span>`};
const DETAIL={Loisirs:{label:'Nature du loisir',head:'Par nature ce mois-ci',def:NAT_DEF},
  Alimentation:{label:'Enseigne',head:'Par enseigne ce mois-ci',def:['Carrefour','Lidl','Auchan','Aldi','Action']}};
const demoTx=()=>[];
const QUICK=['c_courses','c_ess_c5','c_ess_dasia','c_loisir'];
/* proies rapportées par les chats */
const PREY={
  c_courses:'<ellipse cx="2" cy="1" rx="3.6" ry="2" fill="#6fa8dc"/><path d="M-1 1 L-4.2 -1.6 L-4.2 3.6 Z" fill="#6fa8dc"/><circle cx="4" cy=".5" r=".55" fill="#10223a"/>',
  c_ess_c5:'<path d="M-1 -1 H5 V2 H2.6 L1.6 6.5 H-.4 Z" fill="#10223a"/><path d="M5 .5 H8" stroke="#5f6b7a" stroke-width="1.3" stroke-linecap="round"/><path d="M.6 2 V4.2" stroke="#84a91e" stroke-width=".8"/>',
  c_ess_dasia:'<path d="M-1 -1 H5 V2 H2.6 L1.6 6.5 H-.4 Z" fill="#10223a"/><path d="M5 .5 H8" stroke="#5f6b7a" stroke-width="1.3" stroke-linecap="round"/><path d="M.6 2 V4.2" stroke="#84a91e" stroke-width=".8"/>',
  c_loisir:'<circle cx="2" cy="2" r="3.3" fill="#e0458f"/><path d="M-.8 1 q2.8 -2.2 5.6 0 M-.8 3 q2.8 -2.2 5.6 0" stroke="#fff" stroke-width=".6" fill="none" opacity=".75"/>'};
const ICON={
  popcorn:'<path d="M0 1 L6 1 L5 7 L1 7 Z" fill="#fff" stroke="#d92d20" stroke-width=".6"/><path d="M2 1 V7 M4 1 V7" stroke="#d92d20" stroke-width=".8"/><circle cx="1" cy=".5" r="1.3" fill="#ffe08a"/><circle cx="3" cy="-.3" r="1.4" fill="#fff3c4"/><circle cx="5" cy=".5" r="1.3" fill="#ffe08a"/>',
  pizza:'<path d="M0 0 L7 1.5 L1.5 7 Z" fill="#f6c453"/><path d="M0 0 L7 1.5" stroke="#c8762b" stroke-width="1.2"/><circle cx="2.5" cy="2.5" r=".8" fill="#d92d20"/><circle cx="2" cy="4.5" r=".7" fill="#d92d20"/><circle cx="4.3" cy="2.4" r=".7" fill="#d92d20"/>',
  flower:'<circle cx="3" cy="1" r="1.5" fill="#f4a3b8"/><circle cx="1" cy="2.6" r="1.5" fill="#f4a3b8"/><circle cx="5" cy="2.6" r="1.5" fill="#f4a3b8"/><circle cx="2" cy="4.6" r="1.5" fill="#f4a3b8"/><circle cx="4" cy="4.6" r="1.5" fill="#f4a3b8"/><circle cx="3" cy="3" r="1.1" fill="#ffd43b"/>',
  ball:'<circle cx="3" cy="3" r="3.3" fill="#fff" stroke="#10223a" stroke-width=".5"/><path d="M3 1.6 L4.3 2.6 L3.8 4.1 L2.2 4.1 L1.7 2.6 Z" fill="#10223a"/>',
  suitcase:'<rect x="-.5" y="1" width="7" height="5.5" rx="1" fill="#2f7de1"/><path d="M2 1 V0 H4 V1" stroke="#10223a" stroke-width=".7" fill="none"/><path d="M-.5 3.5 H6.5" stroke="#fff" stroke-width=".6" opacity=".6"/>',
  gift:'<rect x="0" y="2" width="6" height="5" fill="#e0458f"/><rect x="-.4" y="1" width="6.8" height="1.6" fill="#f06aa8"/><path d="M3 1 V7" stroke="#ffd43b" stroke-width="1"/><path d="M3 1 C1.5 -1 .5 0 3 1 C4.5 -1 5.5 0 3 1" stroke="#ffd43b" stroke-width=".7" fill="none"/>',
  dice:'<rect x="0" y="0" width="6" height="6" rx="1.2" fill="#fff" stroke="#10223a" stroke-width=".5"/><circle cx="1.6" cy="1.6" r=".6" fill="#10223a"/><circle cx="3" cy="3" r=".6" fill="#10223a"/><circle cx="4.4" cy="4.4" r=".6" fill="#10223a"/>',
  bag:'<path d="M0 2 H6 L5.5 7 H.5 Z" fill="#8b5cf6"/><path d="M1.6 2 C1.6 -.5 4.4 -.5 4.4 2" stroke="#5b3bb5" stroke-width=".7" fill="none"/>',
  ticket:'<path d="M-.5 .5 H6.5 V2 a1 1 0 0 0 0 2 V5.5 H-.5 V4 a1 1 0 0 0 0 -2 Z" fill="#ffd43b"/><path d="M2 .5 V5.5" stroke="#c8962b" stroke-width=".5" stroke-dasharray=".8 .6"/>'};
Object.assign(ICON,{
  key:'<circle cx="1.5" cy="2.5" r="2.2" fill="none" stroke="#f0a020" stroke-width="1.3"/><path d="M3.6 2.5 H8 M6.5 2.5 V4.2 M7.8 2.5 V3.8" stroke="#f0a020" stroke-width="1.2"/>',
  drop:'<path d="M2.5 -1 C4.5 2 5.5 3.5 5.5 4.5 A3 3 0 0 1 -.5 4.5 C-.5 3.5 .5 2 2.5 -1 Z" fill="#4fa3f0"/><ellipse cx="1.4" cy="4" rx=".6" ry="1" fill="#fff" opacity=".6"/>',
  bolt:'<path d="M3 -1.5 L-.5 3.5 H2.2 L1.2 7.5 L5.5 2 H2.8 Z" fill="#ffd43b" stroke="#c8962b" stroke-width=".4"/>',
  trash:'<path d="M.5 2 C-.5 6.5 5.5 6.5 4.5 2 Z" fill="#3d4a5c"/><path d="M1.2 2 L2.5 .2 L3.8 2" fill="#3d4a5c"/><path d="M1.5 .8 l-1 -1 M3.5 .8 l1 -1" stroke="#3d4a5c" stroke-width=".6"/>',
  shield:'<path d="M2.5 -1 L6 .3 V3 C6 5 4.5 6.3 2.5 7 C.5 6.3 -1 5 -1 3 V.3 Z" fill="#2f7de1"/><path d="M1 3 L2.2 4.2 L4.3 1.8" stroke="#fff" stroke-width=".8" fill="none"/>',
  router:'<rect x="-1" y="2" width="7" height="3.5" rx="1" fill="#e9eef5" stroke="#10223a" stroke-width=".4"/><circle cx="1" cy="3.8" r=".5" fill="#12a46b"/><circle cx="2.6" cy="3.8" r=".5" fill="#12a46b"/><path d="M4.5 2 V-1" stroke="#10223a" stroke-width=".6"/>',
  tv:'<rect x="-1" y="0" width="7.5" height="5" rx="1" fill="#10223a"/><rect x="0" y="1" width="5.5" height="3" fill="#6fa8dc"/><path d="M1.5 6.2 H4" stroke="#10223a" stroke-width=".8"/>',
  cloud:'<path d="M1 5 A1.8 1.8 0 0 1 1 1.4 A2.4 2.4 0 0 1 5.4 1.2 A1.9 1.9 0 0 1 5.6 5 Z" fill="#fff" stroke="#9aa8bd" stroke-width=".4"/>',
  loot:'<path d="M1 1.4 L4 1.4 L3.3 2.6 C6 3.4 6.5 7.6 2.5 7.6 C-1.5 7.6 -1 3.4 1.7 2.6 Z" fill="#c8a165" stroke="#8a6a3a" stroke-width=".4"/><path d="M1.3 2.5 H3.7" stroke="#8a6a3a" stroke-width=".5"/><text x="2.5" y="6.5" font-size="3.4" font-weight="700" text-anchor="middle" font-family="Arial,sans-serif" fill="#2b6b2b">€</text>',card:'<rect x="-1" y="0" width="7.5" height="5" rx=".9" fill="#10223a"/><rect x="-1" y="1.2" width="7.5" height="1" fill="#7a8aa3"/><rect x="0" y="3" width="1.6" height="1.1" fill="#ffd43b"/>',
  phone:'<rect x="0" y="-1" width="4" height="7" rx=".8" fill="#10223a"/><rect x=".5" y="0" width="3" height="4.6" fill="#8b5cf6"/>',
  blanket:'<rect x="-1" y="0" width="7" height="5.5" rx="1" fill="#e0458f"/><path d="M-1 1.8 H6 M-1 3.6 H6 M1.3 0 V5.5 M3.6 0 V5.5" stroke="#fff" stroke-width=".6" opacity=".7"/>',
  bottle:'<rect x="1.3" y="-1.5" width="1.8" height="1.5" fill="#2f7de1"/><path d="M.6 0 H3.8 L4.6 1.5 V7 H-.2 V1.5 Z" fill="#9fd3ff" stroke="#4fa3f0" stroke-width=".4"/><rect x="-.2" y="3" width="4.8" height="1.6" fill="#2f7de1" opacity=".7"/>',
  bulb:'<circle cx="2.5" cy="2.2" r="2.8" fill="#ffd43b"/><rect x="1.4" y="4.6" width="2.2" height="2" fill="#9aa8bd"/><path d="M1.6 2.6 L2.5 1.4 L3.4 2.6" stroke="#c8962b" stroke-width=".5" fill="none"/>',
  umbrella:'<path d="M-1 2.5 A3.5 3.5 0 0 1 6 2.5 Z" fill="#12a46b"/><path d="M2.5 2.5 V6 a.8 .8 0 0 1 -1.6 0" stroke="#10223a" stroke-width=".6" fill="none"/>',
  sim:'<path d="M0 -1 H4.2 L6 .8 V7 H0 Z" fill="#fff" stroke="#8b5cf6" stroke-width=".6"/><rect x="1.2" y="2" width="3.4" height="3" rx=".5" fill="#ffd43b" stroke="#c8962b" stroke-width=".3"/>',
  coin:'<circle cx="2.5" cy="2.5" r="3" fill="#ffd43b" stroke="#c8962b" stroke-width=".5"/><path d="M3.5 1.2 A1.6 1.6 0 1 0 3.5 3.8 M1 2.2 H3 M1 2.9 H3" stroke="#a6761a" stroke-width=".5" fill="none"/>'});
const FIXPREY={c_loyer:'blanket',c_eau:'bottle',c_engie:'bulb',c_poubelle:'trash',c_maaf:'umbrella',c_bouygue:'router',c_da_c5:'shield',c_da_dasia:'shield',c_disney:'popcorn',c_adn:'popcorn',c_appel:'cloud',c_revolut:'loot',c_lebara_sb:'sim',c_lebara_tb:'sim',c_lebara_nb:'sim',c_lebara_kb:'sim'};
const RULES=[[/cine|film|popcorn/,'popcorn'],[/resto|restaurant|pizza|burger|kebab|mcdo|sushi|snack/,'pizza'],[/bien.?etre|massage|spa|coiff|ongle|beaute/,'flower'],[/sport|foot|salle|piscine|gym|velo/,'ball'],[/voyage|vacance|train|avion|hotel|week/,'suitcase'],[/cadeau|anniv|noel/,'gift'],[/jeu|console/,'dice'],[/shopping|vetement|habit|chaussure/,'bag'],[/sortie|concert|bar\b|soiree|parc|musee|spectacle/,'ticket']];
function preyFor(k){
  if(k!=='c_loisir')return PREY[k]||ICON[FIXPREY[k]||'coin'];
  const last=txs().filter(t=>t.cat===k&&!t.fixed).sort((a,b)=>(b.at||0)-(a.at||0))[0];
  if(last){const s=norm(last.nat+' '+last.label);for(const [re,ic] of RULES)if(re.test(s))return ICON[ic]}
  return PREY[k];
}
/* costumes des chats selon le groupe : h = tête, bw = corps en marche, bs = corps assis */
const COST={
  Essence:{
    h:'<path d="M26.9 5.9 C26.9 2.4 33.7 1.9 34.6 5.4 Z" fill="#d62828"/><path d="M33.4 5 Q36.9 4.6 38.3 6 Q35.8 6.4 33.6 6.2 Z" fill="#9b1c1c"/><circle cx="30.4" cy="4" r=".75" fill="#fff"/>',
    bw:'<path d="M17.5 9.2 C21 9.3 24 9 26.5 9.9 C28.6 10.9 28.6 15 27 17 C25 19.5 21 19.7 17.5 19.6 Z" fill="#2a5db0"/><path d="M17.6 14.3 H28" stroke="#ffd23f" stroke-width="1.3"/><path d="M24.5 10 L23.2 14.3" stroke="#1b3f80" stroke-width=".7"/>',
    bs:'<path d="M15.4 14 C15.8 11 19 9.6 22 9.8 C24.6 10.2 25.5 12.6 25.3 16 L24.9 22.5 L15.8 22.5 Z" fill="#2a5db0"/><path d="M15.3 17.2 H25.2" stroke="#ffd23f" stroke-width="1.3"/>'},
  Alimentation:{
    h:'<path d="M27.4 5.8 L33.8 5.4 L33.9 3.2 C36.3 3 36.2 -.2 33.7 .3 C33.2 -1.7 29.4 -1.9 28.7 .1 C26.2 -.3 25.8 3.1 27.6 3.5 Z" fill="#fff" stroke="#cfd6e1" stroke-width=".35"/><path d="M27.6 3.6 L33.9 3.2" stroke="#cfd6e1" stroke-width=".35"/>',
    bw:'<path d="M20.6 11.4 C23.4 11.6 26 11.1 27.7 12.2 C28.5 14.6 27.7 17.6 26.4 18.9 C24.6 19.9 22.3 20 20.6 19.7 Z" fill="#fff" stroke="#cfd6e1" stroke-width=".35"/><path d="M20.7 13.2 C18.8 13.4 17.6 12.6 17 11.6" stroke="#cfd6e1" stroke-width=".5" fill="none"/><rect x="22.4" y="15.4" width="3" height="2.2" rx=".4" fill="none" stroke="#12a46b" stroke-width=".45"/><path d="M20.7 12.6 H27.9" stroke="#12a46b" stroke-width=".5"/><path d="M24.6 10.6 L28 12.3 L25.4 15 Z" fill="#e63946"/><circle cx="25.2" cy="12.2" r=".35" fill="#fff"/><circle cx="26.3" cy="13.1" r=".35" fill="#fff"/>',
    bs:'<path d="M17.2 12.4 L25.1 12 L25 22.6 L16.8 22.6 Z" fill="#fff" stroke="#cfd6e1" stroke-width=".35"/><path d="M17.2 15.6 L15.2 15.2 M25.1 15.4 L25.6 15.2" stroke="#cfd6e1" stroke-width=".5"/><rect x="19" y="17.6" width="3.8" height="2.6" rx=".4" fill="none" stroke="#12a46b" stroke-width=".45"/><path d="M17.1 14.2 H25.1" stroke="#12a46b" stroke-width=".5"/><path d="M19.4 10.5 L25.2 10.3 L22.4 13.8 Z" fill="#e63946"/><circle cx="21.6" cy="11.2" r=".35" fill="#fff"/><circle cx="23.2" cy="11.4" r=".35" fill="#fff"/>'},
  Logement:{
    bw:'<path d="M17.5 9.2 C21 9.3 24 9 26.5 9.9 C28.6 10.9 28.6 15 27 17 C25 19.5 21 19.7 17.5 19.6 Z" fill="url(#kpyj)"/><path d="M24.4 12.8 L27.8 13.4 L26 15.2 Z" fill="#fff"/><circle cx="25.6" cy="15.8" r=".4" fill="#fff" stroke="#3b6fd8" stroke-width=".25"/><circle cx="25" cy="17.6" r=".4" fill="#fff" stroke="#3b6fd8" stroke-width=".25"/>',
    bs:'<path d="M15.4 14 C15.8 11 19 9.6 22 9.8 C24.6 10.2 25.5 12.6 25.3 16 L24.9 22.5 L15.8 22.5 Z" fill="url(#kpyj)"/><path d="M20.4 10.4 L24.8 10.4 L22.6 12.8 Z" fill="#fff"/><circle cx="22.6" cy="14.4" r=".45" fill="#fff" stroke="#3b6fd8" stroke-width=".25"/><circle cx="22.6" cy="16.6" r=".45" fill="#fff" stroke="#3b6fd8" stroke-width=".25"/><circle cx="22.6" cy="18.8" r=".45" fill="#fff" stroke="#3b6fd8" stroke-width=".25"/><path d="M9.4 20.5 C9.6 17.6 13 15.4 16.8 16 L17 23.4 L11.2 23.4 C9.8 23.2 9.3 22 9.4 20.5 Z" fill="url(#kpyj)"/>',
    h:'<path d="M26.6 6.2 Q29.5 4.3 34.4 5.4 Q33.6 .6 28.4 1.4 Q23.6 2 21.6 8.2 Q24.4 5.4 26.6 6.2 Z" fill="#3b6fd8"/><path d="M26.8 5.9 Q29.6 4.1 34.3 5.1" stroke="#fff" stroke-width=".9" fill="none"/><path d="M28.4 2.6 L29.6 1.6 M31 1.9 L32.2 1.6 M25.2 3.6 L26.4 2.8 M23.2 5.8 L24.4 5" stroke="#9cc0ff" stroke-width=".5"/><circle cx="21.6" cy="8.4" r="1.25" fill="#fff" stroke="#9cc0ff" stroke-width=".4"/>'},
  Voiture:{
    h:'<path d="M25 10.6 C24.5 5 27.8 3 31 3.1 C34.3 3.3 35.9 5.3 35.7 7.3 L31.2 7.3 C30.5 7.3 30 7.9 30 8.7 L30 12.7 C27.9 13.7 25.6 13.1 25 10.6 Z" fill="#e63946"/><path d="M25.6 8.2 C26.2 5.4 28.6 4 31.4 4" stroke="#fff" stroke-width=".9" fill="none"/><path d="M30.4 5.2 L35.8 5.5 L35.7 7.1 L30.6 7.1 Z" fill="#1f2430" fill-opacity=".85"/><path d="M31.4 5.6 L33.6 5.7" stroke="#8fd0ff" stroke-width=".4"/>',
    bw:'<path d="M17.5 9.2 C21 9.3 24 9 26.5 9.9 C28.6 10.9 28.6 15 27 17 C25 19.5 21 19.7 17.5 19.6 Z" fill="#e63946"/><path d="M17.6 12.4 H28.1 M17.6 13.8 H28.3" stroke="#fff" stroke-width=".6"/><circle cx="21.5" cy="16.4" r="1.8" fill="#fff"/><text x="21.5" y="17.4" font-size="2.8" font-weight="700" text-anchor="middle" font-family="Arial,sans-serif" fill="#1f2430">1</text><rect x="24.2" y="15.2" width="2.4" height="1.2" rx=".2" fill="#ffd23f"/>',
    bs:'<path d="M15.4 14 C15.8 11 19 9.6 22 9.8 C24.6 10.2 25.5 12.6 25.3 16 L24.9 22.5 L15.8 22.5 Z" fill="#e63946"/><path d="M22.4 10 L22.2 22.5" stroke="#fff" stroke-width=".7"/><path d="M23.6 10.1 L23.4 22.5" stroke="#fff" stroke-width=".4"/><circle cx="18.6" cy="16.6" r="1.8" fill="#fff"/><text x="18.6" y="17.6" font-size="2.8" font-weight="700" text-anchor="middle" font-family="Arial,sans-serif" fill="#1f2430">1</text><rect x="16.2" y="19.6" width="2.6" height="1.2" rx=".2" fill="#ffd23f"/>'},
  Téléphonie:{
    bw:'<path d="M17.5 9.2 C21 9.3 24 9 26.5 9.9 C28.6 10.9 28.6 15 27 17 C25 19.5 21 19.7 17.5 19.6 Z" fill="#8b5cf6"/><path d="M24.6 12.8 L27.6 13.4 L26.2 15 Z" fill="#fff"/><rect x="20.4" y="12.2" width="2.6" height="1.7" rx=".3" fill="#fff"/><path d="M20.9 12.9 H22.5" stroke="#8b5cf6" stroke-width=".35"/>',
    bs:'<path d="M15.4 14 C15.8 11 19 9.6 22 9.8 C24.6 10.2 25.5 12.6 25.3 16 L24.9 22.5 L15.8 22.5 Z" fill="#8b5cf6"/><path d="M20.4 10.4 L24.8 10.4 L22.6 12.8 Z" fill="#fff"/><rect x="17.6" y="14.4" width="2.8" height="1.8" rx=".3" fill="#fff"/><path d="M18.1 15.2 H19.9" stroke="#8b5cf6" stroke-width=".35"/>',
    h:'<path d="M27.4 7.8 Q28.4 2.6 33.6 4.4" stroke="#2b2f3a" stroke-width=".8" fill="none"/><circle cx="28.6" cy="8.9" r="1.7" fill="#2b2f3a"/><circle cx="28.6" cy="8.9" r=".9" fill="#8b5cf6"/><path d="M28.9 10.4 Q30.4 12.8 33 12.3" stroke="#2b2f3a" stroke-width=".55" fill="none"/><circle cx="33.3" cy="12.2" r=".6" fill="#8b5cf6"/>'},
  Abonnements:{
    bw:'<path d="M17.5 9.2 C21 9.3 24 9 26.5 9.9 C28.6 10.9 28.6 15 27 17 C25 19.5 21 19.7 17.5 19.6 Z" fill="#1f2430"/><path d="M23.6 12.6 L27.6 13.3 L27.4 17 L24.4 16 Z" fill="#fff"/><path d="M23.4 12.4 L24.6 13.2 L23.4 14 Z M25.8 12.4 L24.6 13.2 L25.8 14 Z" fill="#e0458f"/><circle cx="24.6" cy="13.2" r=".35" fill="#b02a6b"/>',
    bs:'<path d="M15.4 14 C15.8 11 19 9.6 22 9.8 C24.6 10.2 25.5 12.6 25.3 16 L24.9 22.5 L15.8 22.5 Z" fill="#1f2430"/><path d="M20.8 10.6 L24.9 10.6 L24.4 19.5 L22.4 19.8 Z" fill="#fff"/><path d="M21.3 10.8 L22.7 11.7 L21.3 12.6 Z M24.1 10.8 L22.7 11.7 L24.1 12.6 Z" fill="#e0458f"/><circle cx="22.7" cy="11.7" r=".35" fill="#b02a6b"/>',
    h:'<path d="M30.2 8 L26.8 7.4" stroke="#fff" stroke-width=".6"/><rect x="30" y="6.9" width="3.9" height="2.8" rx=".6" fill="#e63946" fill-opacity=".8" stroke="#fff" stroke-width=".45"/><rect x="34" y="7.2" width="1.1" height="2.2" rx=".3" fill="#22b8cf" fill-opacity=".85"/>'},
  Loisirs:{
    bw:'<path d="M17.5 9.2 C21 9.3 24 9 26.5 9.9 C28.6 10.9 28.6 15 27 17 C25 19.5 21 19.7 17.5 19.6 Z" fill="#0fb5c9"/><circle cx="19.6" cy="11.6" r=".95" fill="#ff6b9a"/><circle cx="19.6" cy="11.6" r=".35" fill="#ffd23f"/><circle cx="23" cy="14.6" r=".95" fill="#fff"/><circle cx="23" cy="14.6" r=".35" fill="#ffd23f"/><circle cx="19.8" cy="17.2" r=".95" fill="#ff6b9a"/><circle cx="19.8" cy="17.2" r=".35" fill="#ffd23f"/><circle cx="25.6" cy="11.8" r=".95" fill="#ff6b9a"/><circle cx="25.6" cy="11.8" r=".35" fill="#ffd23f"/><circle cx="26.2" cy="16.2" r=".95" fill="#fff"/><circle cx="26.2" cy="16.2" r=".35" fill="#ffd23f"/><circle cx="22.4" cy="18.4" r=".95" fill="#fff"/><circle cx="22.4" cy="18.4" r=".35" fill="#ffd23f"/>',
    bs:'<path d="M15.4 14 C15.8 11 19 9.6 22 9.8 C24.6 10.2 25.5 12.6 25.3 16 L24.9 22.5 L15.8 22.5 Z" fill="#0fb5c9"/><circle cx="17.4" cy="13.6" r=".95" fill="#ff6b9a"/><circle cx="17.4" cy="13.6" r=".35" fill="#ffd23f"/><circle cx="21" cy="12" r=".95" fill="#fff"/><circle cx="21" cy="12" r=".35" fill="#ffd23f"/><circle cx="20.6" cy="16.8" r=".95" fill="#ff6b9a"/><circle cx="20.6" cy="16.8" r=".35" fill="#ffd23f"/><circle cx="23.8" cy="14.2" r=".95" fill="#ff6b9a"/><circle cx="23.8" cy="14.2" r=".35" fill="#ffd23f"/><circle cx="17.6" cy="19.6" r=".95" fill="#fff"/><circle cx="17.6" cy="19.6" r=".35" fill="#ffd23f"/><circle cx="23.4" cy="20.6" r=".95" fill="#fff"/><circle cx="23.4" cy="20.6" r=".35" fill="#ffd23f"/>',
    h:'<path d="M27.8 5.3 L31.5 -2.8 L33.6 4.7 Z" fill="#0fb5c9"/><path d="M29 2.6 L32.6 1.4 M28.4 4 L33.2 3.2 M30.1 .2 L32 -.6" stroke="#fff" stroke-width=".55"/><circle cx="31.5" cy="-2.9" r=".95" fill="#ffd23f"/>'}
};
/* chinchilla gris (Totoro) : dessin partagé */
const CHIN_G='<g stroke="#dfe3ea" stroke-width=".55"><ellipse cx="6.6" cy="15" rx="3.7" ry="7.6" fill="#7a818d" transform="rotate(-28 6.6 15)"/><ellipse cx="3.9" cy="8.2" rx="3.4" ry="4.8" fill="#5a616d" transform="rotate(-18 3.9 8.2)"/></g><path d="M9.6 19.4 q-3.6 -2.6 -4.6 -7.4 M7.6 20.2 q-4.4 -2.4 -5.4 -7.6 M2.4 9.6 q-1.4 -2.4 -.4 -5 M4.4 8.6 q-.6 -2.6 .8 -4.8 M6.2 9.6 q.2 -2 1.4 -3.4" stroke="#3f4550" stroke-width=".5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M1.6 5.4 l-.9 -.9 M3.2 3.6 l-.4 -1.1 M5.2 3.6 l.3 -1.1 M.9 8.2 l-.9 -.3" stroke="#5a616d" stroke-width=".45" stroke-linecap="round"/><ellipse cx="20" cy="19.5" rx="11" ry="8.6" fill="url(#kchin)"/><path d="M10.4 16.6 C11.4 12.4 16 10.9 21 11.1 C24.6 11.3 27.4 12.6 28.4 14.6 C24 13.4 15.6 13.6 10.4 16.6 Z" fill="#555c68" opacity=".55"/><path d="M13 14.2 q1 1.6 .4 3 M17 13 q1 1.8 .4 3.2 M21 12.8 q.9 1.6 .3 3" stroke="#5b6270" stroke-width=".5" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="24.5" cy="22.4" rx="6" ry="4.8" fill="#cdd2da"/><ellipse cx="23.4" cy="5.6" rx="3.2" ry="4.9" fill="#6c7380" transform="rotate(-14 23.4 5.6)"/><circle cx="29" cy="13" r="7" fill="url(#kchin)"/><ellipse cx="27" cy="4.8" rx="3.9" ry="5.6" fill="#8f96a2" transform="rotate(10 27 4.8)"/><ellipse cx="27.2" cy="5.3" rx="2.4" ry="3.9" fill="#d8b4b6" transform="rotate(10 27.2 5.3)"/><circle cx="31.3" cy="12" r="2.05" fill="#0b0f16"/><circle cx="31.9" cy="11.3" r=".6" fill="#fff"/><ellipse cx="33.6" cy="15.6" rx="2.7" ry="2" fill="#c9ced6"/><circle cx="35.8" cy="14.6" r=".7" fill="#c98a9a"/><path d="M34.6 15.4 L39.6 14 M34.6 16 L39.6 16.4 M34.4 16.6 L39 18.6" stroke="#1d2129" stroke-width=".3" opacity=".6"/><ellipse cx="15.6" cy="27.4" rx="2.8" ry="1.4" fill="#7e8592"/><ellipse cx="25.4" cy="27.4" rx="2.4" ry="1.3" fill="#7e8592"/><ellipse cx="28.6" cy="22.6" rx="1.5" ry="1.1" fill="#8a919d"/>';
const RIDE_W=`<g class="rider" transform="translate(9.3 1.2) scale(.29)">${CHIN_G}</g>`,RIDE_S=`<g class="rider" transform="translate(7 5) scale(.29)">${CHIN_G}</g>`;
/* costume propre à une ligne : Banque = voleur */
const COSTK={c_revolut:{h:'<path d="M26.6 6.4 C26.4 2.6 33.6 2 34.7 5.9 Z" fill="#1f2430"/><path d="M26.3 6.6 Q30.5 4.7 34.9 5.8 L35 7 Q30.6 5.9 26.2 7.8 Z" fill="#3a4150"/><path d="M27.2 7.4 Q31.5 6.4 35.4 7.6 L35.3 9.7 Q31.5 8.8 27.1 10 Z" fill="#10223a"/><ellipse cx="31.8" cy="8.5" rx="1.25" ry="1" fill="#fff"/><circle cx="32" cy="8.5" r=".55" fill="#10223a"/><path d="M27.2 8.6 L25.4 9.6 M27.2 9 L25.6 10.6" stroke="#10223a" stroke-width=".5"/>',bw:'<path d="M17.5 9.2 C21 9.3 24 9 26.5 9.9 C28.6 10.9 28.6 15 27 17 C25 19.5 21 19.7 17.5 19.6 Z" fill="url(#kvol)"/>',bs:'<path d="M15.4 14 C15.8 11 19 9.6 22 9.8 C24.6 10.2 25.5 12.6 25.3 16 L24.9 22.5 L15.8 22.5 Z" fill="url(#kvol)"/>'}};
const KITTY=(prey,co={},rider=false)=>`<svg class="kitty" viewBox="0 0 40 28"><ellipse cx="18.5" cy="26.4" rx="11.5" ry="1.2" fill="#10223a" opacity=".14"/><g class="hopg"><g class="wk"><g class="kflip"><path class="tail" d="M8.6 12.6 C4.2 11.8 2.4 8.2 3.3 4.6 C3.7 3 5.6 3.1 5.4 4.8 C4.9 7.6 6.2 9.9 9.2 10.8 Z" fill="url(#kfur)"/><path class="leg b" d="M10 14.5 C9 17.8 9.4 21 10.4 25.3 H12.2 C11.9 21.4 12.4 18.2 13.1 15.8 Z" fill="#c96a24"/><path class="leg a" d="M23.8 15.6 L23.5 25.3 H25.3 L25.9 15.6 Z" fill="#c96a24"/><g class="kbody"><path d="M8 12.8 C8 9.4 12 8.4 17 8.9 C21 9.2 24 8.9 26.5 9.9 C28.6 10.9 28.6 15 27 17 C25 19.5 19 19.8 15 19.5 C11 19.2 8 17.4 8 12.8 Z" fill="url(#kfur)"/><path d="M13 9.2 q.8 2.5 -.2 4.5 M16.5 8.9 q.8 2.8 -.2 5 M20 9.1 q.7 2.5 -.3 4.3 M10.2 10.2 q.6 2 -.1 3.6" stroke="#bf5f1c" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75"/><path d="M22 16.5 C24 18.5 26.5 18 27.3 15.5 C27.5 17.6 26 19.3 23.5 19.2 Z" fill="#fff7ee"/>${co.bw||''}${rider?RIDE_W:''}<path d="M26.6 6.6 L26.9 1.2 L29.9 4.9 Z M31.2 4.7 L34 1 L34.6 6.5 Z" fill="url(#kfur)"/><path d="M27.4 5.7 L27.6 2.8 L29.1 4.8 Z" fill="#f4a3b8"/><path d="M25.4 9.5 C25.4 6 28 4.5 30.5 4.6 C33.3 4.7 35.3 6.6 35.3 9.2 C35.3 11.8 33.3 13.4 30.5 13.4 C27.8 13.4 25.4 12 25.4 9.5 Z" fill="url(#kfur)"/><path d="M28.6 5.4 q.4 1.4 0 2.2 M30.4 5 q.3 1.3 0 2" stroke="#bf5f1c" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="33.5" cy="10.7" rx="2.1" ry="1.5" fill="#fff7ee"/><ellipse cx="31.8" cy="8.4" rx="1.1" ry="1.25" fill="#a3d14a"/><ellipse cx="31.9" cy="8.4" rx=".35" ry="1" fill="#10223a"/><circle cx="32.2" cy="7.9" r=".28" fill="#fff"/><path d="M35 9.6 L35.95 9.6 L35.45 10.35 Z" fill="#e0708f"/><path d="M35.45 10.35 q-.4 .8 -1.2 .6" stroke="#8a4a1c" stroke-width=".4" fill="none"/><path d="M34 10.6 L39.4 9.8 M34 11 L39.4 11.3 M34 11.4 L39 12.6" stroke="#10223a" stroke-width=".3" opacity=".5"/>${co.h||''}<g transform="translate(35 12)"><g class="prey">${prey}</g></g></g><path class="leg a" d="M12.6 15.4 C11.6 18.5 12.1 21.5 13.3 25.3 H15.1 C14.8 21.6 15.3 18.5 16.1 16.4 Z" fill="url(#kfur)"/><path class="leg b" d="M26 15.4 L25.9 25.3 H27.8 L28.3 15.4 Z" fill="url(#kfur)"/><ellipse cx="14.3" cy="25.4" rx="1.3" ry=".6" fill="#fff7ee"/><ellipse cx="27" cy="25.4" rx="1.3" ry=".6" fill="#fff7ee"/></g></g><g class="sit"><path d="M11 22 C6 23 6 26.6 12 26.6 L21 26.6 C22.5 26.6 22.5 25.3 21 25.3 L12.5 25.3 C9 25.3 9.5 23.5 12 23 Z" fill="url(#kfur)"/><ellipse cx="16.5" cy="19.6" rx="7.5" ry="6.3" fill="url(#kfur)"/><path d="M14 16 C14 11 18 8.5 22 9 C25 9.4 26 12 25.6 16 L25 24 L18 24 Z" fill="url(#kfur)"/><path d="M11.8 15.6 q1.5 2.5 .5 5 M14.8 14.2 q1.5 2.5 .5 5.5 M18 12 q1.2 2 .4 4" stroke="#bf5f1c" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75"/><path d="M22.5 12.5 C25.5 13 26 16 25.3 20 L23 20 C23.5 17 23.5 14.5 22.5 12.5 Z" fill="#fff7ee"/>${co.bs||''}${rider?RIDE_S:''}<path d="M21.6 16 L21.4 25.5 H23.2 L23.5 16 Z M24 16 L23.8 25.5 H25.6 L25.8 16 Z" fill="url(#kfur)"/><ellipse cx="22.3" cy="25.6" rx="1.2" ry=".6" fill="#fff7ee"/><ellipse cx="24.7" cy="25.6" rx="1.2" ry=".6" fill="#fff7ee"/><ellipse cx="12.8" cy="25.7" rx="2" ry=".7" fill="#fff7ee"/><g transform="translate(-6 -2.5)"><path d="M26.6 6.6 L26.9 1.2 L29.9 4.9 Z M31.2 4.7 L34 1 L34.6 6.5 Z" fill="url(#kfur)"/><path d="M27.4 5.7 L27.6 2.8 L29.1 4.8 Z" fill="#f4a3b8"/><path d="M25.4 9.5 C25.4 6 28 4.5 30.5 4.6 C33.3 4.7 35.3 6.6 35.3 9.2 C35.3 11.8 33.3 13.4 30.5 13.4 C27.8 13.4 25.4 12 25.4 9.5 Z" fill="url(#kfur)"/><path d="M28.6 5.4 q.4 1.4 0 2.2 M30.4 5 q.3 1.3 0 2" stroke="#bf5f1c" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="33.5" cy="10.7" rx="2.1" ry="1.5" fill="#fff7ee"/><ellipse cx="31.8" cy="8.4" rx="1.1" ry="1.25" fill="#a3d14a"/><ellipse cx="31.9" cy="8.4" rx=".35" ry="1" fill="#10223a"/><circle cx="32.2" cy="7.9" r=".28" fill="#fff"/><path d="M35 9.6 L35.95 9.6 L35.45 10.35 Z" fill="#e0708f"/><path d="M35.45 10.35 q-.4 .8 -1.2 .6" stroke="#8a4a1c" stroke-width=".4" fill="none"/><path d="M34 10.6 L39.4 9.8 M34 11 L39.4 11.3 M34 11.4 L39 12.6" stroke="#10223a" stroke-width=".3" opacity=".5"/>${co.h||''}</g></g></g></svg>`;
/* les petits chats des catégories sont des fouines : même squelette que KITTY, museau pointu, fourrure brune */
const FOUINE=(prey,co)=>KITTY(prey,co,false)
  .replaceAll('M26.6 6.6 L26.9 1.2 L29.9 4.9 Z M31.2 4.7 L34 1 L34.6 6.5 Z','M26.4 7 C25.4 3.2 28.6 1.8 30 4.8 Z M31 4.8 C32.2 2 35.2 2.6 34.8 6.8 Z')
  .replaceAll('M27.4 5.7 L27.6 2.8 L29.1 4.8 Z','M27.4 5.8 C27 3.8 28.6 3.2 29.2 4.9 Z')
  .replaceAll('M25.4 9.5 C25.4 6 28 4.5 30.5 4.6 C33.3 4.7 35.3 6.6 35.3 9.2 C35.3 11.8 33.3 13.4 30.5 13.4 C27.8 13.4 25.4 12 25.4 9.5 Z','M25.4 9.5 C25.4 6.2 28 4.8 30.5 4.9 C33 5 35.6 7.6 37.2 9.7 C35.6 11.6 33.3 13 30.5 13 C27.8 13 25.4 12.2 25.4 9.5 Z')
  .replaceAll('<ellipse cx="33.5" cy="10.7" rx="2.1" ry="1.5" fill="#fff7ee"/>','<ellipse cx="34.6" cy="10.7" rx="2.5" ry="1.4" fill="#fff7ee"/>')
  .replaceAll('M35 9.6 L35.95 9.6 L35.45 10.35 Z" fill="#e0708f"','M36.3 9.6 L37.5 9.7 L36.9 10.5 Z" fill="#2a1c10"')
  .replaceAll('M35.45 10.35 q-.4 .8 -1.2 .6','M36.9 10.5 q-.4 .8 -1.4 .6')
  .replace('M8.6 12.6 C4.2 11.8 2.4 8.2 3.3 4.6 C3.7 3 5.6 3.1 5.4 4.8 C4.9 7.6 6.2 9.9 9.2 10.8 Z','M8.8 13 C2.6 13.6 .6 8 2 4 C3.2 1.8 6.6 2.4 6.4 5.2 C6.4 8 7.6 9.8 9.4 10.6 Z')
  .replaceAll('url(#kfur)','url(#kfou)').replaceAll('#c96a24','#4e3320').replaceAll('#bf5f1c','#3f2a1a').replaceAll('#fff7ee','#f3ece0').replaceAll('#a3d14a','#3a2616');
const BASKET=(col,over)=>`<svg class="basket" viewBox="0 0 32 28" aria-hidden="true"><path d="M7 13 C7 2 25 2 25 13" stroke="#a8682c" stroke-width="2.4" fill="none"/><g class="mound"><ellipse cx="16" cy="12.5" rx="11" ry="6" fill="${over?'#d92d20':col}"/><circle cx="11" cy="11.5" r="2.4" fill="#fff" opacity=".55"/><circle cx="17" cy="10.5" r="2.6" fill="${over?'#ff7d70':col}"/><circle cx="22" cy="12" r="2.2" fill="#fff" opacity=".45"/></g><path d="M3 13 H29 L26 27 H6 Z" fill="#d4934c"/><path d="M5.5 17.5 H26.5 M6.3 21.5 H25.7 M10 13 L11 27 M16 13 V27 M22 13 L21 27" stroke="#b5732f" stroke-width="1" opacity=".7"/><path d="M2.5 13 H29.5" stroke="#a8682c" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const PUMP=(id,over)=>`<svg class="basket pump" viewBox="0 0 32 40" aria-hidden="true"><clipPath id="g-${id}"><rect x="10" y="21" width="8" height="13"/></clipPath><path d="M22 13 C30 13 31 28 26 33" stroke="#10223a" stroke-width="1.6" fill="none"/><rect x="4" y="36" width="20" height="4" rx="1" fill="#5f6b7a"/><rect x="6" y="4" width="16" height="33" rx="3" fill="#84a91e"/><rect x="7.5" y="5.5" width="3" height="29" rx="1.5" fill="#fff" opacity=".25"/><rect x="5" y="2" width="18" height="4" rx="2" fill="#6b8a17"/><rect x="9" y="8" width="10" height="7" rx="1" fill="#10223a"/><path d="M10.5 11.5 h3 M15 11.5 h2.5" stroke="#ffd43b" stroke-width="1.2"/><rect x="10" y="21" width="8" height="13" rx="1.5" fill="#fff"/><g clip-path="url(#g-${id})"><g class="gauge"><rect x="10" y="21" width="8" height="13" fill="${over?'#d92d20':'#ffd43b'}"/></g></g><rect x="22" y="16" width="4" height="6" rx="1" fill="#5f6b7a"/></svg>`;
const HOUSE=(id,over)=>`<svg class="basket house" viewBox="0 0 36 40" aria-hidden="true"><clipPath id="h-${id}"><path d="M14 37 V29 a4 4 0 0 1 8 0 V37 Z"/></clipPath><rect x="2" y="37.5" width="32" height="2.5" rx="1" fill="#12a46b" opacity=".6"/><rect x="7" y="19" width="22" height="18.5" rx="2" fill="#c8834a"/><path d="M8 26 H13 M23 24 H28 M9 32 H12 M24 31 H28" stroke="#a8682c" stroke-width=".8" stroke-linecap="round"/><path d="M14 37 V29 a4 4 0 0 1 8 0 V37 Z" fill="#3d4a5c"/><g clip-path="url(#h-${id})"><g class="gauge"><rect x="14" y="24" width="8" height="13" fill="${over?'#d92d20':'#ffd43b'}"/></g></g><polygon points="2,22 18,2.5 34,22" fill="#e2bb5e"/><path d="M18 2.5 L7 22 M18 2.5 L12.5 22 M18 2.5 V22 M18 2.5 L23.5 22 M18 2.5 L29 22" stroke="#b8923e" stroke-width=".7"/><path d="M2 22 l2 2.2 l2 -2 l2 2.2 l2 -2 l2 2.2 l2 -2 l2 2.2 l2 -2 l2 2.2 l2 -2 l2 2.2 l2 -2 l2 2.2 l2 -2" stroke="#b8923e" stroke-width="1" fill="#e2bb5e" stroke-linejoin="round"/><path d="M16.5 2 L18 0 L19.5 2" stroke="#b8923e" stroke-width="1" fill="none"/></svg>`;
const GAUGE=(id,shape,x,y,w,hh,over,col='#ffd43b')=>`<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${y}) scale(1 ${hh/13})"><g class="gauge"><rect x="${x}" y="0" width="${w}" height="13" fill="${over?'#d92d20':col}"/></g></g></g>`;
const CAR=(id,over)=>{const win='<path d="M20 15.5 H23.5 Q25.5 15.5 26.5 17 L28.5 22 H20 Z"/>';
  return `<svg class="basket car" viewBox="0 0 36 40" aria-hidden="true"><rect x="2" y="37.5" width="32" height="2.5" rx="1" fill="#9aa8bd" opacity=".5"/><path d="M2 32 V26 Q2 22.5 6 22.5 L10 15 Q11 13 14 13 H24 Q27 13 28.5 15 L32 22.5 Q34 22.5 34 26 V32 Z" fill="#f0a020"/><path d="M3 27 H33" stroke="#c8801a" stroke-width=".8"/><path d="M11.5 22 L14.5 15.5 H18 V22 Z" fill="#3d4a5c"/><path d="M20 15.5 H23.5 Q25.5 15.5 26.5 17 L28.5 22 H20 Z" fill="#3d4a5c"/>${GAUGE('v-'+id,win,20,15.5,9,6.5,over)}<rect x="31" y="24.5" width="3" height="2" rx=".8" fill="#ffd43b"/><circle cx="10" cy="32.5" r="4.2" fill="#10223a"/><circle cx="10" cy="32.5" r="1.8" fill="#9aa8bd"/><circle cx="26" cy="32.5" r="4.2" fill="#10223a"/><circle cx="26" cy="32.5" r="1.8" fill="#9aa8bd"/></svg>`};
const ANTENNA=(id,over)=>{const win='<rect x="24" y="29" width="6" height="7" rx="1"/>';
  return `<svg class="basket antenna" viewBox="0 0 36 40" aria-hidden="true"><rect x="2" y="37.5" width="32" height="2.5" rx="1" fill="#12a46b" opacity=".6"/><path d="M8 38 L14 6 L20 38 M9.5 30 H18.5 M10.8 23 H17.2 M12.1 16 H15.9 M9.5 30 L17.2 23 M18.5 30 L10.8 23 M10.8 23 L15.9 16 M17.2 23 L12.1 16" stroke="#7a8aa3" stroke-width="1.1" fill="none" stroke-linejoin="round"/><circle cx="14" cy="5" r="2" fill="#8b5cf6"/><path d="M8.5 2.5 a7 7 0 0 0 0 5 M19.5 2.5 a7 7 0 0 1 0 5 M6 1 a10 10 0 0 0 0 8 M22 1 a10 10 0 0 1 0 8" stroke="#8b5cf6" stroke-width="1" fill="none" stroke-linecap="round"/><rect x="22" y="27" width="10" height="11" rx="1.5" fill="#5f6b7a"/><rect x="24" y="29" width="6" height="7" rx="1" fill="#3d4a5c"/>${GAUGE('a-'+id,win,24,29,6,7,over)}</svg>`};
const BANK=(id,over)=>{const door='<rect x="14.5" y="20" width="7" height="12" rx="3.5"/>';
  return `<svg class="basket bank" viewBox="0 0 36 40" aria-hidden="true"><path d="M2 13 L18 3.5 L34 13 Z" fill="#e6eaf0" stroke="#7a8aa3" stroke-width=".8" stroke-linejoin="round"/><circle cx="18" cy="9.6" r="2" fill="#ffd43b" stroke="#c8962b" stroke-width=".5"/><rect x="3" y="13" width="30" height="4.4" fill="#cfd6e1"/><text x="18" y="16.4" font-size="3.3" font-weight="800" text-anchor="middle" font-family="Arial,sans-serif" fill="#10223a">BANQUE</text><rect x="4" y="17.4" width="28" height="15" fill="#eef1f6"/><rect x="5" y="18" width="3" height="14" fill="#fff" stroke="#b8c2d1" stroke-width=".4"/><rect x="10" y="18" width="3" height="14" fill="#fff" stroke="#b8c2d1" stroke-width=".4"/><rect x="23" y="18" width="3" height="14" fill="#fff" stroke="#b8c2d1" stroke-width=".4"/><rect x="28" y="18" width="3" height="14" fill="#fff" stroke="#b8c2d1" stroke-width=".4"/><rect x="14.5" y="20" width="7" height="12" rx="3.5" fill="#3d4a5c"/>${GAUGE('b-'+id,door,14.5,20,7,12,over,'#ffd43b')}<circle cx="18" cy="26.5" r="1.6" fill="none" stroke="#10223a" stroke-width=".5" opacity=".6"/><rect x="2" y="32.2" width="32" height="2" fill="#b8c2d1"/><rect x="1" y="34.2" width="34" height="2" fill="#9aa8bd"/><rect x="1" y="37.5" width="34" height="2.5" rx="1" fill="#9aa8bd" opacity=".5"/></svg>`};
const TV=(id,over)=>{const scr='<rect x="5" y="12" width="26" height="17" rx="1.5"/>';
  return `<svg class="basket tv" viewBox="0 0 36 40" aria-hidden="true"><path d="M14 9 L10 3 M22 9 L26 3" stroke="#10223a" stroke-width="1.2" stroke-linecap="round"/><rect x="3" y="9" width="30" height="23" rx="2.5" fill="#10223a"/><rect x="5" y="12" width="26" height="17" rx="1.5" fill="#3d4a5c"/>${GAUGE('t-'+id,scr,5,12,26,17,over,'#8fd0ff')}<path d="M7 14.5 h6" stroke="#fff" stroke-width="1" opacity=".5" stroke-linecap="round"/><path d="M11 32 L9 38 M25 32 L27 38" stroke="#10223a" stroke-width="1.6" stroke-linecap="round"/><rect x="2" y="37.5" width="32" height="2.5" rx="1" fill="#9aa8bd" opacity=".5"/></svg>`};
const SHOP=(col,over)=>`<svg class="basket shop" viewBox="0 0 32 28" aria-hidden="true"><path d="M6.5 12 C6.5 4 13.5 4 13.5 12 M18.5 12 C18.5 4 25.5 4 25.5 12" stroke="#10223a" stroke-width="1.6" fill="none" stroke-linecap="round"/><g class="mound"><ellipse cx="16" cy="12.5" rx="11" ry="6" fill="${over?'#d92d20':col}"/><circle cx="11" cy="11.5" r="2.4" fill="#fff" opacity=".55"/><circle cx="17" cy="10.5" r="2.6" fill="${over?'#ff7d70':col}"/><circle cx="22" cy="12" r="2.2" fill="#fff" opacity=".45"/></g><path d="M3 13 H29 L27 27 H5 Z" fill="#e5383b"/><g fill="#fff" opacity=".35"><rect x="7" y="16" width="3" height="2.2" rx=".6"/><rect x="11.5" y="16" width="3" height="2.2" rx=".6"/><rect x="16" y="16" width="3" height="2.2" rx=".6"/><rect x="20.5" y="16" width="3" height="2.2" rx=".6"/><rect x="7.5" y="20.5" width="3" height="2.2" rx=".6"/><rect x="12" y="20.5" width="3" height="2.2" rx=".6"/><rect x="16.5" y="20.5" width="3" height="2.2" rx=".6"/><rect x="21" y="20.5" width="3" height="2.2" rx=".6"/></g><path d="M2.5 13 H29.5" stroke="#b02a2d" stroke-width="2.4" stroke-linecap="round"/><path d="M5.3 26.5 H26.7" stroke="#b02a2d" stroke-width="1.2"/></svg>`;
const BATTERY=(id,over)=>{const cell='<rect x="11.5" y="9.5" width="13" height="24" rx="1.5"/>';
  return `<svg class="basket battery" viewBox="0 0 36 40" aria-hidden="true"><rect x="14" y="2.5" width="8" height="4" rx="1.2" fill="#10223a"/><rect x="8.5" y="6" width="19" height="31" rx="4" fill="#e9eef5" stroke="#10223a" stroke-width="2"/>${GAUGE('b-'+id,cell,11.5,9.5,13,24,over,'#22c55e')}<path d="M11.5 15.5 H24.5 M11.5 21.5 H24.5 M11.5 27.5 H24.5" stroke="#e9eef5" stroke-width="1"/><path d="M19.5 12 L14.5 22 H18 L16.5 31 L22 19.5 H18.5 Z" fill="#fff" stroke="#10223a" stroke-width=".8" stroke-linejoin="round"/></svg>`};
const DEST=(c,over)=>{const g=groupOf(c);
  return c.k==='c_revolut'?BANK(c.k,over):c.k.startsWith('c_ess_')?PUMP(c.k,over):g==='Logement'?HOUSE(c.k,over):g==='Voiture'?CAR(c.k,over):g==='Téléphonie'?ANTENNA(c.k,over):g==='Abonnements'?TV(c.k,over):c.k==='c_courses'?SHOP(GCOL[g]||GCOL.Autres,over):c.k==='c_loisir'?BATTERY(c.k,over):BASKET(GCOL[g]||GCOL.Autres,over)};
const seen={};
const seat=fe=>`translateX(clamp(calc(126px - 100cqw),calc(92px - ${Math.round((1-fe)*1000)/1000} * 100cqw),0px))`;
let replay=null;
const INFO={};let BIG=null;
function bubble(host,html,x,y,cls='',ms=3500){
  host.querySelector(':scope>.bub')?.remove();
  const b=document.createElement('div');b.className='bub '+cls;b.setAttribute('role','status');b.innerHTML=html;host.appendChild(b);
  if(x!=null){const w=b.offsetWidth,l=Math.max(0,Math.min(host.clientWidth-w,x-w/2));b.style.left=l+'px';b.style.top=(y-b.offsetHeight-8)+'px';b.style.setProperty('--tx',(x-l)+'px')}
  clearTimeout(host._bt);if(ms)host._bt=setTimeout(()=>b.remove(),ms);
}
/* bruitages fabriqués par la page (Web Audio), aucun fichier ; bouton 🔊/🔇 mémorisé */
const SFX=(()=>{
  let ac=null,on=true;try{on=localStorage.getItem('budget-son')!=='0'}catch(e){}
  const ctx=()=>{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A()}if(ac.state==='suspended')ac.resume();return ac};
  const env=(g,t,a,pk,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
  const noise=(c,dur)=>{const b=c.createBuffer(1,Math.ceil(c.sampleRate*dur),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;return s};
  const tone=(c,t,type,f0,f1,dur,pk)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.8);env(g,t,.01,pk,dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.05)};
  const S={
    meow(c,t,k=1){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';
      o.frequency.setValueAtTime(430*k,t);o.frequency.exponentialRampToValueAtTime(820*k,t+.13);o.frequency.exponentialRampToValueAtTime(390*k,t+.45);
      f.type='bandpass';f.Q.value=4;f.frequency.setValueAtTime(900*k,t);f.frequency.linearRampToValueAtTime(1700*k,t+.15);f.frequency.linearRampToValueAtTime(750*k,t+.45);
      env(g,t,.05,.35,.5);o.connect(f).connect(g).connect(c.destination);o.start(t);o.stop(t+.55)},
    fouine(c,t){[0,.085,.17,.255].forEach((d,i)=>{const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),b=t+d;
        o.type='sawtooth';o.frequency.setValueAtTime(1250+i*70,b);o.frequency.exponentialRampToValueAtTime(820,b+.06);
        f.type='bandpass';f.Q.value=7;f.frequency.setValueAtTime(2500,b);f.frequency.exponentialRampToValueAtTime(1700,b+.06);
        env(g,b,.008,.3,.07);o.connect(f).connect(g).connect(c.destination);o.start(b);o.stop(b+.1)});
      const n=noise(c,.2),h=c.createBiquadFilter(),g2=c.createGain();h.type='highpass';h.frequency.value=3500;env(g2,t+.3,.03,.12,.2);n.connect(h).connect(g2).connect(c.destination);n.start(t+.3)},
    nyaa(c,t){S.meow(c,t,1.4)},
    ouch(c,t){S.meow(c,t,.75)},
    purr(c,t){const n=noise(c,1.5),f=c.createBiquadFilter(),am=c.createGain(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();
      f.type='lowpass';f.frequency.value=220;am.gain.value=.5;l.frequency.value=23;lg.gain.value=.5;l.connect(lg).connect(am.gain);
      env(g,t,.2,.9,1.45);n.connect(f).connect(am).connect(g).connect(c.destination);n.start(t);l.start(t);n.stop(t+1.5);l.stop(t+1.5)},
    pop(c,t){tone(c,t,'sine',720,170,.14,.45)},
    boum(c,t){tone(c,t,'sine',150,38,.55,.8);const n=noise(c,.35),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.value=500;env(g,t,.01,.5,.35);n.connect(f).connect(g).connect(c.destination);n.start(t)},
    coin(c,t){tone(c,t,'square',988,988,.09,.12);tone(c,t+.08,'square',1319,1319,.3,.12)},
    squeak(c,t){tone(c,t,'sine',1900,2800,.09,.25);tone(c,t+.13,'sine',2000,3000,.09,.25)},
    whoosh(c,t){const n=noise(c,.75),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(2600,t+.35);f.frequency.exponentialRampToValueAtTime(400,t+.7);env(g,t,.2,.35,.72);n.connect(f).connect(g).connect(c.destination);n.start(t)}
  };
  const refresh=()=>document.querySelectorAll('[data-snd]').forEach(b=>{b.textContent=(on?'🔊':'🔇')+(b.dataset.snd==='long'?(on?' Son':' Son coupé'):'');b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Couper le son':'Activer le son')});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-snd]');if(!b)return;on=!on;try{localStorage.setItem('budget-son',on?'1':'0')}catch(x){}refresh();if(on)play('fouine');else stop()});
  function play(n){if(!on)return;const c=ctx();if(!c)return;try{S[n](c,c.currentTime+.02)}catch(e){}}
  /* voix : narrateur, Omaï (voix grave et calme) et Totoro (voix aiguë et vive), via la synthèse vocale du navigateur */
  const TS=window.speechSynthesis;let fv=null,fm=null,ft=null;
  const pick=()=>{const v=(TS?TS.getVoices():[]).filter(x=>/^fr/i.test(x.lang));fv=v.find(x=>/julie|denise|amelie|google/i.test(x.name))||v[0]||null;
    fm=v.find(x=>/paul|henri|thomas|claude|male/i.test(x.name))||fv;ft=v.find(x=>/hortense|amelie|denise/i.test(x.name)&&x!==fv)||fv};
  const VOX={nar:()=>[fv,1,.95],omai:()=>[fm,.85,.92],toto:()=>[ft,1.45,1.12]};
  if(TS){pick();TS.onvoiceschanged=pick}
  function say(txt,who='nar',cut=false){if(!on||!TS||!VOX[who])return;
    const t=String(txt).replace(/<[^>]*>/g,'').replace(/[«»]/g,'').replace(/[☀-➿\u{1F300}-\u{1FAFF}♪♫✦]/gu,'').replace(/\s+/g,' ').trim();if(!t)return;
    const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
    const ts=t.replace(/\b(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?\b/g,(m,d,mo)=>+mo>=1&&+mo<=12?`${+d===1?'1er':+d} ${MOIS[mo-1]}`:m);
    if(cut)TS.cancel();const [vv,pi,ra]=VOX[who](),u=new SpeechSynthesisUtterance(ts);u.lang='fr-FR';if(vv)u.voice=vv;u.pitch=pi;u.rate=ra;u.volume=1;TS.speak(u)}
  const stop=()=>TS?.cancel(),talking=()=>!!(on&&TS&&(TS.speaking||TS.pending));
  return {play,refresh,say,stop,talking};
})();
function petKitty(svg){
  const scn=svg.closest('.scn'),i=scn&&INFO[scn.dataset.k];if(!i)return;const n=esc(i.name);
  const msg=i.wait?`Miaou ! ${esc(i.wait)} : ${eur.format(i.p)}.`
    :i.over?`Mrrr… ${n} dépasse de <b>${eur.format(i.a-i.p)}</b>.`
    :i.p&&i.a>=i.p?`Prrr ! ${n} : tout est ${i.fixed?'prélevé':'utilisé'}.`
    :i.fixed?`Miaou ! Encore <b>${eur.format(i.p-i.a)}</b> à prélever pour ${n}.`
    :`Miaou ! Il reste <b>${eur.format(i.p-i.a)}</b> sur ${n}.`;
  const r=svg.getBoundingClientRect(),hb=scn.getBoundingClientRect();
  bubble(scn,msg,r.left+r.width/2-hb.left,r.top-hb.top);
  svg.classList.remove('hop');void svg.getBoundingClientRect();svg.classList.add('hop');navigator.vibrate?.([20,60,20,60,20]);SFX.play('meow');setTimeout(()=>SFX.say(msg,'cat',true),350);
  scn.querySelector(':scope>.notes')?.remove();
  const nt=document.createElement('span');nt.className='notes';nt.setAttribute('aria-hidden','true');nt.innerHTML='<i>♪</i><i>♫</i><i>♪</i>';
  nt.style.left=Math.max(0,r.left-hb.left-6)+'px';nt.style.top=(r.top-hb.top+14)+'px';scn.appendChild(nt);setTimeout(()=>nt.remove(),2300);
}
function petBig(){
  const row=$('fcrow');if(!BIG)return;const {base,dR,fut,past,dleft,last}=BIG,left=base-dR-fut;
  const msg=!base?'Miaou ! Ajoute tes revenus et je calcule ton budget par jour.'
    :past?`Mois terminé : il est resté <b>${eur.format(base-dR)}</b>.`
    :left<=0?`Mrrr… plus rien à dépenser ce mois-ci : il manque <b>${eur.format(-left)}</b>.`
    :`Rrrr… Il te reste <b>${eur.format(left)}</b>, soit <b>${eur.format(left/dleft)} par jour</b> jusqu'au ${last}${fut?` (charges fixes à venir déduites : ${eur.format(fut)})`:''}.`;
  bubble(row,msg,null,null,'side');
  row.classList.remove('purr');void row.offsetWidth;row.classList.add('purr');
  const rr=document.createElement('span');rr.className='rr';rr.setAttribute('aria-hidden','true');rr.textContent='rrr ♥';row.appendChild(rr);setTimeout(()=>rr.remove(),1600);
  navigator.vibrate?.([25,35,25,35,25,35,25]);SFX.play('purr');SFX.say(msg,'big',true);
}

/* ===== Film du mois : dessin animé, une scène par ligne de dépense du mois ===== */
const SKY='<defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#d9f0ff"/></linearGradient></defs><rect width="320" height="180" fill="url(#fsky)"/><circle cx="276" cy="30" r="15" fill="#ffd95a"/><g class="cl"><ellipse cx="40" cy="30" rx="18" ry="7" fill="#fff"/><ellipse cx="52" cy="25" rx="11" ry="8" fill="#fff"/></g><g class="cl" style="animation-delay:-12s"><ellipse cx="20" cy="52" rx="14" ry="5" fill="#fff" opacity=".85"/></g>';
const TREE=(x,s=1)=>`<g transform="translate(${x} ${150-30*s}) scale(${s})"><rect x="-2" y="14" width="4" height="16" fill="#8a5a2b"/><circle cy="10" r="11" fill="#4caf50"/><circle cx="-6" cy="14" r="7" fill="#43a047"/><circle cx="6" cy="14" r="7" fill="#66bb6a"/></g>`;
const FBG={
  Logement:SKY+'<path d="M0 118 Q60 88 120 116 T240 108 T320 116 V180 H0Z" fill="#9ad27a"/><path d="M0 132 Q90 112 180 130 T320 126 V180 H0Z" fill="#7cc35e"/>'+TREE(30,1.1)+TREE(70,.8)+TREE(140,.9)+'<rect y="150" width="320" height="30" fill="#d8b47a"/><path d="M0 150 H320" stroke="#b98d52" stroke-width="2"/>'+[0,1,2,3,4,5,6].map(i=>`<rect x="${6+i*16}" y="134" width="4" height="17" fill="#fff"/>`).join('')+'<rect x="4" y="138" width="104" height="3" fill="#fff"/>',
  Alimentation:SKY+'<rect x="118" y="46" width="202" height="104" fill="#f6f1e7"/><rect x="118" y="34" width="202" height="16" fill="#12a46b"/><text x="219" y="46" font-family="Arial,sans-serif" font-weight="800" font-size="11" text-anchor="middle" fill="#fff">SUPERMARCHÉ</text>'+[...Array(13)].map((_,i)=>`<rect x="${118+i*16}" y="50" width="8" height="12" fill="#12a46b"/><rect x="${126+i*16}" y="50" width="8" height="12" fill="#fff"/>`).join('')+'<rect x="130" y="72" width="70" height="78" fill="#cfe8ff" stroke="#8aa8c8" stroke-width="2"/><path d="M165 72 V150" stroke="#8aa8c8" stroke-width="2"/>'+[0,1,2].map(r=>[0,1,2,3,4,5].map(i=>`<rect x="${134+i*11}" y="${80+r*22}" width="7" height="12" rx="1" fill="${['#e63946','#ffd23f','#12a46b','#2f7de1','#ff8a3d','#8b5cf6'][(i+r)%6]}"/>`).join('')).join('')+'<rect y="150" width="320" height="30" fill="#9aa3ad"/>'+[0,1,2,3].map(i=>`<rect x="${10+i*80}" y="164" width="40" height="3" fill="#fff"/>`).join(''),
  Essence:SKY+TREE(20,.9)+'<rect x="104" y="38" width="216" height="14" fill="#84a91e"/><rect x="104" y="52" width="216" height="4" fill="#5f7d10"/><rect x="150" y="56" width="7" height="94" fill="#dfe6ee"/><rect x="290" y="56" width="7" height="94" fill="#dfe6ee"/><text x="212" y="49" font-family="Arial,sans-serif" font-weight="800" font-size="10" text-anchor="middle" fill="#fff">STATION</text><rect x="60" y="70" width="26" height="80" fill="#2f3542"/><rect x="62" y="74" width="22" height="22" fill="#84a91e"/><text x="73" y="89" font-family="Arial,sans-serif" font-weight="800" font-size="10" text-anchor="middle" fill="#fff">⛽</text><rect y="150" width="320" height="30" fill="#5c636e"/>'+[0,1,2,3,4,5].map(i=>`<rect x="${i*60}" y="164" width="30" height="3" fill="#ffd23f"/>`).join(''),
  Voiture:SKY+'<rect x="0" y="70" width="320" height="50" fill="#c7ced8"/>'+[0,1,2,3].map(r=>[...Array(40)].map((_,i)=>`<circle cx="${4+i*8+(r%2)*4}" cy="${78+r*11}" r="3" fill="${['#e63946','#2f7de1','#ffd23f','#12a46b','#fff'][(i*3+r)%5]}"/>`).join('')).join('')+'<rect x="0" y="118" width="320" height="4" fill="#8a94a3"/><rect y="122" width="320" height="58" fill="#3d434d"/>'+[...Array(32)].map((_,i)=>`<rect x="${i*10}" y="122" width="10" height="5" fill="${i%2?'#fff':'#e63946'}"/>`).join('')+[...Array(12)].map((_,i)=>`<rect x="${70+(i%2)*6}" y="${127+Math.floor(i/2)*9}" width="6" height="9" fill="${(i+Math.floor(i/2))%2?'#fff':'#10223a'}"/>`).join('')+'<rect x="66" y="40" width="3" height="88" fill="#10223a"/><rect x="82" y="40" width="3" height="88" fill="#10223a"/><rect x="62" y="40" width="28" height="12" fill="#fff"/><text x="76" y="49" font-family="Arial,sans-serif" font-weight="800" font-size="8" text-anchor="middle" fill="#e63946">FINISH</text>',
  Téléphonie:SKY+[[10,70,30],[44,50,26],[74,84,22],[100,40,30],[134,64,24],[162,30,28],[194,58,24],[222,44,30],[256,72,26],[286,38,34]].map(([x,y,w],j)=>`<rect x="${x}" y="${y}" width="${w}" height="${150-y}" fill="${j%2?'#6f7fa3':'#8794b5'}"/>`+[...Array(Math.floor((150-y)/12))].map((_,r)=>[0,1].map(c=>`<rect x="${x+5+c*(w/2)}" y="${y+5+r*12}" width="${w/2-9}" height="5" fill="${(r+c+j)%3?'#ffe9a8':'#c9d3ea'}"/>`).join('')).join('')).join('')+'<rect y="150" width="320" height="30" fill="#9aa3ad"/><path d="M0 150 H320" stroke="#8b5cf6" stroke-width="2"/><g fill="none" stroke="#8b5cf6" stroke-width="3" opacity=".6"><path d="M250 30 a14 14 0 0 1 0 28"/><path d="M258 22 a24 24 0 0 1 0 44"/></g>',
  Abonnements:'<rect width="320" height="180" fill="#fbe7d6"/><rect x="0" y="0" width="320" height="10" fill="#f3d3b8"/><rect x="24" y="22" width="70" height="56" rx="3" fill="#1d2b55" stroke="#fff" stroke-width="5"/><circle cx="74" cy="38" r="8" fill="#fff6c9"/><circle cx="40" cy="34" r="1.5" fill="#fff"/><circle cx="54" cy="56" r="1.2" fill="#fff"/><path d="M59 22 V78 M24 50 H94" stroke="#fff" stroke-width="3"/><rect x="118" y="30" width="3" height="96" fill="#5a4636"/><path d="M106 30 H134 L128 14 H112 Z" fill="#ffd23f"/><rect x="140" y="96" width="110" height="38" rx="10" fill="#e0458f"/><rect x="134" y="84" width="122" height="20" rx="10" fill="#ef6aa8"/><rect x="134" y="110" width="16" height="30" rx="6" fill="#c7337a"/><rect x="240" y="110" width="16" height="30" rx="6" fill="#c7337a"/><rect y="140" width="320" height="40" fill="#c98b4d"/>'+[0,1,2,3,4,5,6,7].map(i=>`<path d="M${i*40} 140 V180" stroke="#b17a40" stroke-width="2"/>`).join('')+'<ellipse cx="150" cy="166" rx="110" ry="10" fill="#8b5cf6" opacity=".5"/>',
  Loisirs:SKY+'<g transform="translate(70 84)"><circle r="50" fill="none" stroke="#fff" stroke-width="4"/>'+[...Array(8)].map((_,i)=>`<path d="M0 0 L${Math.round(50*Math.cos(i*Math.PI/4))} ${Math.round(50*Math.sin(i*Math.PI/4))}" stroke="#fff" stroke-width="2"/><rect x="${Math.round(50*Math.cos(i*Math.PI/4))-6}" y="${Math.round(50*Math.sin(i*Math.PI/4))-4}" width="12" height="9" rx="2" fill="${['#e63946','#ffd23f','#0fb5c9','#8b5cf6'][i%4]}"/>`).join('')+'<path d="M-8 66 L0 0 L8 66" stroke="#fff" stroke-width="4" fill="none"/></g><path d="M0 20 Q80 44 160 22 T320 24" stroke="#fff" fill="none"/>'+[...Array(16)].map((_,i)=>`<path d="M${i*20+4} ${26+Math.round(8*Math.sin(i*1.1))} l6 0 l-3 8 z" fill="${['#e63946','#ffd23f','#0fb5c9','#12a46b'][i%4]}"/>`).join('')+'<g><path d="M150 60 V96" stroke="#fff"/><ellipse cx="150" cy="52" rx="8" ry="10" fill="#e63946"/><path d="M168 66 V100" stroke="#fff"/><ellipse cx="168" cy="58" rx="8" ry="10" fill="#ffd23f"/></g><rect y="150" width="320" height="30" fill="#7cc35e"/><path d="M0 150 H320" stroke="#5aa33f" stroke-width="2"/>'
};
FBG.Autres=FBG.Logement;
/* la banque, de nuit */
FBG.c_revolut='<rect width="320" height="180" fill="#16234a"/><circle cx="270" cy="32" r="14" fill="#fff6c9"/><circle cx="264" cy="28" r="13" fill="#16234a"/>'+[[30,20],[80,40],[120,16],[190,30],[230,50],[300,64],[60,70],[160,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`).join('')+[[96,78,40],[140,62,34],[178,90,30],[212,70,40],[256,96,30],[290,74,30]].map(([x,y,w],j)=>`<rect x="${x}" y="${y}" width="${w}" height="${150-y}" fill="${j%2?'#26345e':'#2d3d6b'}"/>`+[...Array(Math.floor((150-y)/14))].map((_,r)=>[0,1].map(c=>`<rect x="${x+5+c*(w/2)}" y="${y+6+r*14}" width="${w/2-9}" height="6" fill="${(r*2+c+j)%4?'#3a4a7a':'#ffe9a8'}"/>`).join('')).join('')).join('')+'<rect x="40" y="70" width="4" height="80" fill="#2f3542"/><circle cx="42" cy="68" r="6" fill="#ffe9a8"/><path d="M20 150 L64 150 L42 70 Z" fill="#ffe9a8" opacity=".18"/><rect y="150" width="320" height="30" fill="#3a4150"/><path d="M0 150 H320" stroke="#9aa3ad" stroke-width="2"/>';
const fdate=d=>`${d.slice(8)}/${d.slice(5,7)}`;
function filmScenes(){
  const T=txs(),order=[...GNAMES,'Autres'];
  const C=cats().filter(c=>c.t==='d').sort((a,b)=>order.indexOf(groupOf(a))-order.indexOf(groupOf(b)));
  return C.map(c=>{
    const g=groupOf(c),p=+c.planned||0,own=T.filter(t=>t.cat===c.k).sort((a,b)=>a.date<b.date?-1:1);
    if(PREL.some(x=>x[0]===c.k)){
      const done=own.filter(t=>t.date<=today),todo=own.filter(t=>t.date>today),a=Math.round(done.reduce((s,t)=>s+(+t.amount||0),0)*100)/100;
      if(!done.length)return {c,g,a:0,p,over:false,kind:'wait',detail:todo.length?`Prélèvement prévu le ${fdate(todo[0].date)}`:'Aucun prélèvement ce mois-ci',say:todo.length?`Rendez-vous le ${fdate(todo[0].date)} : ${eur.format(p)}.`:'Rien à prélever ce mois-ci.'};
      return {c,g,a,p,over:false,kind:'go',detail:done.length>1?`${done.length} prélèvements faits${todo.length?`, ${todo.length} à venir`:''}`:`Prélevé le ${fdate(done[0].date)}`,say:a>=p?`Ki-ki ! ${esc(c.name)} : tout est prélevé.`:`Ki-ki-ki ! Encore ${eur.format(p-a)} à prélever.`};
    }
    const a=Math.round(own.reduce((s,t)=>s+(+t.amount||0),0)*100)/100,over=p>0&&a>p;
    if(!a)return {c,g,a:0,p,over:false,kind:'wait',detail:'Pas encore de dépense ce mois-ci',say:`J'attends ! ${eur.format(p)} de prévu.`};
    const by={};for(const t of own){const n=t.nat||t.label||'';if(n)by[n]=(by[n]||0)+1}
    const names=Object.keys(by).sort((x,y)=>by[y]-by[x]).slice(0,3).join(', ');
    return {c,g,a,p,over,kind:'go',detail:`${own.length} dépense${own.length>1?'s':''}${names?' · '+esc(names):''}`,say:over?`Oups… ${eur.format(a-p)} au-delà du prévu !`:`Ki-ki-ki ! Il reste ${eur.format(p-a)}.`};
  });
}
const fatClone=()=>document.querySelector('.fatcat svg').outerHTML.replace(/ id="[^"]*"/g,'');
function filmTitle(n){
  const B=BIG||{},mon=$('month').textContent.replace(/\s*\d{4}\s*$/,'');
  return `<div class="fcard"><div class="fat" aria-hidden="true">${fatClone()}</div><h2>La grande aventure d’Omaï et Totoro</h2><p>Il était une fois un gros chat roux nommé Omaï, très fier de son ventre bien rond.</p><p>${B.base?`En ${esc(mon)}, son ventre contient <b>${eur.format(B.base)}</b>. Son défi : tenir jusqu’au ${esc(B.last||'')} sans avoir le ventre vide !`:'Ce mois-ci, il attend encore ses revenus…'}</p><p>Avec son ami Totoro le chinchilla, il part à la rencontre de ${n} petit${n>1?'s':''} chat${n>1?'s':''}…</p></div>`;
}
function filmEnd(){
  const B=BIG||{base:0,dR:0,fut:0,dleft:1},now=B.base-B.dR,rest=now-B.fut;
  const body=!B.base?'<p>Ajoute tes revenus pour connaître la suite de l’histoire.</p>'
    :`<p>Le ${fdate(today)}, Omaï fait ses comptes : il lui reste <b>${eur.format(now)}</b>.</p>${B.fut?`<p>Mais d’autres petits chats viendront encore : <b>${eur.format(B.fut)}</b> de charges fixes d’ici le ${esc(B.last||'')}.</p>`:''}<p>${rest>0?`S’il reste sage, il pourra dépenser <b>${eur.format(rest/(B.dleft||1))} par jour</b>. Saura-t-il tenir ? Réponse le mois prochain !`:`Hélas, il manquera <b>${eur.format(-rest)}</b>… Omaï devra se serrer la ceinture !`}</p>`;
  return `<div class="fcard"><div class="fat" aria-hidden="true">${fatClone()}</div><h2>Fin… pour ce mois-ci !</h2>${body}<button type="button" data-f="again">Revoir le film</button></div>`;
}
/* style anime : titres d'épisode, lignes de vitesse, gros plan aux grands yeux, onomatopées */
const EPI={Logement:'Retour à la case',Alimentation:'La chasse au poisson',Voiture:'Le grand prix',Essence:'Le plein d’énergie',Téléphonie:'Allô, la Lune ?',Abonnements:'Soirée cinéma',Loisirs:'Le jour de fête',Autres:'Une drôle de mission'};
const SPEED=(()=>{let s='';for(let i=0;i<22;i++){const y=8+((i*53)%164),x=((i*97)%300)-10,l=30+((i*37)%70);s+=`<path d="M${x} ${y} h${l}" stroke="#fff" stroke-width="${1+(i%3)*.6}" stroke-linecap="round" opacity=".75"/>`}return `<svg viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`})();
const FOCUS=(()=>{let s='';const n=56;for(let i=0;i<n;i++){const a=i/n*2*Math.PI,a2=a+Math.PI/n*.55,r=1.8,R=.42+((i*7)%5)*.05;const P=(ang,rad)=>`${(50+Math.cos(ang)*rad*50).toFixed(1)} ${(50+Math.sin(ang)*rad*50).toFixed(1)}`;s+=`<path d="M${P(a,r)} L${P(a2,r)} L${P((a+a2)/2,R)} Z" fill="#fff" opacity=".85"/>`}return `<svg class="focus" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`})();
const FACE=(mood)=>`<svg viewBox="0 0 100 100" aria-hidden="true">
<path d="M17 44 L21 5 L46 25 Z M83 44 L79 5 L54 25 Z" fill="url(#kfur)" stroke="#8a4a1c" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M23 35 L25 13 L39 25 Z M77 35 L75 13 L61 25 Z" fill="#f4a3b8"/>
<ellipse cx="50" cy="56" rx="39" ry="33" fill="url(#kfur)" stroke="#8a4a1c" stroke-width="1.4"/>
<path d="M44 25 q1 6 0 10 M50 24 v11 M56 25 q-1 6 0 10" stroke="#bf5f1c" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<ellipse cx="50" cy="72" rx="15" ry="11" fill="#fff7ee"/>
${mood==='sad'?
 '<path d="M24 54 q11 -7 22 0 M54 54 q11 -7 22 0" stroke="#10223a" stroke-width="3" fill="none" stroke-linecap="round"/>':
 `<g><ellipse cx="34" cy="52" rx="11" ry="14" fill="#10223a"/><ellipse cx="34" cy="54" rx="9.5" ry="12" fill="#3f9a3a"/><ellipse cx="34" cy="58" rx="8" ry="7" fill="#a3d14a"/><ellipse cx="34" cy="53" rx="4.5" ry="8" fill="#0a1424"/><circle class="shine" cx="30" cy="46" r="3.8" fill="#fff"/><circle cx="38.5" cy="60" r="1.8" fill="#fff"/><path d="M22 41 Q34 33 46 42" stroke="#10223a" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>
 <g><ellipse cx="66" cy="52" rx="11" ry="14" fill="#10223a"/><ellipse cx="66" cy="54" rx="9.5" ry="12" fill="#3f9a3a"/><ellipse cx="66" cy="58" rx="8" ry="7" fill="#a3d14a"/><ellipse cx="66" cy="53" rx="4.5" ry="8" fill="#0a1424"/><circle class="shine" cx="62" cy="46" r="3.8" fill="#fff"/><circle cx="70.5" cy="60" r="1.8" fill="#fff"/><path d="M54 42 Q66 33 78 41" stroke="#10223a" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>`}
<ellipse cx="20" cy="70" rx="7" ry="3.6" fill="#ff7aa2" opacity=".6"/><ellipse cx="80" cy="70" rx="7" ry="3.6" fill="#ff7aa2" opacity=".6"/>
<path d="M16 68 l3 -4 M20 69 l3 -4 M78 68 l3 -4 M82 69 l3 -4" stroke="#e0507e" stroke-width="1"/>
<path d="M47.5 66 H52.5 L50 69 Z" fill="#e0708f"/>
${mood==='sad'?'<path d="M44 76 q6 -4 12 0" stroke="#8a4a1c" stroke-width="1.6" fill="none" stroke-linecap="round"/>':'<path d="M43 71 q3.5 4.5 7 0 q3.5 4.5 7 0" stroke="#8a4a1c" stroke-width="1.6" fill="none" stroke-linecap="round"/>'}
<path d="M32 72 L6 68 M32 75 L6 78 M68 72 L94 68 M68 75 L94 78" stroke="#fff" stroke-width="1.1" opacity=".9"/>
</svg>`;
let FILM=null;
const STORY={Logement:'Omaï rentre à la maison, où les chats du foyer l’attendent, la patte tendue.',Alimentation:'il file au supermarché : le chat cuisinier a rempli son panier.',Voiture:'il passe par le circuit, où les pilotes veulent assurer leurs voitures.',Essence:'à la station-service, le pompiste a fait le plein.',Téléphonie:'en ville, les chats des téléphones l’appellent.',Abonnements:'le soir tombe : au salon, les chats des écrans l’attendent.',Loisirs:'voici la fête foraine : le chat des loisirs veut s’amuser !',Autres:'une drôle de mission l’attend.'};
const LINK=['Puis ','Ensuite, ','Un peu plus tard, ','Sans perdre de temps, ','Après ça, '];
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
function filmChapters(sc){const ch=[];for(const s of sc){let c=ch[ch.length-1];if(!c||c.g!==s.g)ch.push(c={g:s.g,lines:[]});c.lines.push(s)}return ch}
function beatText(s,after,F){
  const n=`le chat « ${esc(s.c.name)} »`,fixed=PREL.some(x=>x[0]===s.c.k);
  let tail='.';
  if(F.base&&after<0)tail+=' Son ventre est vide ! Totoro lui tend un brin de foin.';
  else if(F.base&&after/F.base<.5&&!F.gurgle){F.gurgle=1;tail+=' Son ventre commence à gargouiller… Totoro s’inquiète.'}
  if(s.c.k==='c_revolut')return `Mais dans l’ombre, ${n} file vers la banque avec ${eur.format(s.a)}… Omaï n’a rien vu venir${tail}`;
  if(s.over)return `Catastrophe ! ${cap1(n)} a dépensé ${eur.format(s.a)}, soit ${eur.format(s.a-s.p)} de plus que prévu ! Omaï grimace${tail}`;
  return fixed?`${cap1(n)} tend la patte : ${eur.format(s.a)}. Omaï paie${tail}`:`${cap1(n)} a dépensé ${eur.format(s.a)} sur ${eur.format(s.p)} prévus. Omaï paie${tail}`;
}
function filmPanTo(html){
  const st=$('fstage'),old=[...st.querySelectorAll('.fpan')],p=document.createElement('div');
  p.className='fpan'+(old.length?' pin':'');p.innerHTML=html;st.appendChild(p);
  if(old.length)SFX.play('whoosh');old.forEach(o=>{o.classList.add('pout');setTimeout(()=>o.remove(),950)});return p;
}
const FBGSVG=k=>`<svg class="fbg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${FBG[k]}</svg>`;
async function filmChapter(F,i,W){
  const C=F.ch[i],N=F.ch.length,col=GCOL[C.g]||GCOL.Autres;
  const bgKey=s=>FBG[s.c.k]?s.c.k:FBG[s.g]?s.g:'Autres';
  let bk=bgKey(C.lines[0]);
  let left=F.base-F.ch.slice(0,i).reduce((t,c)=>t+c.lines.reduce((u,s)=>u+s.a,0),0);
  const p=filmPanTo(`${FBGSVG(bk)}<div class="fspeed">${SPEED}</div><div class="fnar" style="--gc:${col}"></div>${F.base?`<div class="dwallet fwal">👛 <b>${eur.format(left)}</b></div>`:''}<div class="chin in fomt" style="transition:none">${CHIN()}</div><div class="fcatw dbig in fomb" style="transition:none">${bigKitty()}</div>`);
  const omb=p.querySelector('.fomb'),omt=p.querySelector('.fomt');if(F.base)dayFat(omb,left,F.base);
  const nar=p.querySelector('.fnar'),sp=p.querySelector('.fspeed'),wal=p.querySelector('.fwal');
  const say=t=>{nar.innerHTML=t;nar.classList.remove('swap');void nar.offsetWidth;nar.classList.add('swap')};
  const add=html=>{const d=document.createElement('div');d.innerHTML=html.trim();const e=d.firstElementChild;p.appendChild(e);return e};
  if(!await W(950))return false;
  const thief=C.lines.some(s=>s.c.k==='c_revolut')?' Mais quelqu’un rôde dans l’ombre…':'';
  say((i===0?'Première étape : ':(i===N-1&&N>1?'Dernière étape : ':LINK[(i-1)%LINK.length]))+(STORY[C.g]||STORY.Autres)+thief);
  if(!F.red)add(`<div class="fep" style="--gc:${col}"><div class="slash"></div><b>CHAPITRE ${i+1}</b><span>${esc(EPI[C.g]||EPI.Autres)}</span></div>`);
  if(!await W(2300))return false;
  const talk=async()=>{let t=0;while(SFX.talking()&&t<20000){if(!await W(100))return false;t+=100}return true};
  const hl=C.lines.find(s=>s.over)||C.lines.filter(s=>s.kind==='go').sort((a,b)=>b.a-a.a)[0];
  let pc=null,pd=null;
  for(const s of C.lines){
    if(!await talk())return false;
    const go=s.kind==='go',k2=bgKey(s);
    if(k2!==bk){bk=k2;const nb=add(FBGSVG(bk));nb.classList.add('fade');p.insertBefore(nb,sp);const olds=[...p.querySelectorAll('.fbg')].filter(x=>x!==nb);setTimeout(()=>olds.forEach(o=>o.remove()),1000)}
    const r=s.p?Math.min(1,s.a/s.p):(s.a?1:0),m1=s.over?-3:Math.round(((1-r)*9+(r?0:4))*10)/10,g1=Math.round((1-r)*130)/10;
    const dest=add(`<div class="fdest gone" data-m="${m1}" data-g="${g1}" style="--m1:13px;--g1:13px">${DEST(s.c,s.over).replace(/id="/g,'id="f-').replace(/url\(#/g,'url(#f-')}</div>`);
    const cat=add(`<div class="fcatw walk" style="--to:10%">${FOUINE(go?preyFor(s.c.k):'',COSTK[s.c.k]||COST[s.g],true)}</div>`);
    if(pc){const a=pc,b=pd;a.classList.add('walk','leave');b.classList.add('gone');setTimeout(()=>{a.remove();b.remove()},2400)}
    if(!await W(40))return false;
    dest.classList.remove('gone');cat.classList.add('arrive');if(go)sp.classList.add('on');say(beatText(s,left-s.a,F));
    if(!await W(2100))return false;sp.classList.remove('on');
    if(go){
      cat.classList.add('drop');if(!await W(300))return false;
      dest.style.setProperty('--m1',dest.dataset.m+'px');dest.style.setProperty('--g1',dest.dataset.g+'px');
      left-=s.a;if(wal){wal.querySelector('b').textContent=eur.format(left);wal.classList.remove('hit');void wal.offsetWidth;wal.classList.add('hit');SFX.play('coin')}
      if(F.base){dayFat(omb,left,F.base);omt.classList.remove('hop');void omt.offsetWidth;omt.classList.add('hop')}
      const pop=add(`<b class="fono pop">${s.over?'BOUM !':'POP !'}</b>`);SFX.play(s.over?'boum':'pop');setTimeout(()=>pop.remove(),1500);
      [[44,30],[58,40],[50,58],[60,24],[42,52]].forEach(([x,y],j)=>setTimeout(()=>{const e=add(`<span class="fspark" style="left:${x}%;top:${y}%;--gc:${col}" aria-hidden="true">✦</span>`);setTimeout(()=>e.remove(),1000)},j*110));
      cat.classList.remove('walk');
      if(F.base){
        if(!await talk())return false;
        const oline=s.c.k==='c_revolut'?'Au voleur !':s.over?`Quoi ?! ${eur.format(s.a-s.p)} de trop !`:left<0?'Je n’ai plus rien…':OUCH[F.tc%OUCH.length];
        const ob=add(`<div class="fbub dsay2 vo" style="left:auto;right:5%">${esc(oline)}</div>`);if(!await W(30))return false;ob.classList.add('on');
        if(!await W(900)||!await talk())return false;ob.classList.remove('on');setTimeout(()=>ob.remove(),400);
        if(F.tc++%2===0||left/F.base<.5){
          const tline=left<0?'Tiens, un brin de foin !':left/F.base<.5?'Courage, Omaï !':SQUEAK[(F.tc>>1)%SQUEAK.length];
          const tb=add(`<div class="fbub dsay3 vt" style="left:auto;right:27%">${esc(tline)}</div>`);if(!await W(30))return false;tb.classList.add('on');omt.classList.remove('hop');void omt.offsetWidth;omt.classList.add('hop');
          if(!await W(900)||!await talk())return false;tb.classList.remove('on');setTimeout(()=>tb.remove(),400);
        }
      }
      if(s===hl&&!F.red){
        if(!await W(400))return false;
        const cl=add(`<div class="fclose" style="--gc:${col}">${FOCUS}<div class="fface">${FACE(s.over?'sad':'')}</div><b class="fono">${s.over?'Nyaan…':'Nyaa !'}</b></div>`);
        cl.classList.add('on');SFX.play('nyaa');if(!await W(1300))return false;cl.classList.remove('on');cl.classList.add('off');setTimeout(()=>cl.remove(),400);
      }
      cat.querySelector('.kitty').classList.add('hop');SFX.play('fouine');
      const nt=document.createElement('span');nt.className='fnotes';nt.setAttribute('aria-hidden','true');nt.innerHTML='<i>♪</i><i>♫</i><i>♪</i>';nt.style.left='20%';p.appendChild(nt);setTimeout(()=>nt.remove(),2200);
    }else{
      cat.classList.remove('walk');const z=document.createElement('span');z.className='fzz';z.setAttribute('aria-hidden','true');z.textContent='Z z z';cat.appendChild(z);
    }
    const bub=add(`<div class="fbub" style="--bx:8%">${s.say}</div>`);
    if(!await W(30))return false;bub.classList.add('on');
    if(!await W(go?1900:1500))return false;
    if(!await talk())return false;
    bub.classList.remove('on');setTimeout(()=>bub.remove(),400);
    pc=cat;pd=dest;
  }
  if(pc){pc.classList.add('walk','leave');pd.classList.add('gone')}
  return await W(1300);
}
const cardSay=p=>{const c=p.querySelector('.fcard,.fcap');if(c)SFX.say([...c.querySelectorAll('h2,p,b,span')].filter(e=>!e.closest('button')&&!e.parentElement.closest('h2,p,b,span')).map(e=>e.textContent.trim()).filter(Boolean).map(t=>/[.!?…]$/.test(t)?t:t+'.').join(' ').replace(/\b0?(\d+):00\b/g,'$1 heures').replace(/\s·\s/g,', '),'nar')};
async function filmPlay(from){
  const F=FILM;if(!F)return;const tok=++F.tok,ok=()=>FILM===F&&F.tok===tok;
  const W=async ms=>{if(F.red)ms=Math.min(ms,350);let t=0;while(t<ms){await new Promise(r=>setTimeout(r,50));if(!ok())return false;if(!F.paused)t+=50}return true};
  const N=F.ch.length;
  for(let i=from;i<=N;i++){
    F.i=i;$('fcount').textContent=i<0?'Générique':i>=N?'Fin':`Chapitre ${i+1} / ${N}`;
    if(i<0){cardSay(filmPanTo(filmTitle(F.sc.length)));if(!await W(3200))return;{let t=0;while(SFX.talking()&&t<20000){if(!await W(100))return;t+=100}}continue}
    if(i>=N){cardSay(filmPanTo(filmEnd()));return}
    if(!await filmChapter(F,i,W))return;
  }
}
function filmCmd(c){
  const F=FILM;if(!F)return;const N=F.ch.length;
  if(c==='close'){SFX.stop();F.tok++;F.ov.remove();document.body.style.overflow='';FILM=null;F.back?.focus?.();return}
  if(c==='next'){if(F.i>=N)return;SFX.stop();return filmPlay(Math.min(N,F.i+1))}
  if(c==='prev'){SFX.stop();return filmPlay(Math.max(-1,F.i-1))}
  if(c==='again'){SFX.stop();F.gurgle=0;F.paused=false;filmSetPlay();return filmPlay(-1)}
  if(c==='play'){F.paused=!F.paused;filmSetPlay();if(F.paused)SFX.stop()}
}
function filmSetPlay(){const b=FILM.ov.querySelector('[data-f="play"]');b.textContent=FILM.paused?'▶':'⏸';b.setAttribute('aria-label',FILM.paused?'Reprendre':'Pause');FILM.ov.classList.toggle('paused',FILM.paused)}
function filmOpen(){
  if(FILM||DAY)return;
  const ov=document.createElement('div');ov.className='film';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Film du mois');
  ov.innerHTML='<div class="fstage open" id="fstage"></div><div class="fctl"><button type="button" data-f="prev" aria-label="Chapitre précédent">⏮</button><button type="button" data-f="play" aria-label="Pause">⏸</button><button type="button" data-f="next" aria-label="Chapitre suivant">⏭</button><span id="fcount" aria-live="polite"></span><button type="button" data-snd aria-label="Couper le son">🔊</button><button type="button" data-f="close" aria-label="Fermer le film">✕</button></div>';
  document.body.appendChild(ov);document.body.style.overflow='hidden';
  const sc=filmScenes().filter(s=>s.kind==='go');
  FILM={ov,sc,ch:filmChapters(sc),base:(BIG&&BIG.base)||0,gurgle:0,tc:0,i:-1,tok:0,paused:false,red:matchMedia('(prefers-reduced-motion: reduce)').matches,back:document.activeElement};
  ov.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b)filmCmd(b.dataset.f)});
  ov.addEventListener('keydown',e=>{if(e.key==='Escape')filmCmd('close');else if(e.key==='ArrowRight')filmCmd('next');else if(e.key==='ArrowLeft')filmCmd('prev');else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();filmCmd('play')}});
  SFX.refresh();ov.querySelector('[data-f="close"]').focus();
  filmPlay(-1);
}
$('filmBtn').onclick=filmOpen;SFX.refresh();
new MutationObserver(ms=>{const done=new Set();for(const m of ms){const el=m.target;if(done.has(el)||!el.closest||!el.closest('.film'))continue;
  const was=m.oldValue||'',cl=el.classList;
  if(cl.contains('fnar')&&cl.contains('swap')&&!/\bswap\b/.test(was)){done.add(el);SFX.say(el.textContent,'nar')}
  else if(cl.contains('fbub')&&cl.contains('on')&&(cl.contains('vo')||cl.contains('vt'))&&!/\bon\b/.test(was)){done.add(el);SFX.say(el.textContent,cl.contains('vo')?'omai':'toto')}
}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});

/* ===== La journée du gros chat ===== */
const DAYPLAN=[['Logement','07:00','Le matin, à la maison','rgba(255,190,150,.55)'],['Alimentation','09:00','Au supermarché','transparent'],['Essence','11:00','À la station-service','transparent'],['Voiture','13:00','Au circuit','transparent'],['Téléphonie','15:00','En ville','rgba(255,235,200,.4)'],['Loisirs','17:00','À la fête foraine','rgba(255,170,110,.5)'],['Abonnements','21:00','Soirée au salon','rgba(70,80,170,.55)'],['Autres','22:00','Dernière course','rgba(70,80,170,.55)']];
const PHR={c_loyer:'Le loyer, s’il te plaît !',c_eau:'Glou glou… l’eau !',c_engie:'Pour la lumière !',c_poubelle:'Les poubelles… ça sent !',c_maaf:'L’assurance, au cas où !',c_bouygue:'Sans moi, pas d’internet !',c_courses:'Le poisson, ça se paie !',c_da_c5:'L’assurance de la voiture !',c_da_dasia:'L’assurance de l’autre voiture !',c_ess_c5:'Le plein de la voiture !',c_ess_dasia:'Le plein de l’autre voiture !',c_lebara_sb:'Allô ? Mon forfait !',c_lebara_tb:'Allô ? Mon forfait !',c_lebara_nb:'Allô ? Mon forfait !',c_lebara_kb:'Allô ? Mon forfait !',c_disney:'Ce soir, un bon film !',c_adn:'Ce soir, des animés !',c_appel:'Pour le nuage !',c_revolut:'Haut les pattes ! C’est la banque !',c_loisir:'On s’amuse !'};
const OUCH=['Aïe !','Mon ventre…','Déjà ?!','Bon, d’accord…','Miaou, ça pique !','Tiens, voilà !','Encore ?!','Snif…'];
/* Omaï : roux tigré, même silhouette que les petits chats pour garder les animations */
const OMAI_COL='<path d="M25.9 11.2 q1.4 2.4 4.4 2.5" stroke="#2c9e97" stroke-width="1.35" fill="none" stroke-linecap="round"/><circle cx="29.4" cy="14.3" r=".7" fill="#e9c35a" stroke="#b8902c" stroke-width=".2"/>';
const bigKitty=()=>KITTY('',{}).replace('<path d="M8 12.8 C8','<path class="belly" d="M8 12.8 C8').replace('<ellipse cx="16.5" cy="19.6" rx="7.5" ry="6.3"','<ellipse class="belly" cx="16.5" cy="19.6" rx="7.5" ry="6.3"')
  .replaceAll('url(#kfur)','url(#kfurO)').replaceAll('#c96a24','#d98944').replaceAll('#bf5f1c','#c2702f').replaceAll('#fff7ee','#fff1dc')
  .replaceAll('fill="#a3d14a"','fill="url(#keyeO)"').replaceAll('<path d="M28.6 5.4',OMAI_COL+'<path d="M28.6 5.4')
  .replaceAll('stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75"','stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".85"');
const CHIN=()=>`<svg viewBox="0 0 40 30" aria-hidden="true"><ellipse cx="21" cy="28.6" rx="12" ry="1.2" fill="#10223a" opacity=".16"/>${CHIN_G}</svg>`;
const SQUEAK=['Couic !','Oh là là…','Couic couic !','Moi je mange du foin, c’est gratuit !','Courage, gros chat !','Tu maigris à vue d’œil !'];
let DAY=null;
function dayStops(){
  const sc=filmScenes().filter(s=>s.kind==='go'),by={};for(const s of sc)(by[s.g]=by[s.g]||[]).push(s);
  return DAYPLAN.filter(d=>by[d[0]]).map(([g,hr,place,tint])=>({g,hr,place,tint,lines:by[g]}));
}
function dayFat(big,left,base){const f=base?Math.max(0,Math.min(1,left/base)):0;big.style.setProperty('--by',(1+1.15*f).toFixed(3));big.style.setProperty('--bx',(1+.15*f).toFixed(3))}
const dayTalk=async(alive,W)=>{let t=0;while(SFX.talking()&&t<20000){await W(100);if(!alive())return false;t+=100}return true};
async function dayRun(from=0){
  const D=DAY;if(!D)return;const tok=++D.tok,alive=()=>DAY===D&&D.tok===tok,W=ms=>new Promise(r=>setTimeout(r,D.red?Math.min(ms,250):ms));
  const st=$('fstage'),stops=D.stops,base=(BIG&&BIG.base)||0;
  const paidIn=s=>s.kind==='go'?s.a:0;
  let left=base-stops.slice(0,Math.max(0,from)).reduce((t,x)=>t+x.lines.reduce((u,s)=>u+paidIn(s),0),0);
  const money=()=>eur.format(left);
  if(from===0){
    st.classList.remove('close','open');void st.offsetWidth;st.classList.add('open');
    st.innerHTML=`<div class="fcard"><div class="fat" aria-hidden="true">${document.querySelector('.fatcat svg').outerHTML.replace(/ id="[^"]*"/g,'')}</div><h2>La journée d’Omaï et Totoro</h2><p>Ce matin, il a <b>${eur.format(base)}</b> dans le ventre.</p><p>Son ami Totoro le chinchilla l’accompagne. Va-t-il tenir jusqu’au soir ?</p></div>`;
    cardSay(st);await W(2600);if(!alive()||!await dayTalk(alive,W))return;
  }
  for(let i=from;i<stops.length;i++){
    D.i=i;const S=stops[i],n=S.lines.length,col=GCOL[S.g]||GCOL.Autres;
    st.classList.remove('close','open');void st.offsetWidth;st.classList.add('open');
    const span=Math.min(12,50/n),x0=9;
    st.innerHTML=`<svg class="fbg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${FBG[S.g]||FBG.Autres}</svg><div class="dtint" style="background:${S.tint}"></div>
      <div class="dclock" style="border-left:5px solid ${col}">🕘 ${S.hr} · ${S.place}</div><div class="dwallet">👛 <b>${money()}</b></div>
      ${S.lines.map((s,j)=>`<div class="dcat${s.kind==='go'?'':' zz'}" data-j="${j}" style="left:${(x0+j*(50/n)).toFixed(1)}%;width:${span.toFixed(1)}%"><span class="dtag">${esc(s.c.name.replace('Assurance','Assur.'))}<br>${s.kind==='go'?eur.format(s.a):'le '+(s.detail.match(/\d\d\/\d\d/)||['—'])[0]}</span>${FOUINE('',COSTK[s.c.k]||COST[s.g],true)}</div>`).join('')}
      <div class="chin walk">${CHIN()}</div><div class="fcatw dbig walk">${bigKitty()}</div><div class="fbub dsay"></div><div class="fbub dsay2 vo"></div><div class="fbub dsay3 vt"></div>`;
    $('fcount').textContent=`${S.hr} · ${i+1} / ${stops.length}`;
    const big=st.querySelector('.dbig'),chin=st.querySelector('.chin'),say=st.querySelector('.dsay'),say2=st.querySelector('.dsay2'),say3=st.querySelector('.dsay3'),wal=st.querySelector('.dwallet');
    dayFat(big,left,base);
    SFX.say(`${S.hr.replace(/^0?(\d+):00$/,'$1 heures')}. ${S.place}.`,'nar');
    await W(60);big.classList.add('in');chin.classList.add('in');await W(1800);if(!alive())return;big.classList.remove('walk');chin.classList.remove('walk');
    for(let j=0;j<n;j++){
      const s=S.lines[j],cat=st.querySelector(`.dcat[data-j="${j}"]`),cx=parseFloat(cat.style.left);
      say.style.left=Math.min(14,Math.max(2,cx-6))+'%';say2.classList.remove('on');
      if(s.kind!=='go'){
        say.innerHTML=s.fixed===false||!PREL.some(x=>x[0]===s.c.k)?`${esc(s.c.name)} : rien aujourd’hui !`:`Zzz… ${esc(s.c.name)}, ce sera ${s.detail.replace('Prélèvement prévu ','')}.`;
        say.classList.add('on');await W(1500);if(!alive()||!await dayTalk(alive,W))return;say.classList.remove('on');continue;
      }
      say.innerHTML=`${esc(PHR[s.c.k]||'À moi !')} <b>${eur.format(s.a)}</b>`;say.classList.add('on');
      cat.querySelector('.kitty').classList.add('hop');SFX.play('fouine');
      await W(900);if(!alive())return;
      const coin=document.createElement('span');coin.className='dcoin';coin.textContent='🪙';coin.style.left='76%';coin.style.top='58%';st.appendChild(coin);
      await W(30);coin.style.left=(cx+span/3)+'%';coin.style.top='66%';
      await W(560);if(!alive())return;coin.remove();SFX.play('coin');
      left-=s.a;wal.querySelector('b').textContent=money();wal.classList.remove('hit');void wal.offsetWidth;wal.classList.add('hit');dayFat(big,left,base);
      const ls=document.createElement('span');ls.className='dloss';ls.textContent='−'+eur.format(s.a);ls.style.left='72%';ls.style.top='40%';st.appendChild(ls);
      cat.querySelector('.dtag').classList.add('ok');
      say2.style.left='auto';say2.style.right='14%';say3.style.left='auto';say3.style.right='3%';say2.innerHTML=s.over?`Hé ! ${eur.format(s.a-s.p)} de plus que prévu !`:left<0?'Je n’ai plus rien…':OUCH[(i*3+j)%OUCH.length];say2.classList.add('on');setTimeout(()=>SFX.play(s.over||left<0?'boum':'ouch'),120);
      if((i+j)%2===0){say3.innerHTML=SQUEAK[(i*2+j)%SQUEAK.length];say3.classList.add('on');chin.classList.remove('hop');void chin.offsetWidth;chin.classList.add('hop');setTimeout(()=>SFX.play('squeak'),350)}else say3.classList.remove('on');
      await W(1100);if(!alive()||!await dayTalk(alive,W))return;say.classList.remove('on');
    }
    await W(400);say2.classList.remove('on');say3.classList.remove('on');big.classList.add('walk','out');chin.classList.add('walk','out');await W(1400);if(!alive())return;
    st.classList.add('close');await W(450);if(!alive())return;
  }
  /* fin de journée */
  const B=BIG||{fut:0,dleft:1},fut=B.fut||0,rest=left-fut;
  st.classList.remove('close','open');void st.offsetWidth;st.classList.add('open');
  st.innerHTML=`<svg class="fbg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${FBG.Logement}</svg><div class="dtint" style="background:rgba(40,50,140,.7)"></div><div class="chin in sleep" style="transition:none">${CHIN()}</div><div class="fcatw dbig in sleep" style="transition:none">${bigKitty()}</div>
   <div class="fcap" style="--gc:#2f7de1;left:auto;right:3%;max-width:60%"><b>23:00 · Bonne nuit !</b><span>Il reste <em>${eur.format(left)}</em> dans le porte-monnaie.${fut?` Encore ${eur.format(fut)} de charges fixes à venir : ${rest>0?`il restera ${eur.format(rest)}, soit ${eur.format(rest/(B.dleft||1))} par jour.`:`il manquera ${eur.format(-rest)}.`}`:''}</span></div>
   <div class="fcard" style="background:none;justify-content:flex-end;padding-bottom:4%"><button type="button" data-f="again">Revoir la journée</button></div>`;
  dayFat(st.querySelector('.dbig'),left,base);$('fcount').textContent='Fin';D.i=stops.length;cardSay(st);
}
function dayCmd(c){
  const D=DAY;if(!D)return;
  if(c==='close'){SFX.stop();D.tok++;D.ov.remove();document.body.style.overflow='';DAY=null;D.back?.focus?.();return}
  if(c==='next'&&(D.i??-1)>=D.stops.length)return;
  SFX.stop();
  if(c==='again')return dayRun(0);
  if(c==='next')return dayRun(Math.min(D.stops.length,(D.i??-1)+1));
  if(c==='prev')return dayRun(Math.max(0,Math.min(D.stops.length,D.i??0)-1));
}
function dayOpen(){
  if(DAY||FILM)return;
  const ov=document.createElement('div');ov.className='film';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','La journée d’Omaï et Totoro');
  ov.innerHTML='<div class="fstage" id="fstage"></div><div class="fctl"><button type="button" data-f="prev" aria-label="Lieu précédent">⏮</button><button type="button" data-f="again" aria-label="Recommencer">↻</button><button type="button" data-f="next" aria-label="Lieu suivant">⏭</button><span id="fcount" aria-live="polite"></span><button type="button" data-snd aria-label="Couper le son">🔊</button><button type="button" data-f="close" aria-label="Fermer">✕</button></div>';
  document.body.appendChild(ov);document.body.style.overflow='hidden';
  DAY={ov,stops:dayStops(),tok:0,i:-1,red:matchMedia('(prefers-reduced-motion: reduce)').matches,back:document.activeElement};
  ov.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b)dayCmd(b.dataset.f)});
  ov.addEventListener('keydown',e=>{if(e.key==='Escape')dayCmd('close');else if(e.key==='ArrowRight')dayCmd('next');else if(e.key==='ArrowLeft')dayCmd('prev')});
  SFX.refresh();ov.querySelector('[data-f="close"]').focus();
  dayRun(0);
}
$('dayBtn').onclick=dayOpen;

document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const k=t.closest('.kitty'),f=t.closest('.fatcat');if(e.detail)(k||f)?.blur();
  if(k){petKitty(k);return}if(f){petBig();return}
  const dd=t.closest('.basket.dtl');if(dd){if(e.detail)dd.blur();showDetail(dd)}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target;if(!t.closest)return;const k=t.closest('.kitty');if(k){e.preventDefault();petKitty(k)}else if(t.closest('.fatcat')){e.preventDefault();petBig()}else if(t.closest('.basket.dtl')){e.preventDefault();showDetail(t.closest('.basket.dtl'))}});
function scene(c,a,p,over,trk,fe=0){
  let wait='';const isF=PREL.some(x=>x[0]===c.k);
  if(isF){
    const fx=fixedTx().filter(t=>t.cat===c.k);
    a=Math.round(fx.filter(t=>t.date<=today).reduce((s,t)=>s+(+t.amount||0),0)*100)/100;over=false;
    if(!a){const nx=fx.map(t=>t.date).sort()[0];if(nx)wait=`Prélèvement le ${nx.slice(8)}/${nx.slice(5,7)}`}
  }
  INFO[c.k]={name:c.name,a,p,over,wait,fixed:isF};
  const r=p?Math.min(1,a/p):(a?1:0),m1=over?-3:Math.round(((1-r)*9+(r?0:4))*10)/10,g1=Math.round((1-r)*130)/10,key=ymStr()+'|'+c.k,now=Date.now();
  let s=seen[key];
  if(!s||s.a!==a||replay===c.k){s=seen[key]={a,t:now+(replay===c.k?600:0),m0:s?s.m1:13,g0:s?s.g1:13,f0:s?s.f:0}}
  s.m1=m1;s.g1=g1;s.f=fe;
  const el=now-s.t,go=el<4100&&!wait;
  return `<div class="scn${go?' go':''}${wait?' wait':''}" data-k="${c.k}" style="--from:${seat(s.f0)};--back:${seat(fe)};--d:${-el}ms;--m0:${s.m0}px;--m1:${m1}px;--g0:${s.g0}px;--g1:${g1}px">${wait?`<span class="wt">${wait}</span>`:''}${KITTY(preyFor(c.k),COSTK[c.k]||COST[groupOf(c)],true).replace('<svg class="kitty"',`<svg class="kitty" role="button" tabindex="0" aria-label="Chat de ${esc(c.name)} : touche-le pour savoir ce qu'il reste"`)}${DTL_K.has(c.k)?DEST(c,over).replace(/<svg class="basket([^"]*)" viewBox="([^"]*)" aria-hidden="true"/,`<svg class="basket$1 dtl" viewBox="$2" role="button" tabindex="0" aria-label="${esc(c.name)} : voir le détail des dépenses du mois"`):DEST(c,over)}${trk}</div>`;
}
/* détail des dépenses : survoler ou toucher le panier (Courses), la pompe (Essence) ou la batterie (Loisir) */
const DTL_K=new Set(['c_courses','c_ess_c5','c_ess_dasia','c_loisir']);
function showDetail(svg,stay){
  const scn=svg.closest('.scn'),k=scn&&scn.dataset.k;if(!k||!DTL_K.has(k))return;
  const c=cats().find(x=>x.k===k)||{name:''},L=txs().filter(t=>t.cat===k&&t.t==='d').sort((a,b)=>a.date.localeCompare(b.date));
  const tot=L.reduce((s,t)=>s+(+t.amount||0),0),p=+c.planned||0,MAX=8;
  const li=t=>`<div class="dl"><span>${esc(t.date.slice(8))}/${esc(t.date.slice(5,7))}</span><span>${esc(t.nat||t.label||'—')}${t.date>today?' <em>(à venir)</em>':''}</span><b>${eur.format(+t.amount||0)}</b></div>`;
  const html=`<b>${esc(c.name)}</b> · ${L.length} dépense${L.length>1?'s':''}`+(L.length?`<div class="dls">${L.slice(-MAX).map(li).join('')}</div>${L.length>MAX?`<small>${L.length-MAX} plus ancienne${L.length-MAX>1?'s':''} non affichée${L.length-MAX>1?'s':''}</small>`:''}`:'<br>Aucune dépense ce mois-ci.')
    +`<div class="dt">Total <b>${eur.format(tot)}</b>${p?` sur ${eur0.format(p)} prévus`:''}</div>`;
  const r=svg.getBoundingClientRect(),hb=scn.getBoundingClientRect();
  bubble(scn,html,r.left+r.width/2-hb.left,r.top-hb.top,'det',stay?0:6000);
}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!e.target.closest)return;const d=e.target.closest('.basket.dtl');if(d&&!d.contains(e.relatedTarget))showDetail(d,true)});
document.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse'||!e.target.closest)return;const d=e.target.closest('.basket.dtl');if(d&&!d.contains(e.relatedTarget))d.closest('.scn')?.querySelector(':scope>.bub.det')?.remove()});
/* prélèvements fixes : jour du mois du prélèvement de chaque charge (comptée chaque mois dès que son prévu est > 0) */
const PREL=[['c_loyer',5],['c_eau',15],['c_engie',16],['c_poubelle',1],['c_maaf',10],['c_bouygue',9],['c_da_c5',4],['c_da_dasia',11],['c_disney',18],['c_adn',15],['c_revolut',6],['c_lebara_sb',4],['c_lebara_tb',1],['c_lebara_nb',12],['c_lebara_kb',20],['c_appel',1]];
const SPLIT={};
const fixedTx=()=>{
  const last=new Date(ym.y,ym.m,0).getDate(),C=cats(),out=[];
  for(const [k,day] of PREL){
    const c=C.find(x=>x.k===k);if(!c||!(+c.planned>0))continue;
    const parts=SPLIT[k],sp=parts?Math.round(parts.reduce((s,x)=>s+x[1],0)*100)/100:0;
    const lines=parts&&Math.abs(sp-(+c.planned))<0.005?parts:[[day,+c.planned]];
    lines.forEach(([d,amount],i)=>out.push({k:`f_${k}_${i}`,kind:'tx',t:'d',cat:k,label:'Prélèvement',amount,date:`${ymStr()}-${p2(Math.min(d,last))}`,fixed:true,at:0}));
  }
  return out;
};

let items=new Map(), store=null, type='d', editing=null, lastDel=null, toastT=0;
const isDemo=()=>![...items.values()].some(o=>o.kind==='cat'||o.kind==='tx');
const cats=()=>isDemo()?DEF:[...items.values()].filter(o=>o.kind==='cat').sort((a,b)=>(a.order??0)-(b.order??0)||a.name.localeCompare(b.name,'fr'));
const txs=()=>[...(isDemo()?demoTx():[...items.values()].filter(o=>o.kind==='tx'&&!o.auto)),...fixedTx()].filter(o=>o.date&&o.date.startsWith(ymStr())).sort((a,b)=>b.date.localeCompare(a.date)||(b.at||0)-(a.at||0));

/* stockage : dans ce navigateur (localStorage), rien n'est envoyé nulle part */
const LS='budget-v1';
let saveFailed=false;
const persist=()=>{try{localStorage.setItem(LS,JSON.stringify(Object.fromEntries(items)));saveFailed=false}catch(e){saveFailed=true}};
function initStore(){
  try{const raw=JSON.parse(localStorage.getItem(LS)||'{}');items=new Map(Object.entries(raw))}catch(e){}
  store={save:async o=>{items.set(o.k,o);persist();if(saveFailed)throw new Error('ls')},del:async k=>{items.delete(k);persist()}};
  render();
}
async function save(o){
  if(!store){toast('Enregistrement pas encore prêt, réessaie dans un instant.');return false}
  try{
    if(isDemo()){for(const [i,c] of DEF.entries())if(c.k!==o.k)await store.save({...c,order:i})}
    await store.save(o);return true;
  }catch(e){toast('Échec de l’enregistrement (stockage du navigateur refusé ?).');return false}
}

/* rendering */
function row(c,a,max,tag='div',cls=''){
  const p=+c.planned||0,over=c.t==='d'&&p>0&&a>p,diff=a-p;
  const note=p===0?'non prévu':Math.round(diff)===0?'pile le prévu':c.t==='d'?(over?`+${eur0.format(diff)} de trop`:`reste ${eur0.format(-diff)}`):(diff>=0?`+${eur0.format(diff)}`:`manque ${eur0.format(-diff)}`);
  const trk=`<div class="trk"><div class="rd"><div class="fil${over?' o':''}" style="width:${Math.min(a,p||a)/max*100}%"></div>${over?`<div class="fil o" style="left:${p/max*100}%;width:${(a-p)/max*100}%;border-radius:0 3px 3px 0"></div>`:''}</div>${p?`<div class="pln" style="left:${p/max*100}%"></div>`:''}</div>`;
  return `<${tag} class="cat ${cls}"><span class="nm">${esc(c.name)}</span>${tag==='div'&&c.t==='d'?scene(c,a,p,over,trk,Math.min(1,a/max)):trk}<span class="val">${eur.format(a)}<small class="${over||(c.t==='r'&&diff<0&&p)?'o':''}">${esc(note)} · prévu ${eur0.format(p)}</small></span></${tag}>`;
}
function bars(list,actual,grouped){
  if(!list.length)return '<p class="empty">Aucune catégorie.</p>';
  const m=cs=>Math.max(1,...cs.map(c=>Math.max(+c.planned||0,actual[c.k]||0)));
  if(!grouped){const max=m(list);return list.map(c=>row(c,actual[c.k]||0,max)).join('')}
  const gs=GNAMES.map(g=>{const cs=list.filter(c=>groupOf(c)===g);return {g,cs,planned:cs.reduce((s,c)=>s+(+c.planned||0),0),a:cs.reduce((s,c)=>s+(actual[c.k]||0),0)}}).filter(x=>x.cs.length);
  const gmax=Math.max(1,...gs.map(x=>Math.max(x.planned,x.a)));
  return gs.map(x=>{const imax=m(x.cs);
    return `<details class="grp" data-g="${esc(x.g)}" style="--gc:${GCOL[x.g]||GCOL.Autres}" ${openG.has(x.g)?'open':''}>${row({name:x.g+' ('+x.cs.length+')',planned:x.planned,t:'d'},x.a,gmax,'summary','gh')}<div class="items">${x.cs.map(c=>row(c,actual[c.k]||0,imax)).join('')}${DETAIL[x.g]?natBreak(x.cs,DETAIL[x.g]):''}</div></details>`}).join('');
}
function natBreak(cs,cfg){
  const ks=new Set(cs.map(c=>c.k)),by={};
  for(const t of txs())if(ks.has(t.cat)){const n=t.nat||'Non précisé';by[n]=(by[n]||0)+(+t.amount||0)}
  const e=Object.entries(by).sort((a,b)=>b[1]-a[1]);if(!e.length)return '';
  const max=e[0][1]||1;
  return `<div class="nat"><h3>${esc(cfg.head)}</h3>${e.map(([n,v])=>`<div class="nr"><span>${cfg===DETAIL.Alimentation?badge(n):''}${esc(n)}</span><div class="b" style="width:${v/max*100}%"></div><span>${eur.format(v)}</span></div>`).join('')}</div>`;
}
function render(){
  const [y,m]=[ym.y,ym.m];
  $('month').textContent=new Date(y,m-1,1).toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
  $('demo').hidden=!isDemo();
  const C=cats(),T=txs(),act={};
  for(const t of T)act[t.cat]=(act[t.cat]||0)+(+t.amount||0);
  const actB={};for(const t of T)if(!t.fixed||t.date<=today)actB[t.cat]=(actB[t.cat]||0)+(+t.amount||0);
  const sum=(t,f)=>C.filter(c=>c.t===t).reduce((s,c)=>s+f(c),0);
  const rR=T.filter(t=>t.t==='r').reduce((s,t)=>s+(+t.amount||0),0),dR=T.filter(t=>t.t==='d'&&(!t.fixed||t.date<=today)).reduce(
    (s,t)=>s+(+t.amount||0),0);
  const rP=sum('r',c=>+c.planned||0),dP=sum('d',c=>+c.planned||0),rest=rR-dR;
  $('rest').textContent=eur.format(rest);$('rest').className='big'+(rest<0?' neg':'');
  const pct=dP?Math.round(dR/dP*100):0,deg=Math.min(100,pct);
  $('restp').textContent=`Prévu : ${eur.format(rP-dP)}`;
  const base=Math.max(rR,rP),fat=base?Math.max(0,Math.min(1,(base-dR)/base)):1,fpct=Math.round(fat*100);
  $('fcBody').style.transform=`scale(${(0.42+0.58*fat).toFixed(3)},${(0.86+0.14*fat).toFixed(3)})`;
  $('fcCheek').style.transform=`scaleX(${(0.8+0.2*fat).toFixed(3)})`;
  $('fcShadow').style.transform=`scaleX(${(0.5+0.5*fat).toFixed(3)})`;
  $('fcMouth').setAttribute('d',fat>=.35?'M50 34.4 q-2.5 3 -5 1.2 M50 34.4 q2.5 3 5 1.2':'M45.5 38 q4.5 -3 9 0');
  const fut=T.filter(t=>t.fixed&&t.date>today).reduce((s,t)=>s+(+t.amount||0),0),lastD=new Date(y,m,0).getDate(),mNow=today.slice(0,7);
  BIG={base,dR,fut,past:ymStr()<mNow,dleft:ymStr()===mNow?lastD-(+today.slice(8))+1:lastD,last:`${lastD}/${p2(m)}`};
  $('fcPct').textContent=`${fpct} %`;
  $('fcLab').textContent=!base?'Ajoute tes revenus pour nourrir le chat.':fat<=0?'Le chat a tout mangé : budget épuisé.':`de tes revenus ${rR?'reçus':'prévus'} restent. Le chat maigrit à chaque dépense : caresse-le !`;
  $('fcrow').setAttribute('aria-label',`Chat des revenus : ${fpct} % des revenus restent`);
  $('ringv').textContent=pct+' %';$('ringw').setAttribute('aria-label',`${pct} % du budget de dépenses utilisé`);
  $('ring').style.background=`conic-gradient(${pct>100?'#ff8a7d':'#ffa057'} 0 ${deg}%,rgba(255,255,255,.18) ${deg}% 100%)`;
  const gsum=GNAMES.map(g=>[g,C.filter(c=>c.t==='d'&&groupOf(c)===g).reduce((s,c)=>s+(actB[c.k]||0),0)]).filter(x=>x[1]>0),gT=gsum.reduce((s,x)=>s+x[1],0)||1;
  $('mix').innerHTML=gsum.map(([g,v])=>`<i style="width:${v/gT*100}%;background:${GCOL[g]||GCOL.Autres}" title="${esc(g)} : ${eur.format(v)}"></i>`).join('');
  $('mixl').innerHTML=gsum.map(([g,v])=>`<span><i style="background:${GCOL[g]||GCOL.Autres}"></i>${esc(g)} <b>${Math.round(v/gT*100)} %</b></span>`).join('');
  const F=T.filter(t=>t.fixed),fT=F.reduce((s,t)=>s+(+t.amount||0),0),fP=F.filter(t=>t.date<=today).reduce((s,t)=>s+(+t.amount||0),0);
  $('figs').innerHTML=`<div><span>Revenus reçus</span><strong>${eur.format(rR)}</strong><br><em>sur ${eur.format(rP)} prévus</em></div><div><span>Dépenses</span><strong>${eur.format(dR)}</strong><br><em>sur ${eur.format(dP)} prévues</em>${fT?`<br><em>dont ${eur.format(fP)} fixes prélevées</em>`:''}</div>`;
  $('dep').innerHTML=bars(C.filter(c=>c.t==='d'),actB,true);
  $('rev').innerHTML=bars(C.filter(c=>c.t==='r'),act);
  const name=k=>(C.find(c=>c.k===k)||{name:'(supprimée)'}).name;
  const V=T.filter(t=>!t.fixed);
  const L=T;
  const run={};let cum=0;for(const t of [...L].reverse())if(t.t==='d'){cum+=+t.amount||0;run[t.k]=cum}
  $('list').innerHTML=L.length?L.map(t=>t.fixed
    ?`<tr class="pre${t.date>today?' fut':' eff'}"><td class="n" style="text-align:left">${esc(t.date.slice(8))}/${esc(t.date.slice(5,7))}</td><td>${esc(name(t.cat))} <span class="r">· prélèvement${t.date>today?' à venir':''}</span></td><td class="r hide"></td><td class="n">−${eur.format(+t.amount||0)}</td><td class="n sol">−${eur.format(run[t.k])}</td><td></td></tr>`
    :`<tr data-k="${esc(t.k)}" class="${editing===t.k?'ed':''}${t.date>today?' fut':t.t==='d'?' eff':''}" style="cursor:pointer"><td class="n" style="text-align:left">${esc(t.date.slice(8))}/${esc(t.date.slice(5,7))}</td><td>${esc(name(t.cat))}${t.nat?` <span class="r">· ${esc(t.nat)}</span>`:''}</td><td class="r hide">${esc(t.label)}</td><td class="n ${t.t==='r'?'in':''}">${t.t==='r'?'+':'−'}${eur.format(+t.amount||0)}</td><td class="n sol">${t.t==='d'?'−'+eur.format(run[t.k]):''}</td><td class="n"><button class="lnk" data-del="${esc(t.k)}" aria-label="Supprimer">✕</button></td></tr>`).join(''):'<tr><td colspan="6" class="empty">Aucune opération ce mois-ci.</td></tr>';
  const trow=(l,v,cls='')=>`<tr class="${cls}"><td colspan="2">${l}</td><td class="hide"></td><td class="n"></td><td class="n">${v}</td><td></td></tr>`;
  const sm=a=>a.reduce((s,t)=>s+(+t.amount||0),0),au=ymStr()===today.slice(0,7)?' au '+today.slice(8)+'/'+today.slice(5,7):'';
  const doneV=V.filter(t=>t.t==='d'&&t.date<=today),todo=V.filter(t=>t.t==='d'&&t.date>today).length;
  const doneF=F.filter(t=>t.date<=today),todoF=F.length-doneF.length;
  $('tot').innerHTML=!T.some(t=>t.t==='d')?'':
    trow(`Dépenses saisies effectuées · ${doneV.length}${todo?` <span class="r" style="font-weight:500">(${todo} à venir non comptée${todo>1?'s':''})</span>`:''}`,'−'+eur.format(sm(doneV)))+
    trow(`Charges fixes déjà prélevées · ${doneF.length}${todoF?` <span class="r" style="font-weight:500">(${todoF} à venir : ${eur.format(fT-sm(doneF))})</span>`:''}`,'−'+eur.format(sm(doneF)))+
    trow(`TOTAL dépenses effectuées${au}`,'−'+eur.format(sm(doneV)+sm(doneF)),'tt');
  $('fx').hidden=!F.length;
  $('fxs').textContent=`${doneF.length} prélevée${doneF.length>1?'s':''} sur ${F.length} · ${eur.format(sm(doneF))} sur ${eur.format(fT)}`;
  $('fxbar').style.width=(fT?sm(doneF)/fT*100:0)+'%';
  $('fxg').innerHTML=[...F].sort((a,b)=>a.date.localeCompare(b.date)||a.k.localeCompare(b.k)).map(t=>{
    const c=C.find(x=>x.k===t.cat)||{name:'?'},ok=t.date<=today,d=t.date.slice(8)+'/'+t.date.slice(5,7);
    return `<div class="fxi${ok?' ok':''}" style="--gc:${GCOL[groupOf(c)]||GCOL.Autres}"><span class="fxd">${ok?'✓ prélevée le '+d:'le '+d}</span><b>${esc(c.name)}</b><span class="fxm">${eur.format(+t.amount||0)}</span></div>`}).join('');
  const used=new Set([...items.values()].filter(o=>o.kind==='tx'&&!o.auto).map(o=>o.cat));
  const pgroups=[...GNAMES.map(g=>[g,C.filter(c=>c.t==='d'&&groupOf(c)===g)]),['Revenus',C.filter(c=>c.t==='r')]].filter(x=>x[1].length);
  $('plist').innerHTML=pgroups.map(([g,cs])=>`<label style="margin-top:10px">${esc(g)}</label>`+cs.map(c=>`<div class="pr"><span>${esc(c.name)}</span><input type="number" min="0" step="1" inputmode="decimal" value="${+c.planned||0}" data-pl="${esc(c.k)}" aria-label="Prévu pour ${esc(c.name)}"><button class="lnk" data-dc="${esc(c.k)}" aria-label="Supprimer ${esc(c.name)}" ${used.has(c.k)?'disabled title="Catégorie utilisée"':''}>✕</button></div>`).join('')).join('');
  fillCats();
  $('quick').innerHTML=QUICK.map(k=>C.find(c=>c.k===k)).filter(Boolean).map(c=>{const r=(+c.planned||0)-(act[c.k]||0);
    return `<button type="button" data-q="${esc(c.k)}" aria-pressed="${type==='d'&&$('fCat').value===c.k}">${esc(c.name)}<small class="${r<0?'o':''}">${r<0?'dépassé de '+eur0.format(-r):'reste '+eur0.format(r)}</small></button>`}).join('');
  $('quick').hidden=!$('quick').innerHTML;
  natUI();
  prevision(C,T,rR,rP,dP);
  $('where').textContent='Tes données sont enregistrées dans ce navigateur seulement : elles ne sont envoyées nulle part. Pense à les exporter de temps en temps.';
}
/* Prévisionnel du mois : simulation de Monte-Carlo (10 000 fins de mois possibles).
   Chaque jour restant rejoue au hasard une journée déjà vécue, mélangée à 7 « journées au budget prévu »
   (dépenses variables prévues ÷ jours du mois). Certains : charges fixes, dépenses déjà saisies.
   Revenus : reçus, ou prévus s'ils sont plus élevés (supposition). */
const PV_N=10000,PV_D0=7;
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
let PVC=null;
function pvChart(curve,dT,lastD,R){
  const W=600,H=230,L=54,Rm=14,Tp=14,B=26,pw=W-L-Rm,ph=H-Tp-B;
  const vals=curve.flatMap(c=>c.real!=null?[c.real]:[c.lo,c.hi]).concat(0,R);
  const raw=Math.max(...vals)-Math.min(...vals)||1,st=[50,100,250,500,1000,2000].find(s=>raw/s<=5)||5000;
  const y0=Math.floor(Math.min(...vals)/st)*st,y1=Math.ceil(Math.max(...vals)/st)*st;
  const X=d=>L+(d-1)/(lastD-1)*pw,Y=v=>Tp+(y1-v)/(y1-y0||1)*ph,f=n=>n.toFixed(1);
  const fmt=v=>(v<0?'−':'')+eur0.format(Math.abs(v));
  let g='';for(let v=y0;v<=y1;v+=st)g+=`<line x1="${L}" x2="${W-Rm}" y1="${f(Y(v))}" y2="${f(Y(v))}" class="${v===0?'z':'gl'}"/><text x="${L-6}" y="${f(Y(v)+4)}" text-anchor="end">${fmt(v)}</text>`;
  const xt=[1,8,15,22,lastD].map(d=>`<text x="${f(X(d))}" y="${H-8}" text-anchor="middle">${d}/${p2(ym.m)}</text>`).join('');
  const re=curve.filter(c=>c.real!=null),pr=curve.filter(c=>c.real==null),last=re[re.length-1];
  const line=a=>a.map((p,i)=>`${i?'L':'M'}${f(X(p[0]))} ${f(Y(p[1]))}`).join('');
  const real=re.length?`<path class="re" d="${line(re.map(c=>[c.d,c.real]))}"/>`:'';
  let proj='';
  if(pr.length&&last){const top=[[last.d,last.real],...pr.map(c=>[c.d,c.hi])],bot=[...pr.map(c=>[c.d,c.lo])].reverse();
    proj=`<path class="bd" d="${line(top)}${bot.map(p=>`L${f(X(p[0]))} ${f(Y(p[1]))}`).join('')}Z"/><path class="md" d="${line([[last.d,last.real],...pr.map(c=>[c.d,c.mid])])}"/>`}
  const tdx=f(X(dT));
  PVC={curve,X,Y,L,W,Rm,lastD};
  return `<div class="pvc"><div class="pvlg"><span><i class="lr"></i>Réel</span><span><i class="lm"></i>Le plus probable (simulé)</span><span><i class="lb"></i>8 fins de mois simulées sur 10</span></div>
  <div class="pvbox"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Argent restant chaque soir du mois : réel jusqu'à aujourd'hui, puis projection simulée jusqu'au ${lastD}/${p2(ym.m)}">${g}${xt}
  <line x1="${tdx}" x2="${tdx}" y1="${Tp}" y2="${Tp+ph}" class="td"/><text x="${tdx}" y="${Tp+9}" text-anchor="${dT>lastD*.8?'end':'start'}" dx="${dT>lastD*.8?-4:4}" class="tdl">aujourd'hui</text>
  ${proj}${real}<line class="hx" y1="${Tp}" y2="${Tp+ph}" x1="0" x2="0" visibility="hidden"/><circle class="hd" r="4.5" cx="0" cy="0" visibility="hidden"/><rect class="hit" x="${L}" y="${Tp}" width="${pw}" height="${ph}"/></svg><div class="pvtip" hidden></div></div>
  <p class="pvcap">Argent qu'il te reste chaque soir (revenus − dépenses). Touche ou survole la courbe pour le détail d'un jour.</p></div>`;
}
function pvHover(e){
  const box=e.target.closest('.pvbox');if(!box||!PVC)return;
  const svg=box.querySelector('svg'),tip=box.querySelector('.pvtip'),hx=svg.querySelector('.hx'),hd=svg.querySelector('.hd');
  if(e.type==='pointerleave'){tip.hidden=true;hx.setAttribute('visibility','hidden');hd.setAttribute('visibility','hidden');return}
  const r=svg.getBoundingClientRect(),vx=(e.clientX-r.left)/r.width*PVC.W;
  const d=Math.max(1,Math.min(PVC.lastD,Math.round((vx-PVC.L)/(PVC.W-PVC.L-PVC.Rm)*(PVC.lastD-1)+1))),c=PVC.curve[d-1];if(!c)return;
  const v=c.real??c.mid,x=PVC.X(d),y=PVC.Y(v),fmt=v=>(v<0?'−':'')+eur0.format(Math.abs(v));
  hx.setAttribute('visibility','visible');hd.setAttribute('visibility','visible');hx.setAttribute('x1',x);hx.setAttribute('x2',x);hd.setAttribute('cx',x);hd.setAttribute('cy',y);
  tip.innerHTML=c.real!=null?`<b>${d}/${p2(ym.m)}</b> · il te restait <b>${fmt(c.real)}</b> (réel)`:`<b>${d}/${p2(ym.m)}</b> · probablement <b>${fmt(c.mid)}</b><br>8 fois sur 10 entre ${fmt(c.lo)} et ${fmt(c.hi)}`;
  tip.hidden=false;const px=x/PVC.W*r.width;tip.style.left=Math.max(4,Math.min(r.width-tip.offsetWidth-4,px-tip.offsetWidth/2))+'px';tip.style.top=Math.max(0,y/230*r.height-tip.offsetHeight-12)+'px';
}
function prevision(C,T,rR,rP,dP){
  const box=$('fcst'),mNow=today.slice(0,7),cur=ymStr(),lastD=new Date(ym.y,ym.m,0).getDate();
  const sm=a=>a.reduce((s,t)=>s+(+t.amount||0),0);
  const fixK=new Set(PREL.map(x=>x[0]));
  const varPlan=C.filter(c=>c.t==='d'&&!fixK.has(c.k)).reduce((s,c)=>s+(+c.planned||0),0);
  const D=T.filter(t=>t.t==='d'),fixT=sm(D.filter(t=>t.fixed)),V=D.filter(t=>!t.fixed);
  const head='<h2>📈 Prévisionnel du mois</h2>';
  if(cur<mNow){
    const got=sm(D),sav=rR-got;
    box.innerHTML=head+(rR?`<p class="pvt">Mois terminé : ${sav>=0?`tu as mis de côté <b style="color:var(--ok)">${eur.format(sav)}</b>`:`tu as dépensé <b style="color:var(--bad)">${eur.format(-sav)}</b> de plus que tes revenus`} (revenus reçus ${eur.format(rR)} − dépenses ${eur.format(got)}).</p>`
      :`<p class="pvt">Mois terminé, mais aucun revenu n'a été saisi ce mois-là : impossible de calculer l'économie réalisée.</p>`);
    return;
  }
  const R=Math.max(rR,rP);
  if(cur>mNow){
    box.innerHTML=head+`<p class="pvt">Ce mois n'a pas commencé. D'après ton budget prévu, tu mettrais de côté <b>${eur.format(rP-dP)}</b>. La chance de réussir sera calculée à partir de tes vraies dépenses, dès le début du mois.</p>`;
    return;
  }
  const dT=+today.slice(8),all=(isDemo()?demoTx():[...items.values()].filter(o=>o.kind==='tx'&&!o.auto)).filter(o=>o.t==='d'&&o.date);
  const first=all.map(o=>o.date).sort()[0]||null;
  const start=!first||first>today?null:first<cur+'-01'?1:+first.slice(8);
  if(!start){box.innerHTML=head+`<p class="pvt">Saisis tes premières dépenses (courses, essence, loisirs) : la chance de mettre de l'argent de côté sera calculée à partir d'elles. D'après ton budget prévu, tu mettrais de côté <b>${eur.format(rP-dP)}</b> ce mois-ci.</p>`;return}
  const days=[];for(let d=start;d<=dT;d++){const ds=`${cur}-${p2(d)}`;days.push(sm(V.filter(t=>t.date===ds)))}
  const done=sm(V.filter(t=>t.date<=today)),sched=sm(V.filter(t=>t.date>today)),nOps=V.filter(t=>t.date<=today).length;
  const pool=[...days,...Array(PV_D0).fill(varPlan/lastD)],left=lastD-dT,base=R-fixT-done-sched;
  const r=rng(20261211),sims=new Float64Array(PV_N),path=new Float64Array(PV_N*Math.max(left,1));
  for(let i=0;i<PV_N;i++){let f=0;for(let d=0;d<left;d++){f+=pool[Math.floor(r()*pool.length)];path[i*left+d]=f}sims[i]=base-f}
  const known=Array(lastD+1).fill(0);for(const t of D)known[+t.date.slice(8)]+=+t.amount||0;
  const curve=[];let cum=0;
  for(let d=1;d<=lastD;d++){cum+=known[d];
    if(d<=dT)curve.push({d,real:R-cum});
    else{const col=new Float64Array(PV_N),j=d-dT-1;for(let i=0;i<PV_N;i++)col[i]=path[i*left+j];col.sort();
      const k=x=>col[Math.min(PV_N-1,Math.floor(x*PV_N))];curve.push({d,lo:R-cum-k(.9),mid:R-cum-k(.5),hi:R-cum-k(.1)})}}
  const ok=sims.reduce((n,s)=>n+(s>0),0),P=Math.round(ok/PV_N*100);
  const so=[...sims].sort((a,b)=>a-b),q=x=>so[Math.min(PV_N-1,Math.floor(x*PV_N))];
  const lo=q(.1),mid=q(.5),hi=q(.9);
  const pc=P>=70?'var(--ok)':P>=40?'#e08a00':'var(--bad)';
  const mood=P>=90?'Très bien parti : continue comme ça !':P>=70?'Bien parti, garde le rythme.':P>=40?'Ça se joue : surveille les courses et les loisirs.':P>=10?'Mal parti : il faudra freiner les dépenses variables.':'Presque impossible ce mois-ci sans changer quelque chose.';
  const fr=v=>`<strong class="${v<0?'neg':''}">${v<0?'−':''}${eur0.format(Math.abs(v))}</strong>`;
  const weak=!start||days.length<7||nOps<5;
  const Ptxt=ok/PV_N>.99?'> 99':ok/PV_N<.01?'< 1':P;
  box.innerHTML=head+`<div class="pv" style="--pc:${pc}"><div class="pvp">${Ptxt} %</div><div class="pvt">de chance de finir le mois <b>avec de l'argent de côté</b>.<br>${mood}</div></div>
  <div class="pvg" style="--pc:${pc};--w:${P}%" role="img" aria-label="${Ptxt} % de chance d'économiser"><i></i></div>
  <div class="pvr"><div><span>Au pire (1 fois sur 10)</span>${fr(lo)}</div><div><span>Le plus probable</span>${fr(mid)}</div><div><span>Au mieux (1 fois sur 10)</span>${fr(hi)}</div></div>
  ${pvChart(curve,dT,lastD,R)}
  ${weak?`<p class="warn">Estimation fragile : ${start?`${days.length} jour${days.length>1?'s':''} suivi${days.length>1?'s':''} et ${nOps} dépense${nOps>1?'s':''} saisie${nOps>1?'s':''}`:'aucune dépense saisie pour l’instant'}. Le calcul s'appuie surtout sur ton budget prévu ; il deviendra plus fiable à chaque dépense saisie.</p>`:''}
  <details><summary>Comment c'est calculé ?</summary>
  <p>On imagine ${PV_N.toLocaleString('fr-FR')} fins de mois possibles. Pour chacun des ${left} jour${left>1?'s':''} restant${left>1?'s':''}, on rejoue au hasard une de tes journées déjà vécues ce mois-ci (avec ses dépenses de courses, d'essence et de loisirs, ou aucune), mélangée à ${PV_D0} journées « au budget prévu » (${eur.format(varPlan/lastD)} par jour). Le pourcentage, c'est la part de ces fins de mois où il te reste de l'argent.</p>
  <p>Sûr : charges fixes ${eur.format(fixT)}, dépenses déjà saisies ${eur.format(done+sched)}. Revenus : ${rR>=rP?`${eur.format(rR)} reçus`:`${eur.format(R)} prévus <em>(pas encore reçus : supposé)</em>`}. Ce que le calcul ne voit pas : une grosse dépense imprévue qui n'a jamais eu lieu jusqu'ici.</p></details>`;
  const pb=box.querySelector('.pvbox');if(pb){pb.addEventListener('pointermove',pvHover);pb.addEventListener('pointerdown',pvHover);pb.addEventListener('pointerleave',pvHover)}
}
function fillCats(){
  const sel=$('fCat'),cur=sel.value,list=cats().filter(c=>c.t===type);
  const opt=c=>`<option value="${esc(c.k)}">${esc(c.name)}</option>`;
  sel.innerHTML=type==='r'?list.map(opt).join(''):GNAMES.map(g=>{const cs=list.filter(c=>groupOf(c)===g);return cs.length?`<optgroup label="${esc(g)}">${cs.map(opt).join('')}</optgroup>`:''}).join('');
  if(list.some(c=>c.k===cur))sel.value=cur;else if(list.some(c=>c.k===QUICK[0]))sel.value=QUICK[0];
}
function grpOfKey(k){const c=cats().find(x=>x.k===k);return c&&c.t==='d'?groupOf(c):''}
function detailOf(k){return DETAIL[grpOfKey(k)]||null}
function natUI(){
  const cfg=type==='d'?detailOf($('fCat').value):null,on=!!cfg;$('natBox').hidden=!on;$('fNat').required=on;if(!on)return;
  if($('natLab').textContent!==cfg.label){$('natLab').textContent=cfg.label;if(!editing)$('fNat').value=''}
  const g=grpOfKey($('fCat').value),cnt={};for(const o of items.values())if(o.kind==='tx'&&o.nat&&grpOfKey(o.cat)===g)cnt[o.nat]=(cnt[o.nat]||0)+1;
  const list=[...Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]),...cfg.def.filter(n=>!cnt[n])].slice(0,12),cur=$('fNat').value.trim().toLowerCase();
  const shop=cfg===DETAIL.Alimentation;
  $('chips').innerHTML=list.map(n=>`<button type="button" data-n="${esc(n)}" aria-pressed="${n.toLowerCase()===cur}"${shop?' class="shop"':''}>${shop?badge(n):''}${esc(n)}</button>`).join('');
  $('natList').innerHTML=list.map(n=>`<option value="${esc(n)}">`).join('');
}
function setType(t){type=t;$('tDep').setAttribute('aria-pressed',t==='d');$('tRev').setAttribute('aria-pressed',t==='r');fillCats();natUI()}
function resetForm(){editing=null;$('fAmt').value='';$('fLab').value='';$('fNat').value='';$('fDate').value=ymStr()===today.slice(0,7)?today:ymStr()+'-01';$('fOk').textContent='Ajouter';$('ftitle').textContent='Ajouter une opération';$('fCancel').hidden=true}
function toast(msg,undo){$('tmsg').textContent=msg;$('tundo').hidden=!undo;$('toast').style.display='flex';clearTimeout(toastT);toastT=setTimeout(()=>{$('toast').style.display='none';lastDel=null},6000)}

$('quick').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;setType('d');$('fCat').value=b.dataset.q;render();$('fAmt').focus()};
$('fCat').onchange=()=>render();
$('chips').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;$('fNat').value=b.dataset.n;natUI()};
$('fNat').oninput=()=>natUI();
$('nGrp').innerHTML=GNAMES.map(g=>`<option>${esc(g)}</option>`).join('');$('nGrp').value='Autres';
$('nType').onchange=()=>{$('nGrp').disabled=$('nType').value==='r'};
$('dep').addEventListener('toggle',e=>{const d=e.target;if(!(d.dataset&&d.dataset.g))return;const g=d.dataset.g;
  if(!d.open){openG.delete(g);return}
  if(openG.has(g))return;
  openG.add(g);const now=Date.now();
  d.querySelectorAll('.scn[data-k]').forEach(sc=>{const s=seen[ymStr()+'|'+sc.dataset.k];if(s){s.t=now+150;s.m0=13;s.g0=13}});
  render();},true);
$('tDep').onclick=()=>setType('d');$('tRev').onclick=()=>setType('r');
$('prev').onclick=()=>{ym.m--;if(ym.m<1){ym.m=12;ym.y--}resetForm();render()};
$('next').onclick=()=>{ym.m++;if(ym.m>12){ym.m=1;ym.y++}resetForm();render()};
$('form').onsubmit=async e=>{
  e.preventDefault();
  if(!$('fCat').value){toast('Crée d’abord une catégorie de ce type en bas de page.');return}
  const amount=Math.round(parseFloat($('fAmt').value)*100)/100;
  if(!(amount>0)){$('fAmt').focus();return}
  const wasDemo=isDemo();
  const o={k:editing&&!wasDemo?editing:'t_'+uid(),kind:'tx',t:type,cat:$('fCat').value,nat:type==='d'&&detailOf($('fCat').value)?$('fNat').value.trim():'',label:$('fLab').value.trim(),amount,date:$('fDate').value||today,at:Date.now()};
  const anim=o.t==='d';
  if(anim){openG.add(grpOfKey(o.cat));replay=o.cat}
  if(await save(o)){const d=o.date.split('-');ym={y:+d[0],m:+d[1]};resetForm();render();replay=null;
    if(anim){const sc=document.querySelector(`.scn[data-k="${o.cat}"]`);if(sc)sc.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})}toast(wasDemo?'Première opération enregistrée : à toi de jouer.':'Enregistré.')}
  replay=null;
};
$('fCancel').onclick=()=>{resetForm();render()};
$('list').onclick=async e=>{
  const del=e.target.closest('[data-del]');
  if(del){e.stopPropagation();if(isDemo()){toast('Rien à supprimer pour l’instant.');return}
    const o=items.get(del.dataset.del);if(!o)return;try{await store.del(o.k);lastDel=o;if(editing===o.k)resetForm();render();toast('Opération supprimée.',true)}catch(x){toast('Échec de la suppression.')}return}
  const tr=e.target.closest('tr[data-k]');if(!tr||isDemo())return;
  const o=items.get(tr.dataset.k);if(!o)return;
  editing=o.k;setType(o.t);$('fCat').value=o.cat;$('fAmt').value=o.amount;$('fDate').value=o.date;$('fLab').value=o.label||'';$('fNat').value=o.nat||'';
  $('fOk').textContent='Enregistrer';$('ftitle').textContent='Modifier l’opération';$('fCancel').hidden=false;render();$('fAmt').focus();
};
$('tundo').onclick=async()=>{if(lastDel){await save(lastDel);lastDel=null;render()}$('toast').style.display='none'};
$('plist').onchange=async e=>{
  const k=e.target.dataset.pl;if(!k)return;
  const c=cats().find(x=>x.k===k);if(!c)return;
  const v=Math.max(0,parseFloat(e.target.value)||0);
  if(await save({...c,planned:v}))render();
};
$('plist').onclick=async e=>{
  const b=e.target.closest('[data-dc]');if(!b||b.disabled)return;
  if(isDemo()){toast('Règle d’abord un montant ou ajoute une opération pour personnaliser tes catégories.');return}
  const c=items.get(b.dataset.dc);if(!c)return;
  try{await store.del(c.k);render();toast(`Catégorie « ${c.name} » supprimée.`)}catch(x){toast('Échec de la suppression.')}
};
$('ncat').onsubmit=async e=>{
  e.preventDefault();
  const name=$('nName').value.trim();if(!name)return;
  const t=$('nType').value,o={k:'c_'+uid(),kind:'cat',t,g:t==='d'?$('nGrp').value:'',name,planned:Math.max(0,parseFloat($('nPl').value)||0),order:99};
  if(await save(o)){$('nName').value='';$('nPl').value='0';render();toast('Catégorie ajoutée.')}
};
$('csv').onclick=async()=>{
  const C=cats(),n=k=>(C.find(c=>c.k===k)||{name:''}).name;
  const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
  const g=k=>{const c=C.find(x=>x.k===k);return !c?'':c.t==='r'?'Revenus':groupOf(c)};
  const rows=[['Date','Type','Groupe','Catégorie','Nature ou enseigne','Libellé','Montant'],...txs().map(t=>[t.date,t.t==='r'?'Revenu':'Dépense',g(t.cat),n(t.cat),t.nat||'',t.label||'',String(t.amount).replace('.',',')])];
  try{await navigator.clipboard.writeText(rows.map(r=>r.map(q).join(';')).join('\n'));toast('Opérations copiées : colle-les dans Excel.')}catch(x){toast('Copie refusée par le navigateur.')}
};
/* sauvegarde : export / import de toutes les données en un fichier JSON */
$('exp').onclick=()=>{
  if(isDemo()){toast('Rien à exporter pour l’instant.');return}
  const blob=new Blob([JSON.stringify({app:'budget',v:1,items:Object.fromEntries(items)},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`budget-${today}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  toast('Fichier exporté.');
};
$('imp').onclick=()=>$('impf').click();
function importText(txt){
  try{
    const d=JSON.parse(txt),src=d&&d.app==='budget'&&d.items&&typeof d.items==='object'?d.items:null;
    if(!src)throw new Error('format');
    const ok=Object.values(src).every(o=>o&&typeof o.k==='string'&&(o.kind==='cat'||o.kind==='tx'));
    if(!ok)throw new Error('format');
    if(!isDemo()&&!confirm('Remplacer toutes les données de ce navigateur par celles-ci ?'))return false;
    items=new Map(Object.entries(src));persist();render();toast('Données importées.');return true;
  }catch(x){toast('Données non reconnues.');return false}
}
$('impf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)importText(await f.text())};
$('pst').onclick=()=>{$('pbox').hidden=!$('pbox').hidden;if(!$('pbox').hidden)$('ptxt').focus()};
$('pok').onclick=()=>{if(importText($('ptxt').value.trim())){$('ptxt').value='';$('pbox').hidden=true}};

resetForm();initStore();
}

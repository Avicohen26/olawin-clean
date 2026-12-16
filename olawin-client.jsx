// olawin-client.jsx
import { useState, useEffect, useRef } from "react";
import { db } from "./firebase";
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, doc, updateDoc, increment, where, getDocs, getDoc } from "firebase/firestore";
import { sendTicketConfirmation, sendAdminNotification } from "./emails";

const T = {
  en: {
    nav: { draws:"Draws", faq:"FAQ", legal:"Legal", buy:"BUY", myTickets:"MY TICKETS" },
    hero: { live:"DRAWING ON", buyTicket:"BUY A TICKET", remaining:"tickets remaining out of", ticketsWord:"tickets" },
    section: { thisWeek:"THIS WEEK", allDraws:"ALL DRAWS", activeDraws:"active draws", howItWorks:"HOW IT WORKS", process:"PROCESS", upcoming:"UPCOMING", past:"PAST DRAWS" },
    countdown: { d:"d", h:"h", m:"m", s:"s", closed:"SALES CLOSED", drawing:"DRAW SOON" },
    stats: { active:"ACTIVE DRAWS", value:"TOTAL VALUE", remaining:"TICKETS LEFT", countries:"ELIGIBLE COUNTRIES" },
    cta: { tryLuck:"TRY YOUR LUCK", viewDraws:"VIEW DRAWS", active:"active draw", buyHint:"Click to buy your tickets" },
    empty: { title:"NO DRAW IN PROGRESS", sub:"Come back soon, new draws every week!" },
    loading: "LOADING...",
    partner: "WITH OUR PARTNER",
    partnerMobile: "OUR PARTNER",
    finished: "FINISHED",
    winnerLabel: "WINNER",
    verifyCert: "Verify the certificate",
    steps: [
      { title:"Choose", desc:"Select the draw and your tickets." },
      { title:"Pay", desc:"100% secure payment via Stripe." },
      { title:"Track", desc:"Receive your ticket number by email." },
      { title:"Win", desc:"Live draw streamed on our channels." }
    ],
    shop: { back:"Back", notFound:"Draw not found.", returnHome:"Return", reserve:"RESERVE YOUR TICKETS", perTicket:"/ TICKET", individual:"INDIVIDUAL TICKETS", total:"TOTAL", continueBtn:"CONTINUE", tickets:"tickets", drawDate:"Draw date", salesClose:"Sales close" },
    confirm: { back:"BACK", title:"YOUR INFORMATION", firstName:"FIRST NAME *", lastName:"LAST NAME *", email:"EMAIL *", phone:"PHONE *", street:"STREET *", zip:"ZIP *", city:"CITY *", country:"COUNTRY *", countryPlaceholder:"Select...", pay:"PAY", payVia:"VIA STRIPE", processing:"PROCESSING...", bookingError:"An error occurred during booking." },
    success: { title:"GOOD LUCK!", msg:"Your tickets are registered.", home:"HOME", orderNum:"YOUR ORDER NUMBER", saveIt:"Save this number to retrieve your tickets later." },
    myTickets: { title:"MY TICKETS", subtitle:"Enter your email and order number to view your tickets.", emailLabel:"EMAIL *", orderLabel:"ORDER NUMBER *", orderHint:"6 characters - found in your confirmation email.", search:"SEARCH", searching:"SEARCHING...", notFound:"No order found. Please check your email and order number.", found:"YOUR TICKETS", logout:"NEW SEARCH", ticketsLabel:"Ticket numbers:", orderDate:"Ordered on", totalPaid:"Total paid" },
    faq: {
      title:"FAQ",
      items: [
        { q:"How does the draw work?", a:"On the closing date, the draw takes place live on our social media using randomdraws.com. Randomdraws.com is an independent tool dedicated to random draws, ensuring an impartial and transparent result. Every draw is therefore 100% random and verifiable by anyone." },
        { q:"When do I receive my ticket?", a:"Immediately after Stripe payment, a confirmation email is sent automatically." },
        { q:"What happens if not all tickets are sold?", a:"The draw date can be postponed: the draw takes place as soon as all tickets are sold. If the required number of tickets is not reached, you are automatically refunded." },
        { q:"How do I use the PrivateHonors voucher?", a:"On the day of the draw, the winner receives a WhatsApp message and our team arranges the trip directly with them." },
        { q:"Is payment secure?", a:"100%. Stripe does not store any banking data." }
      ]
    },
    legal: { title:"LEGAL", body:"Terms and conditions of use. Any person of legal age may participate. The draw is conducted publicly. The winner receives a voucher within 48 hours." },
    footer: { copyright:"2026 Olawin.", contact:"Contact" }
  },
  fr: {
    nav: { draws:"Tirages", faq:"FAQ", legal:"Legal", buy:"ACHETER", myTickets:"MES TICKETS" },
hero: { live:"TIRAGE LE", buyTicket:"ACHETER UN TICKET", remaining:"tickets restants sur", ticketsWord:"tickets" },    section: { thisWeek:"CETTE SEMAINE", allDraws:"TOUS LES TIRAGES", activeDraws:"tirage(s) actif(s)", howItWorks:"COMMENT ÇA MARCHE", process:"PROCESSUS", upcoming:"À VENIR", past:"TIRAGES PASSÉS" },
    countdown: { d:"j", h:"h", m:"m", s:"s", closed:"VENTES FERMEES", drawing:"TIRAGE IMMINENT" },
    stats: { active:"TIRAGES ACTIFS", value:"VALEUR TOTALE", remaining:"TICKETS RESTANTS", countries:"PAYS ÉLIGIBLES" },
    cta: { tryLuck:"TENTEZ VOTRE CHANCE", viewDraws:"VOIR LES TIRAGES", active:"tirage(s) actif(s)", buyHint:"Clique pour acheter tes tickets" },
    empty: { title:"AUCUN TIRAGE EN COURS", sub:"Revenez bientot, de nouveaux tirages chaque semaine!" },
    loading: "CHARGEMENT...",
    partner: "AVEC NOTRE PARTENAIRE",
    partnerMobile: "NOTRE PARTENAIRE",
    finished: "TERMINE",
    winnerLabel: "GAGNANT",
    verifyCert: "Verifier le certificat",
    steps: [
      { title:"Choisissez", desc:"Sélectionnez le tirage et vos tickets." },
      { title:"Payez", desc:"Paiement 100% sécurisé via Stripe." },
      { title:"Suivez", desc:"Recevez votre numéro de ticket par email." },
      { title:"Gagnez", desc:"Le tirage en direct est diffusé sur nos réseaux." }
    ],
    shop: { back:"Retour", notFound:"Tirage introuvable.", returnHome:"Retour", reserve:"RESERVER VOS TICKETS", perTicket:"/ TICKET", individual:"TICKETS INDIVIDUELS", total:"TOTAL", continueBtn:"CONTINUER", tickets:"tickets", drawDate:"Date du tirage", salesClose:"Cloture des ventes" },
    confirm: { back:"RETOUR", title:"VOS INFORMATIONS", firstName:"PRENOM *", lastName:"NOM *", email:"EMAIL *", phone:"TELEPHONE *", street:"RUE *", zip:"CP *", city:"VILLE *", country:"PAYS *", countryPlaceholder:"Selectionner...", pay:"PAYER", payVia:"VIA STRIPE", processing:"EN COURS...", bookingError:"Erreur lors de la reservation." },
    success: { title:"BONNE CHANCE!", msg:"Vos tickets sont enregistres.", home:"ACCUEIL", orderNum:"VOTRE NUMERO DE COMMANDE", saveIt:"Conservez ce numero pour retrouver vos tickets plus tard." },
    myTickets: { title:"MES TICKETS", subtitle:"Entrez votre email et numero de commande pour voir vos tickets.", emailLabel:"EMAIL *", orderLabel:"NUMERO DE COMMANDE *", orderHint:"6 caracteres - trouve dans votre email de confirmation.", search:"RECHERCHER", searching:"RECHERCHE...", notFound:"Aucune commande trouvee. Verifiez votre email et numero de commande.", found:"VOS TICKETS", logout:"NOUVELLE RECHERCHE", ticketsLabel:"Numeros de tickets:", orderDate:"Commande du", totalPaid:"Total paye" },
    faq: {
      title:"FAQ",
      items: [
        { q:"Comment fonctionne le tirage?", a:"A la date de cloture, le tirage est effectue en direct sur nos reseaux avec randomdraws.com. Randomdraws.com est un outil independant dedie aux tirages au sort aleatoires, qui garantit un resultat impartial et transparent. Chaque tirage est ainsi 100% aleatoire et verifiable par tous." },
        { q:"Quand je recois mon ticket?", a:"Immediatement apres paiement Stripe, un email de confirmation vous est envoye automatiquement." },
        { q:"Que se passe-t-il si les tickets ne sont pas tous vendus?", a:"La date du tirage peut etre repoussee : le tirage a lieu des que tous les tickets sont vendus. Si le nombre de tickets requis n'est pas atteint, vous etes automatiquement rembourse." },
        { q:"Comment utiliser le bon PrivateHonors?", a:"Le jour du tirage, le gagnant recoit un message sur WhatsApp et notre equipe organise directement le voyage avec lui." },
        { q:"Le paiement est-il securise?", a:"100%. Stripe ne stocke aucune donnee bancaire." }
      ]
    },
    legal: { title:"LEGAL", body:"Conditions generales d utilisation. Toute personne majeure peut participer. Le tirage est effectue publiquement. Le gagnant recoit un bon dans les 48h." },
    footer: { copyright:"2026 Olawin.", contact:"Contact" }
  },
  es: {
    nav: { draws:"Sorteos", faq:"FAQ", legal:"Legal", buy:"COMPRAR", myTickets:"MIS BOLETOS" },
    hero: { live:"SORTEO EL", buyTicket:"COMPRAR UN BOLETO", remaining:"boletos restantes de", ticketsWord:"boletos" },
    section: { thisWeek:"ESTA SEMANA", allDraws:"TODOS LOS SORTEOS", activeDraws:"sorteo(s) activo(s)", howItWorks:"CÓMO FUNCIONA", process:"PROCESO", upcoming:"PRÓXIMOS", past:"SORTEOS PASADOS" },
    countdown: { d:"d", h:"h", m:"m", s:"s", closed:"VENTAS CERRADAS", drawing:"SORTEO INMINENTE" },
    stats: { active:"SORTEOS ACTIVOS", value:"VALOR TOTAL", remaining:"BOLETOS DISPONIBLES", countries:"PAÍSES ELEGIBLES" },
cta: { tryLuck:"PRUEBA TU SUERTE", viewDraws:"VER SORTEOS", active:"sorteo(s) activo(s)", buyHint:"Haz clic para comprar tus boletos" },
    empty: { title:"NINGUN SORTEO EN CURSO", sub:"Vuelve pronto, nuevos sorteos cada semana!" },
    loading: "CARGANDO...",
    partner: "CON NUESTRO SOCIO",
    partnerMobile: "NUESTRO SOCIO",
    finished: "TERMINADO",
    winnerLabel: "GANADOR",
    verifyCert: "Verificar el certificado",
    steps: [
      { title:"Elige", desc:"Selecciona el sorteo y tus boletos." },
      { title:"Paga", desc:"Pago 100% seguro via Stripe." },
      { title:"Sigue", desc:"Recibe tu numero de boleto por email." },
      { title:"Gana", desc:"Sorteo en vivo transmitido en nuestras redes." }
    ],
    shop: { back:"Atras", notFound:"Sorteo no encontrado.", returnHome:"Volver", reserve:"RESERVA TUS BOLETOS", perTicket:"/ BOLETO", individual:"BOLETOS INDIVIDUALES", total:"TOTAL", continueBtn:"CONTINUAR", tickets:"boletos", drawDate:"Fecha del sorteo", salesClose:"Cierre de ventas" },
    confirm: { back:"ATRAS", title:"TUS DATOS", firstName:"NOMBRE *", lastName:"APELLIDO *", email:"EMAIL *", phone:"TELEFONO *", street:"CALLE *", zip:"CP *", city:"CIUDAD *", country:"PAIS *", countryPlaceholder:"Seleccionar...", pay:"PAGAR", payVia:"VIA STRIPE", processing:"PROCESANDO...", bookingError:"Error en la reserva." },
    success: { title:"BUENA SUERTE!", msg:"Tus boletos estan registrados.", home:"INICIO", orderNum:"TU NUMERO DE PEDIDO", saveIt:"Guarda este numero para encontrar tus boletos mas tarde." },
    myTickets: { title:"MIS BOLETOS", subtitle:"Ingresa tu email y numero de pedido para ver tus boletos.", emailLabel:"EMAIL *", orderLabel:"NUMERO DE PEDIDO *", orderHint:"6 caracteres - en tu email de confirmacion.", search:"BUSCAR", searching:"BUSCANDO...", notFound:"No se encontro el pedido. Verifica tu email y numero.", found:"TUS BOLETOS", logout:"NUEVA BUSQUEDA", ticketsLabel:"Numeros de boletos:", orderDate:"Pedido del", totalPaid:"Total pagado" },
    faq: {
      title:"FAQ",
      items: [
        { q:"Como funciona el sorteo?", a:"En la fecha de cierre, el sorteo se realiza en directo en nuestras redes con randomdraws.com. Randomdraws.com es una herramienta independiente dedicada a los sorteos aleatorios, que garantiza un resultado imparcial y transparente. Asi, cada sorteo es 100% aleatorio y verificable por todos." },
        { q:"Cuando recibo mi boleto?", a:"Inmediatamente despues del pago con Stripe, se envia un email de confirmacion automaticamente." },
        { q:"Que pasa si no se venden todos los boletos?", a:"La fecha del sorteo puede aplazarse: el sorteo se realiza en cuanto se venden todos los boletos. Si no se alcanza el numero de boletos necesario, se te reembolsa automaticamente." },
        { q:"Como uso el bono PrivateHonors?", a:"El dia del sorteo, el ganador recibe un mensaje por WhatsApp y nuestro equipo organiza directamente el viaje con el." },
        { q:"Es seguro el pago?", a:"100%. Stripe no almacena ningun dato bancario." }
      ]
    },
    legal: { title:"LEGAL", body:"Terminos y condiciones de uso. Cualquier persona mayor de edad puede participar. El sorteo se realiza publicamente. El ganador recibe un bono en un plazo de 48 horas." },
    footer: { copyright:"2026 Olawin.", contact:"Contacto" }
  }
};
function trd(draw, key){ if(!draw) return ""; var L=""; try{ L=localStorage.getItem("olawin_lang")||""; }catch(e){} var sfx = L==="en" ? "En" : L==="es" ? "Es" : ""; return draw[key+sfx] || draw[key] || ""; }
// Optimisation image : redimensionne + convertit en WebP a la volee (allege le chargement, surtout mobile)
function optimg(url, w){ if(!url) return url; try{ if(url.indexOf("data:")===0) return url; return "https://images.weserv.nl/?url=" + encodeURIComponent(url) + "&w=" + (w||800) + "&q=74&output=webp&we&il"; }catch(e){ return url; } }
// En cas d'echec du service d'optimisation : on retombe sur l'image d'origine, puis on masque si vraiment indisponible
function imgFallback(e, original){ try{ if(!e.target.dataset.fb){ e.target.dataset.fb="1"; e.target.src=original; } else { e.target.style.display="none"; } }catch(_e){ e.target.style.display="none"; } }
const QUIZ = [
  {q:{fr:"Quel pays possède le plus long littoral au monde ?",en:"Which country has the longest coastline in the world?",es:"¿Qué país tiene la costa más larga del mundo?"},opts:[{fr:"Russie",en:"Russia",es:"Rusia"},{fr:"Australie",en:"Australia",es:"Australia"},{fr:"Canada",en:"Canada",es:"Canadá"},{fr:"Indonésie",en:"Indonesia",es:"Indonesia"}],a:2},
  {q:{fr:"Quel pays est entièrement entouré par l'Afrique du Sud ?",en:"Which of these countries is completely surrounded by South Africa?",es:"¿Qué país está completamente rodeado por Sudáfrica?"},opts:[{fr:"Eswatini",en:"Eswatini",es:"Esuatini"},{fr:"Lesotho",en:"Lesotho",es:"Lesoto"},{fr:"Botswana",en:"Botswana",es:"Botsuana"},{fr:"Namibie",en:"Namibia",es:"Namibia"}],a:1},
  {q:{fr:"Quel fleuve traverse Vienne, Bratislava, Budapest et Belgrade ?",en:"Which river flows through Vienna, Bratislava, Budapest and Belgrade?",es:"¿Qué río atraviesa Viena, Bratislava, Budapest y Belgrado?"},opts:[{fr:"Le Rhin",en:"Rhine",es:"Rin"},{fr:"L'Elbe",en:"Elbe",es:"Elba"},{fr:"Le Danube",en:"Danube",es:"Danubio"},{fr:"La Vistule",en:"Vistula",es:"Vístula"}],a:2},
  {q:{fr:"Quel pays compte le plus grand nombre de fuseaux horaires, territoires d'outre-mer inclus ?",en:"Which country has the greatest number of time zones when its overseas territories are included?",es:"¿Qué país tiene el mayor número de husos horarios, incluidos sus territorios de ultramar?"},opts:[{fr:"États-Unis",en:"United States",es:"Estados Unidos"},{fr:"Russie",en:"Russia",es:"Rusia"},{fr:"France",en:"France",es:"Francia"},{fr:"Chine",en:"China",es:"China"}],a:2},
  {q:{fr:"Quel pays africain possède des côtes à la fois sur l'océan Atlantique et sur la Méditerranée ?",en:"Which African country has coastlines on both the Atlantic Ocean and the Mediterranean Sea?",es:"¿Qué país africano tiene costas tanto en el océano Atlántico como en el Mediterráneo?"},opts:[{fr:"Algérie",en:"Algeria",es:"Argelia"},{fr:"Maroc",en:"Morocco",es:"Marruecos"},{fr:"Tunisie",en:"Tunisia",es:"Túnez"},{fr:"Sénégal",en:"Senegal",es:"Senegal"}],a:1},
  {q:{fr:"Laquelle de ces capitales est située à la plus haute altitude ?",en:"Which of these capital cities is located at the highest altitude?",es:"¿Cuál de estas capitales está situada a mayor altitud?"},opts:[{fr:"Quito",en:"Quito",es:"Quito"},{fr:"Bogotá",en:"Bogotá",es:"Bogotá"},{fr:"Katmandou",en:"Kathmandu",es:"Katmandú"},{fr:"Addis-Abeba",en:"Addis Ababa",es:"Adís Abeba"}],a:0},
  {q:{fr:"Lequel de ces pays ne partage PAS de frontière terrestre avec l'Allemagne ?",en:"Which of these countries does NOT share a land border with Germany?",es:"¿Cuál de estos países NO comparte frontera terrestre con Alemania?"},opts:[{fr:"Danemark",en:"Denmark",es:"Dinamarca"},{fr:"Slovénie",en:"Slovenia",es:"Eslovenia"},{fr:"Luxembourg",en:"Luxembourg",es:"Luxemburgo"},{fr:"République tchèque",en:"Czech Republic",es:"República Checa"}],a:1},
  {q:{fr:"Quelle mer sépare la péninsule italienne de la péninsule balkanique ?",en:"Which sea separates the Italian Peninsula from the Balkan Peninsula?",es:"¿Qué mar separa la península itálica de la península balcánica?"},opts:[{fr:"La mer Tyrrhénienne",en:"Tyrrhenian Sea",es:"Mar Tirreno"},{fr:"La mer Adriatique",en:"Adriatic Sea",es:"Mar Adriático"},{fr:"La mer Égée",en:"Aegean Sea",es:"Mar Egeo"},{fr:"La mer Ionienne",en:"Ionian Sea",es:"Mar Jónico"}],a:1},
  {q:{fr:"Dans quel pays se trouve l'ancienne cité de Pétra ?",en:"Which country is home to the ancient city of Petra?",es:"¿En qué país se encuentra la antigua ciudad de Petra?"},opts:[{fr:"Égypte",en:"Egypt",es:"Egipto"},{fr:"Jordanie",en:"Jordan",es:"Jordania"},{fr:"Liban",en:"Lebanon",es:"Líbano"},{fr:"Turquie",en:"Turkey",es:"Turquía"}],a:1},
  {q:{fr:"Lequel de ces pays est traversé par l'équateur ?",en:"Which of these countries is crossed by the Equator?",es:"¿Cuál de estos países está atravesado por el ecuador?"},opts:[{fr:"Pérou",en:"Peru",es:"Perú"},{fr:"Kenya",en:"Kenya",es:"Kenia"},{fr:"Mexique",en:"Mexico",es:"México"},{fr:"Afrique du Sud",en:"South Africa",es:"Sudáfrica"}],a:1},
];
const PACKS = [
{ qty: 15, discount: 10 },
{ qty: 20, discount: 13 },
{ qty: 25, discount: 15 }
];

const TICKET_OPTS = [1,2,3,4,5,6,7,8,9,10];
const C_BG = "#D8D4CE";
const PARTNER_LOGO = "https://raw.githubusercontent.com/Avicohen26/olawin-clean/main/private-honors-logo.png";

const COUNTRY_CODES = [
  { code:"+1", name:"USA / Canada" },{ code:"+33", name:"France" },{ code:"+44", name:"United Kingdom" },{ code:"+34", name:"Espana" },{ code:"+49", name:"Deutschland" },{ code:"+39", name:"Italia" },{ code:"+351", name:"Portugal" },{ code:"+32", name:"Belgique" },{ code:"+41", name:"Suisse" },{ code:"+31", name:"Nederland" },{ code:"+43", name:"Osterreich" },{ code:"+45", name:"Danmark" },{ code:"+46", name:"Sverige" },{ code:"+47", name:"Norge" },{ code:"+358", name:"Suomi" },{ code:"+353", name:"Ireland" },{ code:"+30", name:"Greece" },{ code:"+48", name:"Polska" },{ code:"+420", name:"Czech Republic" },{ code:"+36", name:"Magyarorszag" },{ code:"+40", name:"Romania" },{ code:"+359", name:"Bulgaria" },{ code:"+385", name:"Hrvatska" },{ code:"+386", name:"Slovenija" },{ code:"+421", name:"Slovensko" },{ code:"+371", name:"Latvija" },{ code:"+370", name:"Lietuva" },{ code:"+372", name:"Eesti" },{ code:"+352", name:"Luxembourg" },{ code:"+377", name:"Monaco" },{ code:"+90", name:"Turkiye" },{ code:"+7", name:"Russia" },{ code:"+380", name:"Ukraine" },{ code:"+212", name:"Maroc" },{ code:"+213", name:"Algerie" },{ code:"+216", name:"Tunisie" },{ code:"+20", name:"Egypt" },{ code:"+218", name:"Libya" },{ code:"+221", name:"Senegal" },{ code:"+225", name:"Cote d Ivoire" },{ code:"+229", name:"Benin" },{ code:"+237", name:"Cameroun" },{ code:"+241", name:"Gabon" },{ code:"+242", name:"Congo" },{ code:"+243", name:"DR Congo" },{ code:"+244", name:"Angola" },{ code:"+27", name:"South Africa" },{ code:"+234", name:"Nigeria" },{ code:"+233", name:"Ghana" },{ code:"+254", name:"Kenya" },{ code:"+972", name:"Israel" },{ code:"+961", name:"Liban" },{ code:"+962", name:"Jordan" },{ code:"+966", name:"Saudi Arabia" },{ code:"+971", name:"UAE" },{ code:"+974", name:"Qatar" },{ code:"+965", name:"Kuwait" },{ code:"+973", name:"Bahrain" },{ code:"+968", name:"Oman" },{ code:"+98", name:"Iran" },{ code:"+92", name:"Pakistan" },{ code:"+91", name:"India" },{ code:"+880", name:"Bangladesh" },{ code:"+94", name:"Sri Lanka" },{ code:"+977", name:"Nepal" },{ code:"+66", name:"Thailand" },{ code:"+84", name:"Vietnam" },{ code:"+62", name:"Indonesia" },{ code:"+60", name:"Malaysia" },{ code:"+65", name:"Singapore" },{ code:"+63", name:"Philippines" },{ code:"+86", name:"China" },{ code:"+852", name:"Hong Kong" },{ code:"+853", name:"Macau" },{ code:"+886", name:"Taiwan" },{ code:"+81", name:"Japan" },{ code:"+82", name:"South Korea" },{ code:"+52", name:"Mexico" },{ code:"+55", name:"Brasil" },{ code:"+54", name:"Argentina" },{ code:"+56", name:"Chile" },{ code:"+57", name:"Colombia" },{ code:"+58", name:"Venezuela" },{ code:"+51", name:"Peru" },{ code:"+593", name:"Ecuador" },{ code:"+598", name:"Uruguay" },{ code:"+595", name:"Paraguay" },{ code:"+591", name:"Bolivia" },{ code:"+506", name:"Costa Rica" },{ code:"+507", name:"Panama" },{ code:"+61", name:"Australia" },{ code:"+64", name:"New Zealand" }
];

const COUNTRIES = ["Afrique du Sud","Algerie","Allemagne","Angola","Arabie Saoudite","Argentine","Australie","Autriche","Bahrein","Bangladesh","Belgique","Benin","Bolivie","Bosnie","Bresil","Bulgarie","Cameroun","Canada","Chili","Chine","Chypre","Colombie","Congo","Coree du Sud","Costa Rica","Cote d Ivoire","Croatie","Danemark","Egypte","Emirats Arabes Unis","Equateur","Espagne","Estonie","Etats-Unis","Finlande","France","Gabon","Ghana","Grece","Guatemala","Hong Kong","Hongrie","Inde","Indonesie","Iran","Irlande","Islande","Israel","Italie","Japon","Jordanie","Kenya","Koweit","Lettonie","Liban","Libye","Lituanie","Luxembourg","Macao","Madagascar","Malaisie","Mali","Malte","Maroc","Mexique","Moldavie","Monaco","Mongolie","Montenegro","Mozambique","Namibie","Nepal","Nicaragua","Niger","Nigeria","Norvege","Nouvelle-Zelande","Oman","Ouganda","Pakistan","Panama","Paraguay","Pays-Bas","Perou","Philippines","Pologne","Portugal","Qatar","Republique Tcheque","Roumanie","Royaume-Uni","Russie","Rwanda","Senegal","Serbie","Singapour","Slovaquie","Slovenie","Sri Lanka","Suede","Suisse","Taiwan","Tanzanie","Thailande","Tunisie","Turquie","Ukraine","Uruguay","Venezuela","Vietnam","Yemen","Zambie","Zimbabwe"];

const INP = { width:"100%", padding:"13px 16px", background:"rgba(0,0,0,0.04)", border:"1px solid rgba(0,0,0,0.12)", borderRadius:"10px", color:"#1A1A1A", fontSize:"16px", fontFamily:"DM Sans, sans-serif", boxSizing:"border-box" };
const LBL = { fontSize:"9px", letterSpacing:"2.5px", color:"rgba(0,0,0,0.4)", marginBottom:"7px", fontFamily:"DM Sans, sans-serif", display:"block" };

const TEXT_SHADOW_STRONG = "0 2px 8px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.9)";

function genOrderNumber() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
}

function CheckoutBonus(props) {
  const email = props.email;
  const lang = props.lang;
  const [q, setQ] = useState(null);
  useEffect(function(){
    if(!email || email.indexOf("@")<1 || email.indexOf(".")<0){ setQ(null); return; }
    var cancelled = false;
    var timer = setTimeout(function(){
      var refCode = "";
      try{ var _p = new URLSearchParams(window.location.search); refCode = _p.get("ref") || localStorage.getItem("olawin_ref") || ""; }catch(e){}
      fetch("/api/quote", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ email: email.toLowerCase().trim(), ref: refCode }) })
        .then(function(r){ return r.json(); })
        .then(function(d){ if(!cancelled) setQ(d); })
        .catch(function(){ if(!cancelled) setQ(null); });
    }, 700);
    return function(){ cancelled = true; clearTimeout(timer); };
  }, [email]);
  if(!q || (!q.refDiscount && !q.freeApplied)) return null;
  var L = function(fr,en,es){ return lang==="en"?en:lang==="es"?es:fr; };
  return (
    <div style={{background:"#e8f5e9",border:"1px solid #a5d6a7",borderRadius:"10px",padding:"12px 16px",marginBottom:"16px"}}>
      {q.refDiscount>0 ? <div style={{fontSize:"13px",color:"#2e7d32",fontWeight:"700",marginBottom:q.freeApplied>0?"5px":"0"}}>{L("🎁 -10% parrainage applique au paiement","🎁 -10% referral discount applied at payment","🎁 -10% padrinazgo aplicado al pagar")}</div> : null}
      {q.freeApplied>0 ? <div style={{fontSize:"13px",color:"#2e7d32",fontWeight:"700"}}>{L("🎁 +"+q.freeApplied+" ticket(s) gratuit(s) ajoute(s) a ta commande","🎁 +"+q.freeApplied+" free ticket(s) added to your order","🎁 +"+q.freeApplied+" boleto(s) gratis anadido(s)")}</div> : null}
    </div>
  );
}
function InfluencerPage(props) {
  const lang = props.lang; const isMobile = props.isMobile; const goTo = props.goTo;
  const [ipCode, setIpCode] = useState("");
  const [ipKey, setIpKey] = useState("");
  const [ipData, setIpData] = useState(null);
  const [ipLoading, setIpLoading] = useState(false);
  const [ipErr, setIpErr] = useState("");
  const L = function(fr,en,es){ return lang==="en"?en:lang==="es"?es:fr; };
  const ipLookup = async function() {
    if(!ipCode.trim() || !ipKey.trim()){ setIpErr(L("Code et cle requis","Code and key required","Codigo y clave requeridos")); return; }
    setIpErr(""); setIpLoading(true); setIpData(null);
    try {
      const r = await fetch("/api/influencer-stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:ipCode.trim(),key:ipKey.trim()})});
      const d = await r.json();
      if(!r.ok){ throw new Error(d.error||"Erreur"); }
      setIpData(d);
    } catch(e){ setIpErr(e.message||"Erreur"); }
    setIpLoading(false);
  };
  return (
    <div style={{maxWidth:"640px",margin:"0 auto",padding:isMobile?"40px 20px":"60px 32px"}}>
      <button onClick={function(){ goTo("home"); }} style={{background:"none",border:"none",color:"rgba(0,0,0,0.38)",cursor:"pointer",fontSize:"11px",letterSpacing:"2px",marginBottom:"32px"}}>{L("< ACCUEIL","< HOME","< INICIO")}</button>
      <h2 style={{fontSize:isMobile?"32px":"40px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",marginBottom:"8px"}}>{L("ESPACE INFLUENCEUR","INFLUENCER AREA","ESPACIO INFLUENCER")}</h2>
      <p style={{fontSize:"14px",color:"rgba(0,0,0,0.55)",marginBottom:"28px",lineHeight:"1.6"}}>{L("Connecte-toi avec ton code et ta cle d'acces pour suivre tes ventes et ta commission.","Log in with your code and access key to track your sales and commission.","Accede con tu codigo y tu clave para seguir tus ventas y comision.")}</p>
      {!ipData ? (
        <div>
          <label style={LBL}>{L("TON CODE","YOUR CODE","TU CODIGO")}</label>
          <input value={ipCode} onChange={function(e){ setIpCode(e.target.value); }} placeholder="MARIE" style={Object.assign({}, INP, {marginBottom:"14px"})}></input>
          <label style={LBL}>{L("TA CLE D'ACCES","YOUR ACCESS KEY","TU CLAVE")}</label>
          <input value={ipKey} onChange={function(e){ setIpKey(e.target.value); }} onKeyDown={function(e){ if(e.key==="Enter") ipLookup(); }} placeholder="XXXXXXXXXX" style={Object.assign({}, INP, {marginBottom:"14px"})}></input>
          {ipErr ? <div style={{fontSize:"13px",color:"#B00020",marginBottom:"14px"}}>{ipErr}</div> : null}
          <button onClick={ipLookup} disabled={ipLoading} className="cta-dark" style={{width:"100%",padding:"16px",fontSize:"12px"}}>{ipLoading?L("CHARGEMENT...","LOADING...","CARGANDO..."):L("VOIR MES STATS","VIEW MY STATS","VER MIS STATS")}</button>
        </div>
      ) : (
        <div>
          <div style={{fontSize:"15px",fontWeight:"700",marginBottom:"4px"}}>{ipData.name}</div>
          <div style={{fontSize:"12px",color:"rgba(0,0,0,0.5)",marginBottom:"20px"}}>{L("Commission","Commission","Comision")} : {ipData.commissionLabel}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"12px",marginBottom:"12px"}}>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"16px",textAlign:"center"}}><div style={{fontSize:"28px",fontFamily:"Bebas Neue, sans-serif"}}>{ipData.visitors!=null?ipData.visitors:0}</div><div style={{fontSize:"9px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>👆 {L("VISITEURS","VISITORS","VISITAS")}</div></div>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"16px",textAlign:"center"}}><div style={{fontSize:"28px",fontFamily:"Bebas Neue, sans-serif"}}>{ipData.clicks!=null?ipData.clicks:0}</div><div style={{fontSize:"9px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>{L("CLICS","CLICKS","CLICS")}</div></div>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"16px",textAlign:"center"}}><div style={{fontSize:"28px",fontFamily:"Bebas Neue, sans-serif",color:(ipData.conversion!=null&&ipData.conversion>0)?"#2e7d32":"inherit"}}>{ipData.conversion!=null?ipData.conversion+"%":"—"}</div><div style={{fontSize:"9px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>{L("CONVERSION","CONVERSION","CONVERSION")}</div></div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"12px"}}>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"18px",textAlign:"center"}}><div style={{fontSize:"30px",fontFamily:"Bebas Neue, sans-serif"}}>{ipData.sales}</div><div style={{fontSize:"10px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>{L("VENTES","SALES","VENTAS")}</div></div>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"18px",textAlign:"center"}}><div style={{fontSize:"30px",fontFamily:"Bebas Neue, sans-serif"}}>{ipData.tickets}</div><div style={{fontSize:"10px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>{L("TICKETS VENDUS","TICKETS SOLD","BOLETOS")}</div></div>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"18px",textAlign:"center"}}><div style={{fontSize:"30px",fontFamily:"Bebas Neue, sans-serif"}}>{ipData.revenue}£</div><div style={{fontSize:"10px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>{L("CA GENERE","REVENUE","VOLUMEN")}</div></div>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"18px",textAlign:"center"}}><div style={{fontSize:"30px",fontFamily:"Bebas Neue, sans-serif"}}>{ipData.commission}£</div><div style={{fontSize:"10px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>{L("COMMISSION","COMMISSION","COMISION")}</div></div>
          </div>
          <div style={{textAlign:"center",padding:"16px",background:"#1A1A1A",borderRadius:"12px",marginBottom:"22px",color:"#fff"}}>
            <span style={{fontSize:"13px",color:"rgba(255,255,255,0.7)"}}>{L("Commission a te verser : ","Commission owed to you: ","Comision a pagarte: ")}</span>
            <span style={{fontSize:"22px",fontFamily:"Bebas Neue, sans-serif"}}>{ipData.due}£</span>
          </div>
          <div style={{fontSize:"9px",letterSpacing:"2px",color:"rgba(0,0,0,0.4)",marginBottom:"10px"}}>{L("VENTES RECENTES","RECENT SALES","VENTAS RECIENTES")}</div>
          {(!ipData.list || ipData.list.length===0) ? <div style={{fontSize:"13px",color:"rgba(0,0,0,0.4)"}}>{L("Aucune vente pour le moment.","No sales yet.","Sin ventas por ahora.")}</div> : (
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"12px",overflow:"hidden"}}>
              {ipData.list.map(function(row,i){ return (
                <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"11px 16px",borderTop:i>0?"1px solid rgba(0,0,0,0.07)":"none",fontSize:"13px"}}>
                  <span style={{color:"rgba(0,0,0,0.6)"}}>{row.date||"—"}</span>
                  <span>{row.tickets} {L("tickets","tickets","boletos")}</span>
                  <span style={{fontWeight:"700"}}>{row.amount}£</span>
                </div>
              ); })}
            </div>
          )}
          <button onClick={function(){ setIpData(null); }} style={{background:"none",border:"none",color:"rgba(0,0,0,0.4)",cursor:"pointer",fontSize:"12px",letterSpacing:"1px",width:"100%",marginTop:"18px"}}>{L("Deconnexion","Log out","Salir")}</button>
        </div>
      )}
    </div>
  );
}
function SuccessReferral(props) {
  const email = props.email; const lang = props.lang; const goTo = props.goTo;
  const L = function(fr, en, es){ return lang==="en" ? en : lang==="es" ? es : fr; };
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(function(){
    if (!email || email.indexOf("@") < 0) return;
    fetch("/api/my-referral", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ email: email }) })
      .then(function(r){ return r.json(); })
      .then(function(d){ if (d && d.link) setLink(d.link); })
      .catch(function(){});
  }, [email]);
  if (!link) return null;
  const msg = L("🎁 Rejoins-moi sur Olawin et tente de gagner un voyage de luxe ! Avec mon lien tu as -10% sur ton 1er ticket : ","🎁 Join me on Olawin for a chance to win a luxury trip! With my link you get -10% on your 1st ticket: ","🎁 Unete a mi en Olawin y gana un viaje de lujo! Con mi enlace tienes -10% en tu 1er boleto: ") + link;
  return (
    <div style={{border:"1px solid rgba(176,141,87,0.4)",background:"rgba(176,141,87,0.06)",borderRadius:"16px",padding:"22px",marginBottom:"24px",textAlign:"center"}}>
      <div style={{fontSize:"24px",marginBottom:"4px"}}>🎁</div>
      <div style={{fontSize:"16px",fontWeight:"700",marginBottom:"6px",color:"#1A1A1A"}}>{L("Gagnez des tickets gratuits","Earn free tickets","Gana boletos gratis")}</div>
      <p style={{fontSize:"13px",color:"rgba(0,0,0,0.6)",lineHeight:"1.6",marginBottom:"16px"}}>{L("Invitez vos amis : 2 amis qui achetent = 1 ticket offert. Et votre ami recoit -10% sur son 1er ticket.","Invite your friends: 2 friends who buy = 1 free ticket. And your friend gets -10% on their 1st ticket.","Invita a tus amigos: 2 amigos que compran = 1 boleto gratis. Y tu amigo obtiene -10% en su 1er boleto.")}</p>
      <a href={"https://wa.me/?text="+encodeURIComponent(msg)} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",padding:"15px",borderRadius:"11px",background:"#25D366",color:"#fff",textDecoration:"none",fontWeight:700,fontSize:"13px",letterSpacing:"1px",marginBottom:"10px"}}>{L("PARTAGER SUR WHATSAPP","SHARE ON WHATSAPP","COMPARTIR EN WHATSAPP")}</a>
      <button onClick={function(){ try{ navigator.clipboard.writeText(link); setCopied(true); setTimeout(function(){ setCopied(false); }, 2000); }catch(e){} }} style={{width:"100%",padding:"13px",borderRadius:"11px",border:"1px solid rgba(0,0,0,0.15)",background:"#fff",cursor:"pointer",fontSize:"12px",fontWeight:700,letterSpacing:"1px",color:"#1A1A1A"}}>{copied ? L("LIEN COPIE !","LINK COPIED!","ENLACE COPIADO!") : L("COPIER MON LIEN","COPY MY LINK","COPIAR MI ENLACE")}</button>
    </div>
  );
}

function ReferralPage(props) {  const t = props.t; const lang = props.lang; const isMobile = props.isMobile; const goTo = props.goTo;
  const [rpEmail, setRpEmail] = useState("");
  const [rpLoading, setRpLoading] = useState(false);
  const [rpData, setRpData] = useState(null);
  const [rpErr, setRpErr] = useState("");
  const [rpCopied, setRpCopied] = useState(false);
  const L = function(fr, en, es){ return lang==="en" ? en : lang==="es" ? es : fr; };
  const rpLookup = async function() {
    if (!rpEmail || rpEmail.indexOf("@") < 0) { setRpErr(L("Email invalide","Invalid email","Email invalido")); return; }
    setRpErr(""); setRpLoading(true); setRpData(null);
    try {
      const r = await fetch("/api/my-referral", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ email: rpEmail }) });
      const d = await r.json();
      if (!r.ok) { throw new Error(d.error || "Erreur"); }
      setRpData(d);
    } catch (e) { setRpErr(e.message || "Erreur"); }
    setRpLoading(false);
  };
  const rpCopy = function() { try { navigator.clipboard.writeText(rpData.link); setRpCopied(true); setTimeout(function(){ setRpCopied(false); }, 2000); } catch(e){} };
  return (
    <div style={{maxWidth:"560px",margin:"0 auto",padding:isMobile?"40px 20px":"60px 32px"}}>
      <button onClick={function(){ goTo("home"); }} style={{background:"none",border:"none",color:"rgba(0,0,0,0.38)",cursor:"pointer",fontSize:"11px",letterSpacing:"2px",marginBottom:"32px"}}>{L("< ACCUEIL","< HOME","< INICIO")}</button>
      <h2 style={{fontSize:isMobile?"32px":"40px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",marginBottom:"8px"}}>{L("MON PARRAINAGE","MY REFERRALS","MI PADRINAZGO")}</h2>
<p style={{fontSize:"15px",color:"rgba(0,0,0,0.6)",marginBottom:"24px",lineHeight:"1.6"}}>{L("Parraine tes amis et gagne des tickets gratuits pour tes tirages preferes. C'est simple et rapide :","Refer your friends and earn free tickets for your favorite draws. Simple and quick:","Invita a tus amigos y gana boletos gratis para tus sorteos favoritos. Facil y rapido:")}</p>
<div style={{display:"flex",flexDirection:"column",gap:"14px",marginBottom:"32px"}}>
{[
{n:"1",t:L("Recupere ton lien","Get your link","Consigue tu enlace"),d:L("Entre ton email ci-dessous pour obtenir ton lien de parrainage personnel.","Enter your email below to get your personal referral link.","Ingresa tu email para obtener tu enlace personal.")},
{n:"2",t:L("Partage-le","Share it","Compartelo"),d:L("Envoie ton lien a tes amis (WhatsApp, Instagram, SMS...).","Send your link to your friends (WhatsApp, Instagram, SMS...).","Envia tu enlace a tus amigos (WhatsApp, Instagram, SMS...).")},
{n:"3",t:L("Ton ami gagne -10%","Your friend gets -10%","Tu amigo gana -10%"),d:L("Quand un ami passe par ton lien, il beneficie de -10% sur son 1er achat. Un bon argument pour le convaincre !","When a friend uses your link, they get -10% on their first purchase. A great reason to convince them!","Cuando un amigo usa tu enlace, obtiene -10% en su primera compra.")},
{n:"4",t:L("Tu gagnes des tickets gratuits","You earn free tickets","Ganas boletos gratis"),d:L("2 amis qui achetent = 1 ticket gratuit. Et tous les 10 tickets que TU achetes = 1 ticket gratuit en plus !","2 friends who buy = 1 free ticket. And every 10 tickets YOU buy = 1 extra free ticket!","2 amigos que compran = 1 boleto gratis. Y cada 10 boletos que TU compras = 1 boleto gratis mas!")},
{n:"5",t:L("Tout est automatique","Fully automatic","Todo automatico"),d:L("Tes tickets gratuits s'ajoutent tout seuls a ta prochaine commande. Rien a faire !","Your free tickets are automatically added to your next order. Nothing to do!","Tus boletos gratis se anaden automaticamente a tu proximo pedido.")}
].map(function(step,i){ return (
<div key={i} style={{display:"flex",gap:"14px",alignItems:"flex-start"}}>
<div style={{flexShrink:0,width:"32px",height:"32px",borderRadius:"50%",background:"#1A1A1A",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Bebas Neue, sans-serif",fontSize:"17px"}}>{step.n}</div>
<div>
<div style={{fontSize:"15px",fontWeight:"700",marginBottom:"3px",color:"#1A1A1A"}}>{step.t}</div>
<div style={{fontSize:"13px",color:"rgba(0,0,0,0.55)",lineHeight:"1.5"}}>{step.d}</div>
</div>
</div>
); })}
</div>      {!rpData ? (
        <div>
          <label style={LBL}>{L("TON EMAIL","YOUR EMAIL","TU EMAIL")}</label>
          <input type="email" value={rpEmail} onChange={function(e){ setRpEmail(e.target.value); }} onKeyDown={function(e){ if(e.key==="Enter") rpLookup(); }} placeholder="email@exemple.com" style={Object.assign({}, INP, {marginBottom:"14px"})}></input>
          {rpErr ? <div style={{fontSize:"13px",color:"#B00020",marginBottom:"14px"}}>{rpErr}</div> : null}
          <button onClick={rpLookup} disabled={rpLoading} className="cta-dark" style={{width:"100%",padding:"16px",fontSize:"12px"}}>{rpLoading ? L("CHARGEMENT...","LOADING...","CARGANDO...") : L("VOIR MON LIEN","GET MY LINK","VER MI ENLACE")}</button>
        </div>
      ) : (
        <div>
          <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"16px",padding:"24px",background:"rgba(0,0,0,0.02)",marginBottom:"20px"}}>
            <div style={{fontSize:"9px",letterSpacing:"2px",color:"rgba(0,0,0,0.4)",marginBottom:"10px"}}>{L("TON LIEN DE PARRAINAGE","YOUR REFERRAL LINK","TU ENLACE")}</div>
            <div style={{fontSize:"14px",fontWeight:"700",wordBreak:"break-all",marginBottom:"14px",color:"#1A1A1A"}}>{rpData.link}</div>
            <div style={{display:"flex",gap:"10px"}}>
              <button onClick={rpCopy} style={{flex:1,padding:"14px",fontSize:"12px",fontFamily:"DM Sans, sans-serif",fontWeight:700,letterSpacing:"1px",border:"1px solid rgba(0,0,0,0.15)",borderRadius:"10px",background:"#fff",color:"#1A1A1A",cursor:"pointer"}}>{rpCopied ? L("LIEN COPIE !","LINK COPIED!","ENLACE COPIADO!") : L("COPIER","COPY","COPIAR")}</button>
              <a href={"https://wa.me/?text="+encodeURIComponent(L("🎁 Rejoins-moi sur Olawin et tente de gagner un voyage de luxe ! Avec mon lien tu as -10% sur ton 1er ticket : ","🎁 Join me on Olawin for a chance to win a luxury trip! With my link you get -10% on your 1st ticket: ","🎁 Unete a mi en Olawin y gana un viaje de lujo! Con mi enlace tienes -10% en tu 1er boleto: ")+rpData.link)} target="_blank" rel="noopener noreferrer" style={{flex:1,padding:"14px",fontSize:"12px",fontFamily:"DM Sans, sans-serif",fontWeight:700,letterSpacing:"1px",borderRadius:"10px",background:"#25D366",color:"#fff",textDecoration:"none",display:"flex",alignItems:"center",justifyContent:"center"}}>WHATSAPP</a>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"18px"}}>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"18px",textAlign:"center"}}>
              <div style={{fontSize:"32px",fontFamily:"Bebas Neue, sans-serif"}}>{rpData.friends}</div>
              <div style={{fontSize:"10px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>{L("AMIS QUI ONT ACHETE","FRIENDS WHO BOUGHT","AMIGOS QUE COMPRARON")}</div>
              <div style={{fontSize:"11px",color:"rgba(0,0,0,0.5)",marginTop:"6px"}}>{L("Encore ","","")}{rpData.friendsToNext}{L(" avant 1 ticket"," until 1 free"," para 1 boleto")}</div>
            </div>
            <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"18px",textAlign:"center"}}>
              <div style={{fontSize:"32px",fontFamily:"Bebas Neue, sans-serif"}}>{rpData.tickets}</div>
              <div style={{fontSize:"10px",letterSpacing:"1px",color:"rgba(0,0,0,0.45)"}}>{L("TICKETS ACHETES","TICKETS BOUGHT","BOLETOS COMPRADOS")}</div>
              <div style={{fontSize:"11px",color:"rgba(0,0,0,0.5)",marginTop:"6px"}}>{L("Encore ","","")}{rpData.ticketsToNext}{L(" avant 1 gratuit"," until 1 free"," para 1 gratis")}</div>
            </div>
          </div>
          <div style={{textAlign:"center",padding:"16px",background:"#1A1A1A",borderRadius:"12px",marginBottom:"18px"}}>
            <span style={{fontSize:"13px",color:"rgba(255,255,255,0.7)"}}>{L("Tickets gratuits gagnes : ","Free tickets earned: ","Boletos gratis: ")}</span>
            <span style={{fontSize:"20px",fontFamily:"Bebas Neue, sans-serif",color:"#fff"}}>{(rpData.freeFromFriends||0)+(rpData.freeFromTickets||0)}</span>
          </div>
          <button onClick={function(){ setRpData(null); setRpEmail(""); }} style={{background:"none",border:"none",color:"rgba(0,0,0,0.4)",cursor:"pointer",fontSize:"12px",letterSpacing:"1px",width:"100%"}}>{L("Nouvelle recherche","New search","Nueva busqueda")}</button>
        </div>
      )}
    </div>
  );
}
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(function(){ try { return window.innerWidth < 768; } catch(e){ return false; } });
  useEffect(function() {
    const check = function() { setIsMobile(window.innerWidth < 768); };
    check();
    window.addEventListener("resize", check);
    return function() { window.removeEventListener("resize", check); };
  }, []);
  return isMobile;
}

function useCountdown(endDate) {
  const [tl, setTl] = useState({ days:0, hours:0, minutes:0, seconds:0, total:0 });
  useEffect(function() {
    if (!endDate) return;
    const target = new Date(endDate).getTime();
    const tick = function() {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        setTl({ days:0, hours:0, minutes:0, seconds:0, total:0 });
        return;
      }
      const days = Math.floor(diff / (1000*60*60*24));
      const hours = Math.floor((diff % (1000*60*60*24)) / (1000*60*60));
      const minutes = Math.floor((diff % (1000*60*60)) / (1000*60));
      const seconds = Math.floor((diff % (1000*60)) / 1000);
      setTl({ days, hours, minutes, seconds, total: diff });
    };
    tick();
    const itv = setInterval(tick, 1000);
    return function() { clearInterval(itv); };
  }, [endDate]);
  return tl;
}

function OlawinLogo(props) {
  const size = props.size || 36;
  const showText = props.showText !== false;
  return (
    <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <polygon points="20,2 38,20 20,38 2,20" fill="none" stroke="#1A1A1A" strokeWidth="1.5"></polygon>
        <circle cx="20" cy="20" r="7" fill="none" stroke="#1A1A1A" strokeWidth="1.5"></circle>
        <circle cx="20" cy="6" r="1.5" fill="#1A1A1A"></circle>
        <circle cx="34" cy="20" r="1.5" fill="#1A1A1A"></circle>
        <circle cx="20" cy="34" r="1.5" fill="#1A1A1A"></circle>
        <circle cx="6" cy="20" r="1.5" fill="#1A1A1A"></circle>
      </svg>
      {showText ? <span style={{fontSize:size*0.52,letterSpacing:"5px",fontFamily:"Montserrat, sans-serif",color:"#1A1A1A",lineHeight:1,fontWeight:"500"}}>OLAWIN</span> : null}
    </div>
  );
}

function ArcProgress(props) {
  const pct = props.pct;
  const label = props.label;
  const r = 70;
  const circ = 2 * Math.PI * r;
  return (
    <svg width="140" height="140" viewBox="0 0 160 160">
      <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="6"></circle>
      <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(0,0,0,0.75)" strokeWidth="6" strokeDasharray={circ} strokeDashoffset={circ-(pct/100)*circ} strokeLinecap="round" transform="rotate(-90 80 80)"></circle>
      <text x="80" y="74" textAnchor="middle" fill="#111" fontSize="26" fontFamily="Bebas Neue, sans-serif">{pct}%</text>
      <text x="80" y="90" textAnchor="middle" fill="rgba(0,0,0,0.4)" fontSize="9" fontFamily="sans-serif" letterSpacing="2">{label}</text>
    </svg>
  );
}

function Countdown(props) {
  const tl = useCountdown(props.endDate);
  const t = props.t;
  const compact = props.compact;
  if (tl.total <= 0) return <span style={{fontSize:compact?"11px":"13px",letterSpacing:"1.5px",color:"#ff4444",fontWeight:"700"}}>{t.countdown.closed}</span>;
  const isUrgent = tl.total < 24*60*60*1000;
  const c = isUrgent ? "#ff4444" : "#ffffff";
  const pad = function(n) { return String(n).padStart(2,"0"); };
  return (
    <div style={{display:"inline-flex",alignItems:"center",gap:compact?"4px":"8px",fontFamily:"Bebas Neue, sans-serif",fontWeight:"700"}}>
      <span style={{fontSize:compact?"14px":"18px",color:c,letterSpacing:"1px"}}>{tl.days}{t.countdown.d}</span>
      <span style={{opacity:0.5,color:c}}>:</span>
      <span style={{fontSize:compact?"14px":"18px",color:c,letterSpacing:"1px"}}>{pad(tl.hours)}{t.countdown.h}</span>
      <span style={{opacity:0.5,color:c}}>:</span>
      <span style={{fontSize:compact?"14px":"18px",color:c,letterSpacing:"1px"}}>{pad(tl.minutes)}{t.countdown.m}</span>
      <span style={{opacity:0.5,color:c}}>:</span>
      <span style={{fontSize:compact?"14px":"18px",color:c,letterSpacing:"1px"}}>{pad(tl.seconds)}{t.countdown.s}</span>
    </div>
  );
}

function DrawCard(props) {
  const draw = props.draw;
  const t = props.t;
  const onClick = props.onClick;
  const isFinished = props.finished;
  const [hovered, setHovered] = useState(false);
  const pct = Math.round((draw.soldTickets / draw.totalTickets) * 100);
  const soldOut = draw.soldOut || (draw.soldTickets >= draw.totalTickets);
  return (
    <div onMouseEnter={function(){setHovered(true);}} onMouseLeave={function(){setHovered(false);}} onClick={onClick} style={{position:"relative",borderRadius:"18px",overflow:"hidden",cursor:isFinished?"default":"pointer",height:"360px",border:"1px solid "+(hovered&&!isFinished?"rgba(0,0,0,0.2)":"rgba(0,0,0,0.08)"),transition:"all 0.3s",boxShadow:hovered&&!isFinished?"0 20px 48px rgba(0,0,0,0.18)":"0 4px 16px rgba(0,0,0,0.06)",transform:hovered&&!isFinished?"translateY(-4px)":"none",opacity:isFinished?0.65:1,filter:isFinished?"grayscale(0.4)":"none"}}>
      <div style={{position:"absolute",inset:0,background:draw.gradient||"#333"}}></div>
      <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",fontSize:"80px",opacity:0.12,zIndex:1}}>{draw.emoji}</div>
      {draw.image ? <img src={optimg(draw.image,800)} alt={draw.location} loading="lazy" decoding="async" onError={function(e){ imgFallback(e, draw.image); }} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",objectPosition:draw.heroPosition||"center"}}></img> : null}
<div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.92) 0%,rgba(0,0,0,0.5) 50%,rgba(0,0,0,0.15) 100%)",zIndex:2}}></div>
      {!isFinished ? (
        (soldOut ? <div style={{position:"absolute",top:"42%",left:"50%",transform:"translate(-50%,-50%)",zIndex:5,background:"#C0392B",border:"2px solid rgba(255,255,255,0.95)",borderRadius:"12px",padding:"12px 28px",fontSize:"22px",fontWeight:"900",color:"#ffffff",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",whiteSpace:"nowrap",boxShadow:"0 10px 30px rgba(0,0,0,0.5)"}}>SOLD OUT</div> : <div style={{position:"absolute",top:"42%",left:"50%",transform:"translate(-50%,-50%)",zIndex:5,display:"flex",alignItems:"center",gap:"7px",background:"rgba(255,255,255,0.97)",borderRadius:"24px",padding:"10px 18px",fontSize:"13px",fontWeight:"800",color:"#1A1A1A",letterSpacing:"0.2px",whiteSpace:"nowrap",boxShadow:"0 8px 22px rgba(0,0,0,0.35)",opacity:hovered?1:0.95,transition:"all 0.3s"}}>{t.cta.buyHint}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg></div>)
      ) : null}      <div style={{position:"absolute",inset:0,padding:"24px",display:"flex",flexDirection:"column",justifyContent:"space-between",zIndex:3}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:"6px"}}>
          <div style={{background:isFinished?"rgba(120,120,120,0.85)":"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.25)",borderRadius:"20px",padding:"5px 14px",fontSize:"12px",letterSpacing:"1.5px",color:"#ffffff",fontWeight:"700",textShadow:TEXT_SHADOW_STRONG}}>{isFinished ? t.finished : (draw.country + " " + (draw.location ? draw.location.toUpperCase() : ""))}</div>
{!isFinished ? ((draw.soldOut || (draw.soldTickets >= draw.totalTickets)) ? <div style={{background:"#C0392B",border:"2px solid rgba(255,255,255,0.95)",borderRadius:"20px",padding:"7px 18px",fontSize:"18px",color:"#ffffff",fontWeight:"800",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px",boxShadow:"0 4px 14px rgba(192,57,43,0.55)"}}>SOLD OUT</div> : <div style={{background:"#ffffff",border:"1px solid rgba(255,255,255,0.95)",borderRadius:"20px",padding:"5px 14px",fontSize:"15px",color:"#1A1A1A",fontWeight:"800",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"1.5px"}}>{draw.ticketPrice}£ / TICKET</div>) : null}        </div>
        <div>
          <div style={{fontSize:"13px",letterSpacing:"1px",color:"#ffffff",marginBottom:"8px",fontWeight:"700",textShadow:TEXT_SHADOW_STRONG}}>{trd(draw,"title") ? trd(draw,"title").toUpperCase() : ""}</div>
          <div style={{fontSize:"clamp(28px,4vw,42px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",color:"#ffffff",lineHeight:0.95,marginBottom:"18px",fontWeight:"900",textShadow:TEXT_SHADOW_STRONG}}>{trd(draw,"prize") ? trd(draw,"prize").toUpperCase() : ""}</div>
          {!isFinished && draw.drawDate ? (
            <div style={{marginBottom:"12px",padding:"8px 12px",background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",borderRadius:"8px",border:"1px solid rgba(255,255,255,0.2)",textAlign:"center"}}>
              <Countdown endDate={draw.drawDate} t={t} compact={true}></Countdown>
            </div>
          ) : null}
          <div style={{marginBottom:"4px"}}>
           <div style={{display:"flex",justifyContent:"flex-start",marginBottom:"7px",alignItems:"baseline"}}>
              <span style={{fontSize:"15px",color:"#ffffff",fontWeight:"800",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px",textShadow:TEXT_SHADOW_STRONG}}>{draw.totalTickets} tickets</span>
            </div>
          </div>
          {!isFinished ? (
            <button type="button" onClick={function(e){ e.stopPropagation(); if(props.onFreeEntry){ props.onFreeEntry(); } }} style={{display:"inline-flex",alignItems:"center",gap:"6px",background:"rgba(255,255,255,0.14)",backdropFilter:"blur(6px)",border:"1px solid rgba(255,255,255,0.32)",borderRadius:"20px",padding:"6px 13px",fontSize:"11px",color:"#ffffff",fontWeight:"600",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",letterSpacing:"0.2px",textShadow:TEXT_SHADOW_STRONG}}><span aria-hidden="true">✉️</span><span style={{textDecoration:"underline",textUnderlineOffset:"2px"}}>{props.lang==="en"?"Free entry — no purchase":props.lang==="es"?"Participación gratuita — sin compra":"Participation gratuite — sans achat"}</span></button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function shortWinnerName(fullName) {
  if (!fullName) return "";
  const parts = fullName.trim().split(" ");
  if (parts.length === 1) return parts[0];
  const first = parts[0];
  const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
  return first + " " + lastInitial + ".";
}

function LangSwitcher(props) {
  const lang = props.lang;
  const setLang = props.setLang;
  const isMobile = props.isMobile;
  const langs = [{ code:"en", label:"EN" }, { code:"fr", label:"FR" }, { code:"es", label:"ES" }];
  return (
    <div style={{display:"flex",alignItems:"center",gap:"4px",background:"rgba(0,0,0,0.05)",border:"1px solid rgba(0,0,0,0.08)",borderRadius:"20px",padding:"3px"}}>
      {langs.map(function(l) {
        return (
          <button key={l.code} onClick={function(){ setLang(l.code); localStorage.setItem("olawin_lang", l.code); }} style={{background: lang===l.code ? "#1A1A1A" : "transparent", color: lang===l.code ? "#E8E4DC" : "rgba(0,0,0,0.5)", border:"none", borderRadius:"16px", padding: isMobile ? "5px 9px" : "5px 11px", fontSize:"10px", letterSpacing:"1px", fontWeight:"600", cursor:"pointer", fontFamily:"DM Sans, sans-serif", transition:"all 0.2s"}}>{l.label}</button>
        );
      })}
    </div>
  );
}

function WhatsAppButton(props) {
  const phone = props.phone;
  const message = props.message;
  if (!phone) return null;
  const cleanPhone = phone.replace(/[^0-9]/g, "");
  const encodedMsg = encodeURIComponent(message || "Bonjour, j'ai une question sur Olawin");
  const url = "https://wa.me/" + cleanPhone + "?text=" + encodedMsg;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" style={{position:"fixed",bottom:"24px",right:"24px",zIndex:1000,width:"60px",height:"60px",borderRadius:"50%",background:"#25D366",boxShadow:"0 8px 24px rgba(37,211,102,0.4), 0 4px 12px rgba(0,0,0,0.15)",display:"flex",alignItems:"center",justifyContent:"center",textDecoration:"none",animation:"wapulse 2s infinite",transition:"transform 0.2s"}} onMouseEnter={function(e){e.currentTarget.style.transform="scale(1.08)";}} onMouseLeave={function(e){e.currentTarget.style.transform="scale(1)";}}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path d="M16 0C7.163 0 0 7.163 0 16c0 2.825 0.738 5.476 2.029 7.776L0 32l8.428-2.014A15.93 15.93 0 0016 32c8.837 0 16-7.163 16-16S24.837 0 16 0z" fill="#fff" opacity="0.001"></path>
        <path d="M16.001 5.333c-5.881 0-10.667 4.785-10.667 10.667 0 1.882 0.494 3.727 1.431 5.345l-1.518 5.547 5.682-1.491c1.554 0.846 3.296 1.292 5.072 1.292 5.881 0 10.667-4.785 10.667-10.667S21.882 5.333 16.001 5.333zM16.001 24.482c-1.602 0-3.173-0.43-4.544-1.244l-0.326-0.194-3.376 0.886 0.901-3.291-0.213-0.339a8.79 8.79 0 01-1.345-4.7c0-4.866 3.96-8.825 8.825-8.825 4.866 0 8.825 3.96 8.825 8.825-0.001 4.866-3.961 8.825-8.826 8.825zm4.842-6.605c-0.265-0.133-1.57-0.776-1.814-0.865-0.244-0.089-0.421-0.133-0.598 0.133-0.177 0.265-0.687 0.865-0.842 1.042-0.155 0.177-0.31 0.199-0.576 0.066-0.265-0.133-1.12-0.413-2.134-1.317-0.789-0.704-1.322-1.572-1.478-1.837-0.155-0.265-0.017-0.408 0.117-0.541 0.12-0.119 0.265-0.31 0.398-0.465 0.133-0.155 0.177-0.265 0.265-0.443 0.089-0.177 0.044-0.332-0.022-0.465-0.066-0.133-0.598-1.443-0.82-1.974-0.216-0.518-0.435-0.448-0.598-0.456-0.155-0.008-0.332-0.01-0.51-0.01s-0.465 0.066-0.708 0.332c-0.244 0.265-0.93 0.909-0.93 2.219 0 1.31 0.952 2.574 1.085 2.751 0.133 0.177 1.873 2.86 4.538 4.011 0.634 0.274 1.129 0.437 1.515 0.559 0.636 0.202 1.215 0.174 1.673 0.105 0.51-0.076 1.57-0.642 1.792-1.262 0.221-0.62 0.221-1.151 0.155-1.262-0.066-0.111-0.244-0.177-0.51-0.31z" fill="#fff"></path>
      </svg>
    </a>
  );
}

function InstagramIcon(props) {
  const size = props.size || 18;
  const gradId = "igGrad" + size;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <defs>
        <radialGradient id={gradId} cx="0.3" cy="1" r="1.2">
          <stop offset="0%" stopColor="#fdf497"></stop>
          <stop offset="12%" stopColor="#fdf497"></stop>
          <stop offset="28%" stopColor="#fd5949"></stop>
          <stop offset="50%" stopColor="#d6249f"></stop>
          <stop offset="80%" stopColor="#285AEB"></stop>
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke={"url(#"+gradId+")"} strokeWidth="2" fill="none"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke={"url(#"+gradId+")"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"></path>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke={"url(#"+gradId+")"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></line>
    </svg>
  );
}

export default function Olawin() {
  const isMobile = useIsMobile();
  const [lang, setLang] = useState(function() {
    if (typeof window === "undefined") return "en";
    const saved = localStorage.getItem("olawin_lang");
    if (saved && T[saved]) return saved;
    const browser = (navigator.language || "").slice(0,2).toLowerCase();
    if (T[browser]) return browser;
    return "en";
  });
  const t = T[lang];

  useEffect(function() {
    if (typeof document !== "undefined") document.documentElement.lang = lang;
  }, [lang]);

const [page, setPage] = useState(function(){ try { var _sp = new URLSearchParams(window.location.search); if (_sp.get("pro") !== null) return "influenceur"; if (_sp.get("parrainage") !== null) return "parrainage"; } catch(e){} return "home"; });  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroConfig, setHeroConfig] = useState(null);
  const [socialConfig, setSocialConfig] = useState(null);
  const [contentConfig, setContentConfig] = useState(null);
  const [legalConfig, setLegalConfig] = useState(null);
  const [showFreePost, setShowFreePost] = useState(false);
  const [selectedDraw, setSelectedDraw] = useState(null);
  const [selectedPack, setSelectedPack] = useState(null);
  const [qty, setQty] = useState(1);
  const [customQty, setCustomQty] = useState("");
  const [form, setForm] = useState(function(){ try { var s = localStorage.getItem("olawin_client_info"); if (s) { var d = JSON.parse(s); return {firstName:d.firstName||"",lastName:d.lastName||"",email:d.email||"",phoneCode:d.phoneCode||"+1",phone:d.phone||"",address:d.address||"",city:d.city||"",zip:d.zip||"",country:d.country||""}; } } catch(e){} return {firstName:"",lastName:"",email:"",phoneCode:"+1",phone:"",address:"",city:"",zip:"",country:""}; });
  const [openFaq, setOpenFaq] = useState(null);
  const [paying, setPaying] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastOrderNumber, setLastOrderNumber] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [searchOrder, setSearchOrder] = useState("");
  const [searching, setSearching] = useState(false);
  const [foundOrders, setFoundOrders] = useState(null);
  const [searchError, setSearchError] = useState(false);
  const [ageVerified, setAgeVerified] = useState(function(){ try { return localStorage.getItem("olawin_age_ok") === "1"; } catch(e){ return false; } });
  const [ageWarning, setAgeWarning] = useState(false);
  const [quizIdxs] = useState(function(){ var p=[]; for(var i=0;i<QUIZ.length;i++){ p.push(i); } for(var i=p.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=p[i]; p[i]=p[j]; p[j]=t; } return p.slice(0,3); });
  const [quizOk, setQuizOk] = useState([false,false,false]);
  const [quizError, setQuizError] = useState([false,false,false]);
  const allQuizOk = quizOk[0] && quizOk[1] && quizOk[2];
  const topRef = useRef();
  const drawsRef = useRef();

 useEffect(function() {
    const q = query(collection(db,"draws"), orderBy("createdAt","desc"));
    const unsub = onSnapshot(q, function(snap) {
      const data = snap.docs.map(function(d) { return Object.assign({ id: d.id }, d.data()); });
      setDraws(data);
      setLoading(false);
    }, function(err) { console.error("Firebase error:", err); setLoading(false); });
    return function() { unsub(); };
  }, []);
  useEffect(function() {
    if (draws.length === 0) return;
    try {
      var params = new URLSearchParams(window.location.search);
      var drawId = params.get("draw");
      if (drawId) {
        var found = draws.find(function(d){ return d.id === drawId; });
        if (found) {
          setSelectedDraw(found);
          setPage("shop");
        }
      }
    } catch(e) {}
  }, [draws]);

  useEffect(function() {
    // Comptage des clics sur les liens influenceurs (?ref=CODE).
    try {
      var _p = new URLSearchParams(window.location.search);
      var _ref = (_p.get("ref") || "").trim();
      if (!_ref) return;
      var _key = "olawin_click_" + _ref.toUpperCase();
      var _unique = false;
      try { if (!localStorage.getItem(_key)) { _unique = true; localStorage.setItem(_key, "1"); } } catch (e) { _unique = true; }
      fetch("/api/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({ ref: _ref, unique: _unique })
      }).catch(function(){});
    } catch (e) {}
  }, []);

  useEffect(function() {
    try {
      var _pp = new URLSearchParams(window.location.search);
      if (_pp.get("paid") === "success") {
        var _po = _pp.get("order") || "";
        if (_po) setLastOrderNumber(_po);
        setPage("success");
      }
    } catch(e){}
  }, []);
  useEffect(function() {
    getDoc(doc(db,"settings","hero")).then(function(snap) {
      if (snap.exists()) setHeroConfig(snap.data());
    }).catch(function(err) { console.error("Hero load error:", err); });
    getDoc(doc(db,"settings","social")).then(function(snap) {
      if (snap.exists()) setSocialConfig(snap.data());
    }).catch(function(err) { console.error("Social load error:", err); });
    getDoc(doc(db,"settings","content")).then(function(snap) {
      if (snap.exists()) setContentConfig(snap.data());
    }).catch(function(err) { console.error("Content load error:", err); });
    getDoc(doc(db,"settings","legal")).then(function(snap) {
      if (snap.exists()) setLegalConfig(snap.data());
    }).catch(function(err) { console.error("Legal load error:", err); });
  }, []);

  const now = Date.now();
  const isDrawnOrPast = function(d) {
    if (d.status === "drawn") return true;
    if (d.drawDate) {
      const dt = new Date(d.drawDate).getTime();
      if (!isNaN(dt) && dt < now) return true;
    }
    return false;
  };
  const isSoldOut = function(d) { return !!d.soldOut || (Number(d.totalTickets||0) > 0 && Number(d.soldTickets||0) >= Number(d.totalTickets||0)); };
  const activeDraws = draws.filter(function(d) { return d.status === "active" && !isDrawnOrPast(d); });
  const pastDraws = draws.filter(function(d) { return isDrawnOrPast(d); });
  const winners = draws.filter(function(d) { return d.winner && d.winner.name; });
  activeDraws.sort(function(a, b) {
    const sa = isSoldOut(a) ? 1 : 0;
    const sb = isSoldOut(b) ? 1 : 0;
    if (sa !== sb) return sa - sb;
    const ta = a.drawDate ? new Date(a.drawDate).getTime() : 0;
    const tb = b.drawDate ? new Date(b.drawDate).getTime() : 0;
    return tb - ta;
  });
  pastDraws.sort(function(a, b) {
    const ta = a.drawDate ? new Date(a.drawDate).getTime() : 0;
    const tb = b.drawDate ? new Date(b.drawDate).getTime() : 0;
    return tb - ta;
  });

  const activeDraw = selectedDraw;
  const remaining = activeDraw ? activeDraw.totalTickets - activeDraw.soldTickets : 0;
  const finalQty = selectedPack ? selectedPack.qty : (customQty !== "" ? Math.min(parseInt(customQty)||1, remaining) : qty);
  const discount = selectedPack ? selectedPack.discount : 0;
  const baseTotal = finalQty * (activeDraw ? activeDraw.ticketPrice : 0);
  const savings = Math.round(baseTotal * discount / 100);
  const total = baseTotal - savings;
  const pct = activeDraw ? Math.round((activeDraw.soldTickets / activeDraw.totalTickets) * 100) : 0;
  const formValid = form.firstName && form.lastName && form.email && form.phone && form.address && form.city && form.country;
  const featured = (function(){ if (activeDraws.length === 0) return null; const byDate = activeDraws.slice().sort(function(a,b){ return new Date(a.drawDate) - new Date(b.drawDate); }); const live = byDate.filter(function(d){ return !isSoldOut(d); }); return live.length > 0 ? live[0] : byDate[0]; })();
  const heroData = heroConfig && heroConfig.enabled ? heroConfig : featured;
  const localeMap = { en:"en-US", fr:"fr-FR", es:"es-ES" };
  const fmtDate = function(d) { return d ? new Date(d).toLocaleDateString(localeMap[lang],{day:"numeric",month:"short"}) : ""; };
  const fmtDateLong = function(d) { return d ? new Date(d).toLocaleDateString(localeMap[lang],{day:"numeric",month:"long",year:"numeric"}) : ""; };

  const goTo = function(p) {
    setPage(p);
    setMenuOpen(false);
    setTimeout(function() { if (topRef.current) topRef.current.scrollIntoView({behavior:"smooth"}); }, 50);
  };

  const scrollToDraws = function() {
    setPage("home");
    setMenuOpen(false);
    setTimeout(function() {
      if (drawsRef.current) {
        drawsRef.current.scrollIntoView({behavior:"smooth", block:"start"});
      } else if (topRef.current) {
        topRef.current.scrollIntoView({behavior:"smooth"});
      }
    }, 100);
  };

  const handlePay = async function() {
    if (!formValid || !activeDraw) return;
    if (!allQuizOk) { setQuizError([!quizOk[0],!quizOk[1],!quizOk[2]]); return; }
    setPaying(true);
    try {
      const checkoutRes = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drawId: activeDraw.id,
          drawTitle: activeDraw.title,
          drawLocation: activeDraw.location,
          drawCountry: activeDraw.country,
          drawDate: activeDraw.drawDate,
          tickets: finalQty,
          unitPrice: activeDraw.ticketPrice,
          currency: activeDraw.currency || "gbp",
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email.toLowerCase().trim(),
          phoneCode: form.phoneCode,
          phone: form.phone,
          address: form.address,
          zip: form.zip,
          city: form.city,
          country: form.country,
          discount: discount,
          ref: (function(){ try{ var _p=new URLSearchParams(window.location.search); var _r=_p.get("ref")||localStorage.getItem("olawin_ref")||""; if(_r){ localStorage.setItem("olawin_ref", _r); } return _r; }catch(e){ return ""; } })(),
          pack: selectedPack ? selectedPack.qty : null
        })
      });
      const checkoutData = await checkoutRes.json();
      if (!checkoutData.url) { throw new Error(checkoutData.error || "No checkout URL"); }
      try { localStorage.setItem("olawin_pending_order", JSON.stringify({ orderNumber: checkoutData.orderNumber, drawId: activeDraw.id, qty: finalQty, amount: total })); } catch(e) {}
      try { localStorage.setItem("olawin_client_info", JSON.stringify({ firstName: form.firstName, lastName: form.lastName, email: form.email, phoneCode: form.phoneCode, phone: form.phone, address: form.address, zip: form.zip, city: form.city, country: form.country })); } catch (e) {}
      window.location.href = checkoutData.url;
      return;
    } catch(err) { console.error("Checkout error:", err); setPaying(false); alert("Erreur, veuillez réessayer."); return; }
    setPaying(true);
    if (!stripeUrl) { alert(t.confirm.bookingError || "Lien de paiement indisponible pour cette quantité. Contactez-nous."); return; }
    setPaying(true);
    var orderNumber = genOrderNumber();
    try { localStorage.setItem("olawin_pending_order", JSON.stringify({ orderNumber: orderNumber, drawId: activeDraw.id, drawTitle: activeDraw.title, drawLocation: activeDraw.location, drawCountry: activeDraw.country, drawDate: activeDraw.drawDate, firstName: form.firstName, lastName: form.lastName, email: form.email.toLowerCase().trim(), phoneCode: form.phoneCode, phone: form.phone, address: form.address, zip: form.zip, city: form.city, country: form.country, qty: finalQty, amount: total, discount: discount, pack: selectedPack ? selectedPack.qty : null, createdAt: Date.now() })); } catch(e) {}
    try { localStorage.setItem("olawin_client_info", JSON.stringify({ firstName: form.firstName, lastName: form.lastName, email: form.email, phoneCode: form.phoneCode, phone: form.phone, address: form.address, zip: form.zip, city: form.city, country: form.country })); } catch (e) {}
    var sep = stripeUrl.indexOf("?") >= 0 ? "&" : "?";
    var redirectUrl = stripeUrl + sep + "client_reference_id=" + encodeURIComponent(orderNumber) + "&prefilled_email=" + encodeURIComponent(form.email.toLowerCase().trim());
    window.location.href = redirectUrl;
    return;
    setPaying(true);
   const startNum = (activeDraw.soldTickets || 0) + 1;
    const nums = [];
    for (var qi = 0; qi < finalQty; qi++) { nums.push(startNum + qi); }
    const orderNumber_legacy = genOrderNumber();
    try {
      await addDoc(collection(db,"orders"), {
        orderNumber: orderNumber,
        drawId: activeDraw.id, drawTitle: activeDraw.title,
        firstName: form.firstName, lastName: form.lastName, email: form.email.toLowerCase().trim(),
        phone: form.phoneCode + " " + form.phone,
        address: form.address + ", " + form.zip + " " + form.city + ", " + form.country,
        tickets: finalQty, ticketNums: nums, amount: total,
        discount: discount, pack: selectedPack ? selectedPack.qty : null,
        status: "paid", createdAt: serverTimestamp()
    });
    try { localStorage.setItem("olawin_client_info", JSON.stringify({ firstName: form.firstName, lastName: form.lastName, email: form.email, phoneCode: form.phoneCode, phone: form.phone, address: form.address, zip: form.zip, city: form.city, country: form.country })); } catch (e) {}
    await updateDoc(doc(db,"draws",activeDraw.id), { soldTickets: increment(finalQty) });
      await Promise.allSettled([
        sendTicketConfirmation({ firstName: form.firstName, lastName: form.lastName, email: form.email, drawTitle: activeDraw.title, drawLocation: activeDraw.location, drawCountry: activeDraw.country, drawDate: activeDraw.drawDate, ticketNums: nums, qty: finalQty, total: total, discount: discount, pack: selectedPack ? selectedPack.qty : null, orderNumber: orderNumber }),
        sendAdminNotification({ firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phoneCode + " " + form.phone, address: form.address + ", " + form.zip + " " + form.city + ", " + form.country, drawTitle: activeDraw.title, drawLocation: activeDraw.location, drawCountry: activeDraw.country, ticketNums: nums, qty: finalQty, total: total, pack: selectedPack ? selectedPack.qty : null, orderId: orderNumber })
      ]);
      setLastOrderNumber(orderNumber);
      setPaying(false);
      goTo("success");
    } catch (err) {
      console.error("Firebase error:", err);
      setPaying(false);
      alert(t.confirm.bookingError);
    }
  };

  const handleSearch = async function() {
    if (!searchEmail || !searchOrder) return;
    setSearching(true);
    setSearchError(false);
    setFoundOrders(null);
    try {
      const r = await fetch("/api/search-orders", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ email: searchEmail, order: searchOrder }) });
      const d = await r.json();
      const matches = (d && d.orders) ? d.orders : [];
      if (matches.length === 0) {
        setSearchError(true);
        setFoundOrders(null);
      } else {
        setFoundOrders(matches);
        setSearchError(false);
      }
      setSearching(false);
    } catch (err) {
      console.error("Search error:", err);
      setSearchError(true);
      setSearching(false);
    }
  };

  const resetSearch = function() {
    setSearchEmail("");
    setSearchOrder("");
    setFoundOrders(null);
    setSearchError(false);
  };

const CSS = "@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Playfair+Display:ital,wght@0,300;0,400;1,300&family=DM+Sans:wght@300;400;500;600&family=Montserrat:wght@400;500;600;700&display=swap');*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}html{scroll-behavior:smooth;}body{background:" + C_BG + ";color:#1A1A1A;overflow-x:hidden;}input:focus,textarea:focus,select:focus{outline:none;}::-webkit-scrollbar{width:3px;background:" + C_BG + ";}::-webkit-scrollbar-thumb{background:rgba(0,0,0,0.15);border-radius:4px;}@keyframes pulse{0%,100%{opacity:.3;}50%{opacity:1;}}@keyframes spin{to{transform:rotate(360deg);}}@keyframes bounceDown{0%,100%{transform:translateY(0);}50%{transform:translateY(8px);}}@keyframes wapulse{0%,100%{box-shadow:0 8px 24px rgba(37,211,102,0.4), 0 4px 12px rgba(0,0,0,0.15);}50%{box-shadow:0 8px 24px rgba(37,211,102,0.7), 0 0 0 8px rgba(37,211,102,0.2);}}.nav-link{color:rgba(0,0,0,0.42);font-size:11px;letter-spacing:2px;font-family:'DM Sans',sans-serif;cursor:pointer;background:none;border:none;padding:0;text-transform:uppercase;}.nav-link:hover{color:#000;}.qty-btn{transition:all 0.18s;border:2px solid #1A1A1A;background:transparent;color:#1A1A1A;border-radius:10px;cursor:pointer;font-family:'Playfair Display',serif;}.qty-btn.active{border:2px solid #1A1A1A;background:#1A1A1A;color:#fff;}.cta-dark{background:#1A1A1A;color:#E8E4DC;border:none;border-radius:12px;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:600;letter-spacing:2.5px;}.cta-dark:disabled{background:rgba(0,0,0,0.1);color:rgba(0,0,0,0.25);cursor:not-allowed;}";
  const SOLD_LABEL = { en:"SOLD", fr:"VENDUS", es:"VENDIDOS" }[lang];

  const updateForm = function(field, value) { setForm(Object.assign({}, form, { [field]: value })); };

  const steps = (contentConfig && contentConfig.steps && contentConfig.steps[lang] && contentConfig.steps[lang].length > 0) ? contentConfig.steps[lang] : t.steps;
  const faqItems = (contentConfig && contentConfig.faq && contentConfig.faq[lang] && contentConfig.faq[lang].length > 0) ? contentConfig.faq[lang] : t.faq.items;
  const footerCopyright = (contentConfig && contentConfig.footer && contentConfig.footer.copyright) ? contentConfig.footer.copyright : t.footer.copyright;
const footerContactEmail = (contentConfig && contentConfig.footer && contentConfig.footer.contactEmail) ? contentConfig.footer.contactEmail : "contact@olawin.org";
  const navShowIG = socialConfig && socialConfig.instagram && socialConfig.instagram.enabled && socialConfig.instagram.username;
  const navIgUrl = navShowIG ? "https://instagram.com/" + socialConfig.instagram.username.replace(/^@/, "") : "";

  const comingSoonBypass = (function(){
    try {
      var params = new URLSearchParams(window.location.search);
      var p = params.get("preview");
      if (p === "olawin2026") { localStorage.setItem("olawin_preview", "olawin2026"); return true; }
      if (p === "reset") { localStorage.removeItem("olawin_preview"); return false; }
      return localStorage.getItem("olawin_preview") === "olawin2026";
    } catch(e) { return false; }
  })();

const comingSoonContent = true ? null : (    <div style={{position:"fixed",inset:0,zIndex:9999,background:"rgba(20,20,20,0.55)",backdropFilter:"blur(14px)",WebkitBackdropFilter:"blur(14px)",display:"flex",alignItems:"center",justifyContent:"center",padding:"24px"}}>
      <div style={{maxWidth:"460px",width:"100%",background:"#E8E4DC",borderRadius:"22px",padding:isMobile?"36px 24px":"48px 40px",textAlign:"center",boxShadow:"0 30px 80px rgba(0,0,0,0.4)",border:"1px solid rgba(0,0,0,0.08)"}}>
        <OlawinLogo size={isMobile?42:52}></OlawinLogo>
<div style={{display:"flex",justifyContent:"center",gap:"6px",marginTop:"20px",marginBottom:"14px"}}>
          {[{code:"fr",label:"FR"},{code:"en",label:"EN"},{code:"es",label:"ES"}].map(function(l){ return (
            <button key={l.code} onClick={function(){ setLang(l.code); try{ localStorage.setItem("olawin_lang", l.code); }catch(e){} }} style={{background:lang===l.code?"#1A1A1A":"transparent",color:lang===l.code?"#E8E4DC":"rgba(0,0,0,0.5)",border:"1px solid rgba(0,0,0,0.15)",borderRadius:"20px",padding:"4px 12px",fontSize:"10px",letterSpacing:"1.5px",fontFamily:"DM Sans, sans-serif",fontWeight:600,cursor:"pointer"}}>{l.label}</button>
          ); })}
        </div>
        <div style={{fontSize:"10px",letterSpacing:"4px",color:"rgba(0,0,0,0.4)",marginBottom:"10px",fontFamily:"DM Sans, sans-serif"}}>{lang==="fr"?"BIENTÔT DISPONIBLE":lang==="es"?"PRÓXIMAMENTE":"COMING SOON"}</div>        <h2 style={{fontSize:isMobile?"clamp(28px,7vw,36px)":"clamp(32px,4vw,42px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",lineHeight:1,marginBottom:"18px",color:"#1A1A1A"}}>{lang==="fr"?"GAGNEZ VOS PLUS BEAUX VOYAGES":lang==="es"?"GANE SUS MEJORES VIAJES":"WIN YOUR MOST BEAUTIFUL JOURNEYS"}</h2>
        <p style={{fontSize:"14px",fontFamily:"Playfair Display, serif",fontStyle:"italic",color:"rgba(0,0,0,0.55)",lineHeight:"1.7",marginBottom:"28px"}}>{lang==="fr"?"Le site sera bientôt disponible. Restez connectés pour ne rien manquer du lancement.":lang==="es"?"El sitio estará disponible pronto. Manténgase conectado para no perderse el lanzamiento.":"The site will be available soon. Stay connected so you don't miss the launch."}</p>
        <div style={{display:"flex",flexDirection:"column",gap:"12px",alignItems:"center"}}>
          <a href="https://instagram.com/olawin.official" target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:"10px",background:"#1A1A1A",color:"#E8E4DC",textDecoration:"none",padding:"14px 28px",borderRadius:"12px",fontSize:"12px",fontFamily:"DM Sans, sans-serif",fontWeight:600,letterSpacing:"2.5px",minWidth:"220px"}}>
            <InstagramIcon size={18}></InstagramIcon>
            <span>{lang==="fr"?"SUIVEZ-NOUS":lang==="es"?"SÍGANOS":"FOLLOW US"}</span>
          </a>
          <div style={{fontSize:"11px",color:"rgba(0,0,0,0.4)",fontFamily:"DM Sans, sans-serif",letterSpacing:"1px"}}>@olawin.official</div>
        </div>
      </div>
    </div>
  );

  const navContent = (
    <nav style={{position:"sticky",top:0,zIndex:100,background:"rgba(216,212,206,0.96)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(0,0,0,0.09)",height:"64px",padding:isMobile?"0 16px":"0 48px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <div style={{display:"flex",alignItems:"center",gap:isMobile?"10px":"20px"}}>
        <button onClick={function(){ goTo("home"); }} style={{background:"none",border:"none",cursor:"pointer"}}>
          <OlawinLogo size={isMobile?26:34}></OlawinLogo>
        </button>
        <span style={{fontSize:isMobile?"7.5px":"9px",letterSpacing:"1.5px",color:"rgba(0,0,0,0.5)",fontFamily:"DM Sans, sans-serif",textTransform:"uppercase",whiteSpace:"nowrap"}}>{lang==="en"?"Lottery & prize draws":lang==="es"?"Lotería y sorteos":"Loterie & tirages"}</span>
        {!isMobile ? (
          <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
            <div style={{width:"1px",height:"28px",background:"rgba(0,0,0,0.15)"}}></div>
            <span style={{fontSize:"8px",letterSpacing:"2px",color:"rgba(0,0,0,0.4)",fontFamily:"DM Sans, sans-serif",lineHeight:"1.3",textAlign:"right",whiteSpace:"nowrap"}}>{t.partner}</span>
            <img src={PARTNER_LOGO} alt="Private Honors" style={{height:"24px",width:"auto",objectFit:"contain"}}></img>
          </div>
        ) : null}
      </div>
      {!isMobile ? (
        <div style={{display:"flex",alignItems:"center",gap:"20px"}}>
          <button className="nav-link" onClick={function(){ scrollToDraws(); }}>{t.nav.draws}</button>
          <button className="nav-link" onClick={function(){ goTo("mytickets"); }}>{t.nav.myTickets}</button>
<button className="nav-link" onClick={function(){ goTo("parrainage"); }}>{lang==="en"?"REFERRAL":lang==="es"?"PADRINAZGO":"PARRAINAGE"}</button>
<button className="nav-link" onClick={function(){ goTo("faq"); }}>{t.nav.faq}</button>          <button className="nav-link" onClick={function(){ goTo("legal"); }}>{t.nav.legal}</button>
<LangSwitcher lang={lang} setLang={setLang} isMobile={false}></LangSwitcher>
          {navShowIG ? <a href={navIgUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{display:"inline-flex",alignItems:"center",padding:"4px",borderRadius:"50%",transition:"opacity 0.2s"}} onMouseEnter={function(e){e.currentTarget.style.opacity="0.6";}} onMouseLeave={function(e){e.currentTarget.style.opacity="1";}}><InstagramIcon size={20}></InstagramIcon></a> : null}
          <button onClick={scrollToDraws} className="cta-dark" style={{padding:"10px 22px",fontSize:"11px",borderRadius:"8px"}}>{t.nav.buy}</button>
        </div>
      ) : (
<div style={{display:"flex",alignItems:"center",gap:"10px"}}>
          {navShowIG ? <a href={navIgUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{display:"inline-flex",alignItems:"center",padding:"4px"}}><InstagramIcon size={22}></InstagramIcon></a> : null}
          <LangSwitcher lang={lang} setLang={setLang} isMobile={true}></LangSwitcher>
          <button onClick={function(){ setMenuOpen(!menuOpen); }} style={{background:"none",border:"none",cursor:"pointer",padding:"8px",display:"flex",flexDirection:"column",gap:"4px"}}>
            <span style={{width:"22px",height:"2px",background:"#1A1A1A",borderRadius:"2px",transition:"all 0.2s"}}></span>
            <span style={{width:"22px",height:"2px",background:"#1A1A1A",borderRadius:"2px",transition:"all 0.2s"}}></span>
            <span style={{width:"22px",height:"2px",background:"#1A1A1A",borderRadius:"2px",transition:"all 0.2s"}}></span>
          </button>
        </div>
      )}
      {isMobile && menuOpen ? (
        <div style={{position:"absolute",top:"64px",left:0,right:0,background:"rgba(216,212,206,0.98)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(0,0,0,0.09)",padding:"24px 20px",display:"flex",flexDirection:"column",gap:"20px"}}>
          <button className="nav-link" onClick={function(){ goTo("home"); }} style={{textAlign:"left",fontSize:"14px",padding:"8px 0"}}>{t.nav.draws}</button>
<button className="nav-link" onClick={function(){ goTo("mytickets"); }} style={{textAlign:"left",fontSize:"14px",padding:"8px 0"}}>{t.nav.myTickets}</button>
<button className="nav-link" onClick={function(){ goTo("parrainage"); }} style={{textAlign:"left",fontSize:"14px",padding:"8px 0"}}>{lang==="en"?"REFERRAL":lang==="es"?"PADRINAZGO":"PARRAINAGE"}</button>
          <button className="nav-link" onClick={function(){ goTo("faq"); }} style={{textAlign:"left",fontSize:"14px",padding:"8px 0"}}>{t.nav.faq}</button>
<button className="nav-link" onClick={function(){ goTo("legal"); }} style={{textAlign:"left",fontSize:"14px",padding:"8px 0"}}>{t.nav.legal}</button>          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"10px",padding:"12px 0",borderTop:"1px solid rgba(0,0,0,0.08)",borderBottom:"1px solid rgba(0,0,0,0.08)"}}>
            <span style={{fontSize:"9px",letterSpacing:"2px",color:"rgba(0,0,0,0.4)"}}>{t.partnerMobile}</span>
            <img src={PARTNER_LOGO} alt="Private Honors" style={{height:"18px",width:"auto",objectFit:"contain"}}></img>
          </div>
          <button onClick={scrollToDraws} className="cta-dark" style={{padding:"14px",fontSize:"12px",borderRadius:"10px",width:"100%"}}>{t.nav.buy}</button>
        </div>
      ) : null}
    </nav>
  );

  let pageContent = null;

  if (page === "home") {
    if (loading) {
      pageContent = (
        <div style={{minHeight:"60vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"20px"}}>
          <OlawinLogo size={40}></OlawinLogo>
          <div style={{width:"32px",height:"32px",border:"2px solid rgba(0,0,0,0.1)",borderTopColor:"#1A1A1A",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}></div>
          <p style={{fontSize:"12px",letterSpacing:"3px",color:"rgba(0,0,0,0.35)"}}>{t.loading}</p>
        </div>
      );
    } else if (activeDraws.length === 0) {
      pageContent = (
        <div>
          <div style={{minHeight:pastDraws.length>0?"56vh":"72vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"20px",textAlign:"center",padding:"60px 20px"}}>
            <OlawinLogo size={isMobile?54:66}></OlawinLogo>
            <span style={{marginTop:"6px",display:"inline-block",background:"#B08D57",color:"#ffffff",fontSize:"11px",letterSpacing:"3px",fontWeight:"700",padding:"6px 16px",borderRadius:"20px",fontFamily:"'DM Sans',sans-serif"}}>{lang==="en"?"COMING SOON":lang==="es"?"PRÓXIMAMENTE":"BIENTÔT"}</span>
            <h2 style={{fontSize:"clamp(30px,6vw,52px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",margin:0,color:"#1A1A1A",lineHeight:0.95}}>{lang==="en"?"A NEW DRAW IS COMING":lang==="es"?"UN NUEVO SORTEO LLEGA PRONTO":"UN NOUVEAU TIRAGE ARRIVE"}</h2>
            <p style={{fontSize:"16px",color:"rgba(0,0,0,0.55)",fontFamily:"'Playfair Display', serif",fontStyle:"italic",maxWidth:"460px",lineHeight:"1.6",margin:0}}>{lang==="en"?"Come back very soon — a new exceptional trip to win will be online shortly.":lang==="es"?"Vuelve muy pronto — un nuevo viaje excepcional para ganar estará disponible en breve.":"Reviens très vite — un nouveau voyage d'exception à gagner sera bientôt en ligne."}</p>
          </div>
          {pastDraws.length > 0 ? (
            <section style={{background:C_BG,padding:isMobile?"40px 20px":"60px 48px",borderTop:"1px solid rgba(0,0,0,0.06)"}}>
              <div style={{maxWidth:"1200px",margin:"0 auto"}}>
                <div style={{marginBottom:"24px"}}>
                  <div style={{fontSize:"9px",letterSpacing:"4px",color:"rgba(0,0,0,0.35)",marginBottom:"8px"}}>{t.section.past}</div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(auto-fill,minmax(320px,1fr))",gap:"16px"}}>
                  {pastDraws.map(function(draw) {
                    return <DrawCard key={draw.id} draw={draw} t={t} finished={true} onClick={function(){}}></DrawCard>;
                  })}
                </div>
              </div>
            </section>
          ) : null}
        </div>
      );
    } else {
      const heroEndDate = heroData && heroData.drawDate ? heroData.drawDate : (heroData && heroData.endDate ? heroData.endDate : null);
      const heroImg = heroData ? ((isMobile && heroData.imageMobile) ? heroData.imageMobile : heroData.image) : null;
      pageContent = (
        <div>
          <section style={{position:"relative",minHeight:isMobile?"calc(100dvh - 64px)":"calc(100vh - 64px)",overflow:"hidden",display:"flex",flexDirection:"column",justifyContent:"flex-end",paddingTop:isMobile?"16px":"28px"}}>
            <div style={{position:"absolute",inset:0,background:(heroData && heroData.gradient) || "#1A1A1A"}}></div>
            {heroData && heroData.video ? <video autoPlay muted loop playsInline preload="auto" poster={heroImg?optimg(heroImg, isMobile?900:1600):undefined} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",objectPosition:heroData.heroPosition||"center"}}><source src={heroData.video}></source></video> : (heroImg ? <img src={optimg(heroImg, isMobile?900:1600)} alt={heroData.location||"Olawin"} decoding="async" onError={function(e){ imgFallback(e, heroImg); }} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",objectPosition:(isMobile && heroData.imageMobile) ? (heroData.heroPositionMobile||"center") : (heroData.heroPosition||"center")}}></img> : null)}
            <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.92) 0%,rgba(0,0,0,0.5) 50%,rgba(0,0,0,0.15) 100%)"}}></div>
            <div style={{position:"relative",padding:isMobile?"0 20px 40px":"0 64px 72px",maxWidth:"900px"}}>
              {heroEndDate ? (
                <div style={{display:"inline-flex",alignItems:"center",gap:"8px",background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.25)",borderRadius:"100px",padding:"7px 16px",marginBottom:"16px"}}>
                  <span style={{width:"7px",height:"7px",borderRadius:"50%",background:"#ff4444",animation:"pulse 1.5s infinite"}}></span>
                  <span style={{fontSize:"11px",letterSpacing:"2px",color:"#ffffff",fontWeight:"700",textShadow:TEXT_SHADOW_STRONG}}>{t.hero.live} {fmtDate(heroEndDate)}</span>
                </div>
              ) : null}
              <div style={{fontSize:"12px",letterSpacing:"4px",color:"#ffffff",marginBottom:"10px",fontWeight:"700",textShadow:TEXT_SHADOW_STRONG}}>{lang==="en"?"FEATURED DRAW":lang==="es"?"SORTEO DESTACADO":"TIRAGE VEDETTE"}</div>
              <h1 style={{fontSize:isMobile?"clamp(26px,6.5vw,44px)":"clamp(44px,5vw,78px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:isMobile?"1px":"3px",lineHeight:0.95,color:"#FFFFFF",marginBottom:"14px",textShadow:TEXT_SHADOW_STRONG,overflowWrap:"break-word",wordBreak:"break-word",maxWidth:"100%"}}>
                {trd(heroData,"title") ? trd(heroData,"title").toUpperCase() : ""}
                {(function(){ var _t=(trd(heroData,"title")||"").toLowerCase(); var _l=trd(heroData,"location")||""; return (_l && _t.indexOf(_l.toLowerCase())===-1) ? <span key="loc"><br></br><span style={{color:"#ffffff",opacity:0.85}}>{_l.toUpperCase()}</span></span> : null; })()}
              </h1>
              <p style={{fontSize:isMobile?"15px":"17px",fontFamily:"Playfair Display, serif",fontStyle:"italic",color:"#ffffff",maxWidth:"480px",lineHeight:"1.6",marginBottom:"16px",textShadow:TEXT_SHADOW_STRONG,opacity:0.95,display:"-webkit-box",WebkitLineClamp:isMobile?4:3,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{trd(heroData,"description")}</p>
              {heroEndDate ? (
                <div style={{marginBottom:"16px",padding:"10px 16px",background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:"12px",display:"inline-block"}}>
                  <Countdown endDate={heroEndDate} t={t} compact={false}></Countdown>
                </div>
              ) : null}
              <div style={{display:"flex",alignItems:isMobile?"stretch":"center",gap:"16px",flexWrap:"wrap",flexDirection:isMobile?"column":"row"}}>
                {featured ? ((featured.soldOut || (featured.soldTickets >= featured.totalTickets)) ? <div style={{background:"#C0392B",color:"#ffffff",padding:"16px 40px",fontSize:"20px",fontWeight:"900",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",borderRadius:"6px",width:isMobile?"100%":"auto",textAlign:"center",border:"2px solid rgba(255,255,255,0.9)",boxShadow:"0 10px 30px rgba(192,57,43,0.5)"}}>{lang==="fr"?"COMPLET — TIRAGE FERMÉ":lang==="es"?"AGOTADO":"SOLD OUT"}</div> : <button onClick={function(){ setSelectedDraw(featured); goTo("shop"); }} className="cta-dark" style={{background:"#FFFFFF",color:"#1A1A1A",padding:"16px 32px",fontSize:"14px",width:isMobile?"100%":"auto",fontWeight:"800"}}>{t.hero.buyTicket} {featured.ticketPrice}£</button>) : null}
{featured ? <div style={{color:"#ffffff",fontSize:"13px",textAlign:isMobile?"center":"left",fontWeight:"700",textShadow:TEXT_SHADOW_STRONG}}>{featured.totalTickets} {t.hero.ticketsWord}</div> : null}
</div>
<div style={{marginTop:"16px",fontSize:"12px",color:"rgba(255,255,255,0.85)",fontWeight:"600",textShadow:TEXT_SHADOW_STRONG,display:"flex",alignItems:"center",gap:"8px",flexWrap:"wrap",justifyContent:isMobile?"center":"flex-start"}}><span>🔒 {lang==="en"?"Secure payment":lang==="es"?"Pago seguro":"Paiement sécurisé"}</span><span style={{opacity:0.6}}>·</span><span>Visa · Mastercard · Stripe</span></div>
</div>
{activeDraws.length > 1 && !isMobile ? <div onClick={scrollToDraws} style={{position:"absolute",bottom:"28px",left:"50%",transform:"translateX(-50%)",cursor:"pointer",fontSize:"12px",letterSpacing:"2px",color:"#ffffff",fontWeight:"700",textShadow:TEXT_SHADOW_STRONG,zIndex:5,textAlign:"center"}}>↓ {t.section.allDraws}<span style={{display:"block",marginTop:"4px",fontSize:"20px",animation:"bounceDown 1.6s ease-in-out infinite"}}>⌄</span></div> : null}
          </section>

          {activeDraws.length > 0 ? (
            <section ref={drawsRef} style={{background:C_BG,padding:isMobile?"48px 20px":"80px 48px",scrollMarginTop:"80px"}}>
              <div style={{maxWidth:"1200px",margin:"0 auto"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:"32px",flexWrap:"wrap",gap:"12px"}}>
                  <div>
                    <div style={{fontSize:"9px",letterSpacing:"4px",color:"rgba(0,0,0,0.35)",marginBottom:"8px"}}>{t.section.upcoming}</div>
                    <h2 style={{fontSize:isMobile?"clamp(32px,8vw,42px)":"clamp(36px,5vw,60px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",lineHeight:0.95}}>{t.section.allDraws}</h2>
                  </div>
                  <div style={{fontSize:"12px",color:"rgba(0,0,0,0.4)"}}>{activeDraws.length} {t.section.activeDraws}</div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":(activeDraws.length<=2?"repeat(2,1fr)":"repeat(3,1fr)"),gap:"16px"}}>
                  {activeDraws.map(function(draw) {
                    return <DrawCard key={draw.id} draw={draw} t={t} lang={lang} onFreeEntry={function(){ setShowFreePost(true); }} onClick={function(){ setSelectedDraw(draw); goTo("shop"); }}></DrawCard>;
                  })}
                </div>
              </div>
            </section>
          ) : null}

          {pastDraws.length > 0 ? (
            <section style={{background:C_BG,padding:isMobile?"40px 20px":"60px 48px",borderTop:"1px solid rgba(0,0,0,0.06)"}}>
              <div style={{maxWidth:"1200px",margin:"0 auto"}}>
                <div style={{marginBottom:"24px"}}>
                  <div style={{fontSize:"9px",letterSpacing:"4px",color:"rgba(0,0,0,0.35)",marginBottom:"8px"}}>{t.section.past}</div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(auto-fill,minmax(320px,1fr))",gap:"16px"}}>
                  {pastDraws.map(function(draw) {
                    return <DrawCard key={draw.id} draw={draw} t={t} finished={true} onClick={function(){}}></DrawCard>;
                  })}
                </div>
              </div>
            </section>
          ) : null}

          <section style={{borderTop:"1px solid rgba(0,0,0,0.09)",borderBottom:"1px solid rgba(0,0,0,0.09)",padding:isMobile?"32px 0":"40px 0",display:"grid",gridTemplateColumns:"repeat(3,1fr)",background:"rgba(0,0,0,0.02)"}}>
{[
          { val: String(activeDraws.length), lbl: t.stats.active },
          { val: "100+", lbl: t.stats.countries },
         { val: (
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:isMobile?"7px":"9px"}}>
              <svg width={isMobile?"26":"32"} height={isMobile?"26":"32"} viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18.5" fill="none" stroke="#1a1a1a" strokeWidth="1.8"></circle>
                <g transform="translate(8,8)" stroke="#1a1a1a" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"></path>
                  <path d="m18 2 4 4-4 4"></path>
                  <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"></path>
                  <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"></path>
                  <path d="m18 14 4 4-4 4"></path>
                </g>
              </svg>
              <span style={{fontFamily:"'Arial Black',Helvetica,sans-serif",fontWeight:"800",fontSize:isMobile?"15px":"19px",letterSpacing:"-0.5px",color:"#1a1a1a",whiteSpace:"nowrap"}}>randomdraws.com</span>
            </div>
          ), lbl: (lang==="en"?"CERTIFIED BY":lang==="es"?"CERTIFICADOS POR":"CERTIFIÉS PAR") }
        ].map(function(s, i) {
          return (
                <div key={i} style={{textAlign:"center",padding:isMobile?"16px 12px":"0 24px"}}>
                  <div style={{fontSize:isMobile?"clamp(22px,6vw,28px)":"clamp(28px,3.5vw,44px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px",marginBottom:"4px"}}>{s.val}</div>
                  <div style={{fontSize:"9px",letterSpacing:"2px",color:"rgba(0,0,0,0.35)"}}>{s.lbl}</div>
                </div>
              );
            })}
          </section>

          <section style={{background:"rgba(0,0,0,0.02)",borderBottom:"1px solid rgba(0,0,0,0.09)",padding:isMobile?"40px 20px 52px":"48px 24px 64px"}}>
            <div style={{maxWidth:"760px",margin:"0 auto",background:"#ffffff",border:"1px solid rgba(176,141,87,0.35)",borderRadius:"20px",boxShadow:"0 14px 40px rgba(0,0,0,0.06)",overflow:"hidden"}}>
              <div style={{display:"flex",alignItems:"center",gap:"14px",padding:isMobile?"20px 22px":"22px 30px",borderBottom:"1px solid rgba(0,0,0,0.07)",background:"linear-gradient(180deg,#FBF9F5,#ffffff)"}}>
                <div style={{width:"52px",height:"52px",borderRadius:"50%",border:"2px solid #B08D57",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#B08D57" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"></path><path d="M9 12l2 2 4-4"></path></svg>
                </div>
                <div>
                  <div style={{fontSize:"11px",letterSpacing:"3px",color:"#B08D57",fontWeight:"700",textTransform:"uppercase"}}>{lang==="en"?"Proof of transparency":lang==="es"?"Prueba de transparencia":"Preuve de transparence"}</div>
                  <div style={{fontFamily:"Bebas Neue, sans-serif",fontSize:isMobile?"23px":"27px",letterSpacing:"1px",lineHeight:1,marginTop:"3px"}}>{lang==="en"?"Our draws are certified & verifiable":lang==="es"?"Nuestros sorteos son certificados y verificables":"Nos tirages sont certifiés & vérifiables"}</div>
                </div>
              </div>
              <div style={{padding:isMobile?"24px 22px 28px":"26px 30px 30px"}}>
                <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:"16px 30px",marginBottom:"26px"}}>
                  <div><div style={{fontFamily:"Playfair Display, serif",fontStyle:"italic",fontSize:"15px",color:"rgba(0,0,0,0.5)",marginBottom:"2px"}}>{lang==="en"?"Draw":lang==="es"?"Sorteo":"Tirage"}</div><div style={{fontSize:"16px",fontWeight:"600"}}>La destination de ton choix</div></div>
                  <div><div style={{fontFamily:"Playfair Display, serif",fontStyle:"italic",fontSize:"15px",color:"rgba(0,0,0,0.5)",marginBottom:"2px"}}>{lang==="en"?"Certifying body":lang==="es"?"Organismo":"Organisme"}</div><div style={{fontSize:"16px",fontWeight:"600"}}>randomdraws.com&trade; &middot; TPAL</div></div>
                  <div><div style={{fontFamily:"Playfair Display, serif",fontStyle:"italic",fontSize:"15px",color:"rgba(0,0,0,0.5)",marginBottom:"2px"}}>{lang==="en"?"Draw date":lang==="es"?"Fecha del sorteo":"Date du tirage"}</div><div style={{fontSize:"16px",fontWeight:"600"}}>31/08/2026 &mdash; 17:28 (Paris)</div></div>
                  <div><div style={{fontFamily:"Playfair Display, serif",fontStyle:"italic",fontSize:"15px",color:"rgba(0,0,0,0.5)",marginBottom:"2px"}}>{lang==="en"?"Certificate no.":lang==="es"?"N.&ordm; de certificado":"N&deg; de certificat"}</div><div style={{fontSize:"16px",fontWeight:"600",letterSpacing:"1px"}}>C80BD1F5C393</div></div>
                </div>
                <a href="/randomdrawscertificateC80BD1F5C393_1.pdf" target="_blank" rel="noopener noreferrer" style={{display:"block",textAlign:"center",textDecoration:"none",padding:"15px 20px",borderRadius:"11px",fontSize:"12px",fontWeight:"700",letterSpacing:"1.5px",textTransform:"uppercase",background:"#1A1A1A",color:"#ffffff"}}>&#128196; {lang==="en"?"View the certificate":lang==="es"?"Ver el certificado":"Voir le certificat"}</a>
                <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",marginTop:"18px",fontSize:"12px",color:"rgba(0,0,0,0.45)",textAlign:"center",lineHeight:"1.5"}}>{lang==="en"?"Every draw is performed by randomdraws.com, an independent body. 100% random, verifiable by anyone.":lang==="es"?"Cada sorteo se realiza con randomdraws.com, un organismo independiente. 100% aleatorio, verificable por todos.":"Chaque tirage est réalisé par randomdraws.com, un organisme indépendant. 100% aléatoire, vérifiable par tous."}</div>
              </div>
            </div>
          </section>

          <section style={{padding:isMobile?"64px 20px":"100px 48px"}}>
            <div style={{maxWidth:"1100px",margin:"0 auto"}}>
              <div style={{textAlign:"center",marginBottom:isMobile?"40px":"64px"}}>
                <div style={{fontSize:"9px",letterSpacing:"4px",color:"rgba(0,0,0,0.35)",marginBottom:"12px"}}>{t.section.process}</div>
                <h2 style={{fontSize:isMobile?"clamp(28px,7vw,38px)":"clamp(36px,5vw,60px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"4px"}}>{t.section.howItWorks}</h2>
              </div>
              <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(4,1fr)",gap:"16px"}}>
                {steps.map(function(s, i) {
                  var stepIcons = ["🎯","💳","📩","🏆"];
                  return (
                    <div key={i} style={{padding:isMobile?"26px 22px":"32px 26px",background:"#ffffff",border:"1px solid rgba(0,0,0,0.08)",borderRadius:"16px",boxShadow:"0 8px 24px rgba(0,0,0,0.04)"}}>
                      <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"16px"}}>
                        <div style={{width:"46px",height:"46px",borderRadius:"13px",background:"#1A1A1A",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"22px",flexShrink:0}}>{stepIcons[i]||"•"}</div>
                        <div style={{fontSize:"44px",fontFamily:"Bebas Neue, sans-serif",color:"rgba(0,0,0,0.13)",lineHeight:1}}>0{i+1}</div>
                      </div>
                      <div style={{fontSize:"19px",fontFamily:"Playfair Display, serif",marginBottom:"8px",color:"#1A1A1A"}}>{s.title}</div>
                      <div style={{fontSize:"13px",color:"rgba(0,0,0,0.55)",lineHeight:"1.65"}}>{s.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section style={{padding:isMobile?"56px 20px":"100px 32px",textAlign:"center",borderTop:"1px solid rgba(0,0,0,0.09)"}}>
            <OlawinLogo size={isMobile?40:48}></OlawinLogo>
            <h2 style={{fontSize:isMobile?"clamp(36px,9vw,48px)":"clamp(36px,6vw,72px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"4px",margin:"24px 0 12px",lineHeight:0.95}}>{t.cta.tryLuck}</h2>
            <p style={{fontSize:"15px",fontFamily:"Playfair Display, serif",fontStyle:"italic",color:"rgba(0,0,0,0.45)",marginBottom:"32px"}}>{activeDraws.length} {t.cta.active}</p>
            <button onClick={scrollToDraws} className="cta-dark" style={{padding:isMobile?"16px 40px":"18px 60px",fontSize:"12px",width:isMobile?"100%":"auto",maxWidth:"400px"}}>{t.cta.viewDraws}</button>
          </section>
        </div>
      );
    }
  } else if (page === "shop") {
    if (!activeDraw) {
      pageContent = (
        <div style={{padding:"100px 20px",textAlign:"center"}}>
          {t.shop.notFound} <button onClick={function(){ goTo("home"); }} style={{textDecoration:"underline",background:"none",border:"none",cursor:"pointer"}}>{t.shop.returnHome}</button>
        </div>
      );
    } else {
      const isPast = isDrawnOrPast(activeDraw);
      pageContent = (
        <div>
          <div style={{position:"relative",height:isMobile?"200px":"300px",overflow:"hidden",background:activeDraw.gradient||"#1A1A1A"}}>
            {activeDraw.video ? <video autoPlay muted loop playsInline preload="auto" poster={activeDraw.image?optimg(activeDraw.image, isMobile?900:1200):undefined} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}><source src={activeDraw.video}></source></video> : (activeDraw.image ? <img src={optimg(activeDraw.image, isMobile?900:1200)} alt={activeDraw.location} decoding="async" onError={function(e){ imgFallback(e, activeDraw.image); }} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}></img> : null)}
            <div style={{position:"absolute",inset:0,background:"linear-gradient(to bottom,rgba(0,0,0,0.2) 0%,rgba(232,228,220,1) 100%)"}}></div>
            <div style={{position:"absolute",bottom:"20px",left:isMobile?"20px":"48px",right:"20px",display:"flex",alignItems:"center",gap:"10px",flexWrap:"wrap"}}>
              <div style={{background:"rgba(0,0,0,0.55)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:"20px",padding:"6px 14px",fontSize:"13px",letterSpacing:"2px",color:"#ffffff",fontWeight:"700",textShadow:TEXT_SHADOW_STRONG}}>{activeDraw.country} {trd(activeDraw,"location") ? trd(activeDraw,"location").toUpperCase() : ""}</div>
              <button onClick={function(){ goTo("home"); }} style={{background:"rgba(0,0,0,0.45)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.25)",borderRadius:"20px",padding:"6px 14px",color:"#ffffff",fontSize:"12px",cursor:"pointer",fontWeight:"600",textShadow:TEXT_SHADOW_STRONG}}>{t.shop.back}</button>
            </div>
          </div>
          <div style={{maxWidth:"1100px",margin:"0 auto",padding:isMobile?"32px 20px 60px":"40px 32px 60px"}}>
            <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"minmax(0,1fr) minmax(0,420px)",gap:isMobile?"32px":"64px",maxWidth:"100%"}}>
              <div>
                <h1 style={{fontSize:isMobile?"clamp(36px,9vw,48px)":"clamp(42px,5.5vw,72px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",lineHeight:0.95,marginBottom:"16px",color:"#1A1A1A",fontWeight:"900"}}>{trd(activeDraw,"title") ? trd(activeDraw,"title").toUpperCase() : ""}</h1>
                <div style={{fontSize:isMobile?"clamp(24px,6vw,32px)":"clamp(28px,3vw,40px)",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px",color:"#1A1A1A",marginBottom:"16px",fontWeight:"800"}}>{trd(activeDraw,"prize") ? trd(activeDraw,"prize").toUpperCase() : ""}</div>
                <div style={{display:"inline-flex",alignItems:"flex-start",gap:"8px",marginBottom:"24px",padding:"8px 12px",background:"rgba(176,141,87,0.08)",border:"1px solid rgba(176,141,87,0.35)",borderRadius:"10px",fontSize:"12px",color:"rgba(0,0,0,0.7)",lineHeight:"1.4",fontFamily:"'DM Sans',sans-serif"}}><span style={{fontSize:"13px"}}>🎁</span><span>{lang==="en"?"The value won can be used for another reward of your choice.":lang==="es"?"El valor ganado puede usarse para otra recompensa de tu elección.":"La valeur gagnée peut être utilisée pour une autre récompense de ton choix."}</span></div>
                <div style={{fontSize:"15px",color:"rgba(0,0,0,0.65)",lineHeight:"1.7",marginBottom:"24px"}}>{(trd(activeDraw,"description")||"").split("\n").map(function(ln,ix){ var tx=ln.trim(); if(!tx) return <div key={ix} style={{height:"8px"}}></div>; if(tx.charAt(0)==="•") return <div key={ix} style={{display:"flex",gap:"10px",alignItems:"flex-start",marginBottom:"6px"}}><span style={{color:"#B08D57",flexShrink:0,fontWeight:700}}>•</span><span style={{flex:1}}>{tx.slice(1).trim()}</span></div>; return <p key={ix} style={{margin:"0 0 10px"}}>{tx}</p>; })}</div>
                <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"24px",padding:"10px 14px",background:"rgba(0,0,0,0.04)",border:"1px solid rgba(0,0,0,0.08)",borderRadius:"10px",width:"fit-content"}}>
                  <span style={{fontSize:"10px",letterSpacing:"2px",color:"rgba(0,0,0,0.45)",fontFamily:"DM Sans, sans-serif",fontWeight:500,textTransform:"uppercase"}}>{lang==="fr"?"Avec":lang==="es"?"Con":"With"}</span>
                  <img src={PARTNER_LOGO} alt="Private Honors" style={{height:"22px",width:"auto",objectFit:"contain"}}></img>
                </div>
                {activeDraw.drawDate && !isPast ? (
                  <div style={{marginBottom:"24px",padding:"16px 20px",background:"#1A1A1A",borderRadius:"12px",display:"inline-block"}}>
                    <div style={{fontSize:"10px",letterSpacing:"2px",color:"rgba(255,255,255,0.5)",marginBottom:"6px"}}>{t.shop.drawDate}</div>
                    <Countdown endDate={activeDraw.drawDate} t={t} compact={false}></Countdown>
                  </div>
                ) : null}
                {!isPast ? (
                  <div style={{marginBottom:"8px"}}>
                    <button type="button" onClick={function(){ setShowFreePost(true); }} style={{display:"inline-flex",alignItems:"center",gap:"7px",background:"rgba(0,0,0,0.04)",border:"1px dashed rgba(0,0,0,0.22)",borderRadius:"10px",padding:"9px 14px",fontSize:"12px",color:"rgba(0,0,0,0.62)",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:600,lineHeight:1.3}}><span aria-hidden="true">✉️</span><span style={{textDecoration:"underline",textUnderlineOffset:"2px"}}>{lang==="en"?"Free entry — no purchase necessary":lang==="es"?"Participación gratuita — sin compra":"Participation gratuite — sans achat obligatoire"}</span></button>
                  </div>
                ) : null}
              </div>
              <div style={{position:isMobile?"static":"sticky",top:"84px",height:"fit-content"}}>
                <div style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"20px",padding:isMobile?"24px 20px":"36px",background:"rgba(0,0,0,0.02)",boxShadow:"0 32px 80px rgba(0,0,0,0.08)"}}>
                  {isPast ? (
                    <div style={{textAlign:"center",padding:"24px 0"}}>
                      <div style={{fontSize:"32px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"4px",color:"rgba(0,0,0,0.4)",marginBottom:"8px"}}>{t.finished}</div>
                      <div style={{fontSize:"13px",color:"rgba(0,0,0,0.4)"}}>{t.countdown.closed}</div>
                    </div>
                  ) : (
                    <div>
                      <div style={{fontSize:"9px",letterSpacing:"3px",color:"rgba(0,0,0,0.38)",marginBottom:"5px"}}>{t.shop.reserve}</div>
                      <div style={{fontSize:"28px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",marginBottom:"24px",color:"#1A1A1A",fontWeight:"900"}}>{activeDraw.ticketPrice}£ {t.shop.perTicket}</div>
                      <div style={{marginBottom:"20px"}}>
<div style={{fontSize:"13px",color:"rgba(0,0,0,0.55)",fontWeight:"600",marginBottom:"18px"}}>{activeDraw.totalTickets} {t.shop.tickets}</div><div style={{fontSize:"9px",letterSpacing:"2px",color:"rgba(0,0,0,0.38)",marginBottom:"10px"}}>{t.shop.individual}</div>                        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:"6px"}}>
                          {TICKET_OPTS.map(function(n) {
                            const cls = "qty-btn" + (qty===n && !selectedPack && customQty==="" ? " active" : "");
                            return <button key={n} onClick={function(){ setQty(n); setCustomQty(""); setSelectedPack(null); }} className={cls} style={{padding:isMobile?"14px 0":"11px 0",fontSize:isMobile?"18px":"16px",minHeight:"44px"}}>{n}</button>;
                          })}
                        </div>
                      </div>
                      <div style={{display:"flex",flexDirection:"column",gap:"8px",marginBottom:"20px"}}>
                        {PACKS.map(function(pack) {
                          const packBase = pack.qty * activeDraw.ticketPrice;
                          const packSave = Math.round(packBase * pack.discount / 100);
                          const packTotal = packBase - packSave;
                          const isActive = selectedPack && selectedPack.qty === pack.qty;
                          return (
                            <button key={pack.qty} onClick={function(){ setSelectedPack(isActive ? null : pack); setQty(0); setCustomQty(""); }} style={{border:"2px solid #1A1A1A",borderRadius:"12px",padding:"14px 16px",background:isActive?"#1A1A1A":"transparent",cursor:"pointer",textAlign:"left",color:isActive?"#fff":"#1A1A1A",fontFamily:"'DM Sans',sans-serif"}}>
                              <div style={{fontSize:"20px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px",marginBottom:"4px"}}>{pack.qty} {t.shop.tickets.toUpperCase()}</div>
<div style={{fontSize:"24px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px"}}>{packTotal}£ <span style={{fontSize:"11px",color:isActive?"rgba(255,255,255,0.5)":"rgba(0,0,0,0.4)"}}>-{pack.discount}%</span></div>
                              {activeDraw.totalTickets ? <div style={{fontSize:"11px",letterSpacing:"1px",marginTop:"5px",color:isActive?"rgba(255,255,255,0.75)":"rgba(0,0,0,0.55)",fontFamily:"'DM Sans',sans-serif",fontWeight:"600"}}>{"1/"+Math.round(activeDraw.totalTickets/pack.qty)+(lang==="en"?" chance":lang==="es"?" de posibilidad":" de chance")}</div> : null}                             </button>                          );
                        })}
                      </div>
                      <div style={{borderTop:"1px solid rgba(0,0,0,0.08)",paddingTop:"16px",marginBottom:"20px"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
                          <span style={{fontSize:"12px",color:"rgba(0,0,0,0.45)"}}>{t.shop.total}</span>
                          <span style={{fontSize:isMobile?"30px":"36px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px"}}>{total}£</span>
                        </div>
                      </div>
                      {(activeDraw && (activeDraw.soldOut || (activeDraw.soldTickets >= activeDraw.totalTickets))) ? <div style={{width:"100%",padding:"18px",textAlign:"center",background:"#C0392B",color:"#ffffff",borderRadius:"10px",fontFamily:"Bebas Neue, sans-serif",fontSize:"20px",fontWeight:"900",letterSpacing:"3px"}}>{lang==="fr"?"COMPLET — TIRAGE FERMÉ":lang==="es"?"AGOTADO":"SOLD OUT"}</div> : <button onClick={function(){ goTo("confirm"); }} className="cta-dark" style={{width:"100%",padding:"16px",fontSize:"12px"}}>{t.shop.continueBtn} {total}£</button>}
                      <div style={{marginTop:"14px",textAlign:"center",fontSize:"11px",color:"rgba(0,0,0,0.5)",fontWeight:"500",lineHeight:"1.6"}}>🔒 {lang==="en"?"Secure payment":lang==="es"?"Pago seguro":"Paiement sécurisé"} · Visa · Mastercard · Stripe</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
} else if (page === "influenceur") {
    pageContent = <InfluencerPage lang={lang} isMobile={isMobile} goTo={goTo}></InfluencerPage>;
  } else if (page === "parrainage") {
    pageContent = <ReferralPage t={t} lang={lang} isMobile={isMobile} goTo={goTo}></ReferralPage>;
  } else if (page === "confirm") {    pageContent = (
      <div style={{maxWidth:"580px",margin:"0 auto",padding:isMobile?"40px 20px":"60px 32px"}}>
        <button onClick={function(){ goTo("shop"); }} style={{background:"none",border:"none",color:"rgba(0,0,0,0.38)",cursor:"pointer",fontSize:"11px",letterSpacing:"2px",marginBottom:"32px"}}>{t.confirm.back}</button>
        <h2 style={{fontSize:isMobile?"32px":"40px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"3px",marginBottom:"28px"}}>{t.confirm.title}</h2>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"16px"}}>
          <div>
            <label style={LBL}>{t.confirm.firstName}</label>
            <input type="text" value={form.firstName} onChange={function(e){ updateForm("firstName", e.target.value); }} style={INP}></input>
          </div>
          <div>
            <label style={LBL}>{t.confirm.lastName}</label>
            <input type="text" value={form.lastName} onChange={function(e){ updateForm("lastName", e.target.value); }} style={INP}></input>
          </div>
        </div>
        <div style={{marginBottom:"12px"}}>
          <label style={LBL}>{t.confirm.email}</label>
          <input type="email" value={form.email} onChange={function(e){ updateForm("email", e.target.value); }} style={INP}></input>
        </div>
        <CheckoutBonus email={form.email} lang={lang}></CheckoutBonus>
        <div style={{marginBottom:"16px"}}>
          <label style={LBL}>{t.confirm.phone}</label>
          <div style={{display:"flex",gap:"8px"}}>
            <select value={form.phoneCode} onChange={function(e){ updateForm("phoneCode", e.target.value); }} style={Object.assign({}, INP, {width: isMobile?"140px":"180px", flexShrink: 0})}>
              {COUNTRY_CODES.map(function(c) {
                return <option key={c.code+c.name} value={c.code}>{c.code} {c.name}</option>;
              })}
            </select>
            <input type="tel" value={form.phone} onChange={function(e){ updateForm("phone", e.target.value); }} style={Object.assign({}, INP, {flex: 1})}></input>
          </div>
        </div>
        <div style={{marginBottom:"12px"}}>
          <label style={LBL}>{t.confirm.street}</label>
          <input type="text" value={form.address} onChange={function(e){ updateForm("address", e.target.value); }} style={INP}></input>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"110px 1fr",gap:"10px",marginBottom:"12px"}}>
          <div>
            <label style={LBL}>{t.confirm.zip}</label>
            <input type="text" value={form.zip} onChange={function(e){ updateForm("zip", e.target.value); }} style={INP}></input>
          </div>
          <div>
            <label style={LBL}>{t.confirm.city}</label>
            <input type="text" value={form.city} onChange={function(e){ updateForm("city", e.target.value); }} style={INP}></input>
          </div>
        </div>
        <div style={{marginBottom:"20px"}}>
          <label style={LBL}>{t.confirm.country}</label>
          <select value={form.country} onChange={function(e){ updateForm("country", e.target.value); }} style={INP}>
            <option value="">{t.confirm.countryPlaceholder}</option>
            {COUNTRIES.map(function(c) { return <option key={c} value={c}>{c}</option>; })}
          </select>
        </div>
        <div style={{marginBottom:"20px",padding:"18px",border:"1px solid rgba(0,0,0,0.12)",borderRadius:"14px",background:"rgba(0,0,0,0.02)"}}>
<div style={{fontSize:"10px",letterSpacing:"1px",textTransform:"uppercase",color:"#C0392B",fontFamily:"'DM Sans',sans-serif",fontWeight:600,marginBottom:"16px"}}>{lang==="fr"?"3 questions — réponses obligatoires":lang==="es"?"3 preguntas — respuestas obligatorias":"3 questions — answers required"}</div>
{[0,1,2].map(function(qi){ var Q=QUIZ[quizIdxs[qi]]; return (
<div key={qi} style={{marginBottom: qi<2?"20px":"0", paddingBottom: qi<2?"20px":"0", borderBottom: qi<2?"1px solid rgba(0,0,0,0.08)":"none"}}>
<div style={{fontSize:"13px",fontWeight:600,fontFamily:"'DM Sans',sans-serif",color:"#1A1A1A",marginBottom:"10px"}}>{(qi+1)+". "+Q.q[lang]}</div>
<div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
{Q.opts.map(function(opt,oi){ return (
<button key={oi} type="button" onClick={function(){ if(oi===Q.a){ setQuizOk(function(p){ var n=p.slice(); n[qi]=true; return n; }); setQuizError(function(p){ var n=p.slice(); n[qi]=false; return n; }); } else { setQuizOk(function(p){ var n=p.slice(); n[qi]=false; return n; }); setQuizError(function(p){ var n=p.slice(); n[qi]=true; return n; }); } }} style={{padding:"12px 14px",borderRadius:"10px",border:quizOk[qi]&&oi===Q.a?"2px solid #1A8A3A":"2px solid #1A1A1A",background:quizOk[qi]&&oi===Q.a?"#1A8A3A":"transparent",color:quizOk[qi]&&oi===Q.a?"#fff":"#1A1A1A",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:"13px",textAlign:"left"}}>{opt[lang]}</button>
); })}
</div>
{quizError[qi] ? <div style={{marginTop:"8px",fontSize:"12px",color:"#C0392B",fontFamily:"'DM Sans',sans-serif"}}>{lang==="fr"?"Mauvaise réponse, réessayez.":lang==="es"?"Respuesta incorrecta, inténtalo de nuevo.":"Wrong answer, try again."}</div> : null}
{quizOk[qi] ? <div style={{marginTop:"8px",fontSize:"12px",color:"#1A8A3A",fontFamily:"'DM Sans',sans-serif"}}>{lang==="fr"?"Bonne réponse !":lang==="es"?"¡Respuesta correcta!":"Correct!"}</div> : null}
</div>
); })}
</div>
<div style={{marginBottom:"14px",padding:"12px 14px",border:"1px dashed rgba(0,0,0,0.22)",borderRadius:"10px",background:"rgba(0,0,0,0.015)",fontSize:"12px",lineHeight:"1.6",color:"rgba(0,0,0,0.6)",fontFamily:"'DM Sans',sans-serif"}}>
          <strong style={{color:"#1A1A1A"}}>{lang==="en"?"No purchase necessary.":lang==="es"?"Sin obligación de compra.":"Sans obligation d'achat."}</strong>{" "}
          {lang==="en"?"A free entry by post is available, with the same chances of winning.":lang==="es"?"Existe una participación gratuita por correo, con las mismas posibilidades de ganar.":"Une participation gratuite par courrier est possible, avec les mêmes chances de gagner."}{" "}
          <button type="button" onClick={function(){ setShowFreePost(true); }} style={{background:"none",border:"none",padding:0,color:"#1A1A1A",fontWeight:700,textDecoration:"underline",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:"12px"}}>{lang==="en"?"Learn more":lang==="es"?"Más información":"En savoir plus"}</button>
        </div>
        <button onClick={handlePay} disabled={!formValid || paying} className="cta-dark" style={{width:"100%",padding:"17px",fontSize:"12px"}}>
          {paying ? t.confirm.processing : (t.confirm.pay + " " + total + "£ " + t.confirm.payVia)}
        </button>
      </div>
    );
  } else if (page === "success") {
    pageContent = (
      <div style={{minHeight:"80vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"60px 24px"}}>
        <div style={{maxWidth:"500px",width:"100%",textAlign:"center"}}>
          <OlawinLogo size={56}></OlawinLogo>
          <h1 style={{fontSize:isMobile?"42px":"56px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"4px",margin:"20px 0 16px"}}>{t.success.title}</h1>
          <p style={{fontSize:"14px",color:"rgba(0,0,0,0.45)",marginBottom:"24px"}}>{t.success.msg}</p>
          {lastOrderNumber ? (
            <div style={{background:"rgba(0,0,0,0.04)",border:"1px solid rgba(0,0,0,0.1)",borderRadius:"14px",padding:"20px",marginBottom:"24px"}}>
              <div style={{fontSize:"10px",letterSpacing:"3px",color:"rgba(0,0,0,0.4)",marginBottom:"8px"}}>{t.success.orderNum}</div>
              <div style={{fontSize:"28px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"4px",color:"#1A1A1A",marginBottom:"8px"}}>OLA-{lastOrderNumber}</div>
              <div style={{fontSize:"11px",color:"rgba(0,0,0,0.5)",lineHeight:"1.5"}}>{t.success.saveIt}</div>
            </div>
          ) : null}
          <SuccessReferral email={form.email} lang={lang} goTo={goTo}></SuccessReferral>
          <button onClick={function(){ goTo("home"); }} className="cta-dark" style={{padding:"13px 28px",fontSize:"11px"}}>{t.success.home}</button>
        </div>
      </div>
    );
  } else if (page === "mytickets") {
    pageContent = (
      <div style={{maxWidth:"720px",margin:"0 auto",padding:isMobile?"48px 20px 60px":"80px 32px 80px"}}>
        <h1 style={{fontSize:isMobile?"42px":"56px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"4px",marginBottom:"16px"}}>{t.myTickets.title}</h1>
        {!foundOrders ? (
          <div>
            <p style={{fontSize:"14px",color:"rgba(0,0,0,0.55)",lineHeight:"1.7",marginBottom:"32px"}}>{t.myTickets.subtitle}</p>
            <div style={{marginBottom:"16px"}}>
              <label style={LBL}>{t.myTickets.emailLabel}</label>
              <input type="email" value={searchEmail} onChange={function(e){ setSearchEmail(e.target.value); }} style={INP}></input>
            </div>
            <div style={{marginBottom:"8px"}}>
              <label style={LBL}>{t.myTickets.orderLabel}</label>
              <input type="text" value={searchOrder} onChange={function(e){ setSearchOrder(e.target.value); }} placeholder="OLA-XXXXXX" style={INP}></input>
            </div>
            <div style={{fontSize:"11px",color:"rgba(0,0,0,0.45)",marginBottom:"24px",lineHeight:"1.5"}}>{t.myTickets.orderHint}</div>
            {searchError ? (
              <div style={{background:"rgba(220,50,50,0.08)",border:"1px solid rgba(220,50,50,0.2)",borderRadius:"10px",padding:"14px 16px",marginBottom:"16px",fontSize:"13px",color:"rgba(180,30,30,0.9)"}}>
                {t.myTickets.notFound}
              </div>
            ) : null}
            <button onClick={handleSearch} disabled={!searchEmail || !searchOrder || searching} className="cta-dark" style={{width:"100%",padding:"16px",fontSize:"12px"}}>
              {searching ? t.myTickets.searching : t.myTickets.search}
            </button>
          </div>
        ) : (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"28px",flexWrap:"wrap",gap:"12px"}}>
              <div style={{fontSize:"11px",letterSpacing:"3px",color:"rgba(0,0,0,0.4)"}}>{t.myTickets.found} ({foundOrders.length})</div>
              <button onClick={resetSearch} style={{background:"none",border:"1px solid rgba(0,0,0,0.15)",borderRadius:"20px",padding:"6px 14px",fontSize:"10px",letterSpacing:"2px",cursor:"pointer",color:"rgba(0,0,0,0.55)",fontFamily:"DM Sans, sans-serif"}}>{t.myTickets.logout}</button>
            </div>
            {foundOrders.map(function(order, i) {
              const displayOrderNum = order.orderNumber || order.id.slice(-6).toUpperCase();
              const orderDate = order.createdAt ? (order.createdAt.toDate ? fmtDateLong(order.createdAt.toDate()) : fmtDateLong(new Date(order.createdAt))) : "";
              return (
                <div key={order.id} style={{border:"1px solid rgba(0,0,0,0.1)",borderRadius:"16px",padding:isMobile?"20px":"28px",marginBottom:"16px",background:"rgba(0,0,0,0.02)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:"10px",marginBottom:"16px",paddingBottom:"16px",borderBottom:"1px solid rgba(0,0,0,0.08)"}}>
                    <div>
                      <div style={{fontSize:"10px",letterSpacing:"2px",color:"rgba(0,0,0,0.4)",marginBottom:"6px"}}>OLA-{displayOrderNum}</div>
                      <div style={{fontSize:"20px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px",color:"#1A1A1A"}}>{order.drawTitle ? order.drawTitle.toUpperCase() : ""}</div>
                    </div>
                    <div style={{textAlign:isMobile?"left":"right"}}>
                      <div style={{fontSize:"10px",color:"rgba(0,0,0,0.4)",marginBottom:"4px"}}>{t.myTickets.totalPaid}</div>
                      <div style={{fontSize:"22px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px"}}>{order.amount}£</div>
                    </div>
                  </div>
                  {orderDate ? (
                    <div style={{fontSize:"12px",color:"rgba(0,0,0,0.5)",marginBottom:"14px"}}>{t.myTickets.orderDate} {orderDate}</div>
                  ) : null}
                  <div style={{fontSize:"10px",letterSpacing:"2px",color:"rgba(0,0,0,0.4)",marginBottom:"10px"}}>{t.myTickets.ticketsLabel}</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
                    {(order.ticketNums || []).map(function(n, idx) {
                      return (
                        <span key={idx} style={{display:"inline-block",background:"#1A1A1A",color:"#E8E4DC",borderRadius:"8px",padding:"6px 12px",fontSize:"13px",fontFamily:"Courier New, monospace",fontWeight:"600",letterSpacing:"1px"}}>
                          #{String(n).padStart(3,"0")}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  } else if (page === "faq") {
    pageContent = (
      <div style={{maxWidth:"700px",margin:"0 auto",padding:isMobile?"48px 20px":"80px 32px"}}>
        <h1 style={{fontSize:isMobile?"42px":"56px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"4px",marginBottom:"40px"}}>{t.faq.title}</h1>
        {faqItems.map(function(item, i) {
          return (
            <div key={i} style={{borderTop: i===0 ? "1px solid rgba(0,0,0,0.08)" : "none", borderBottom:"1px solid rgba(0,0,0,0.08)"}}>
              <button onClick={function(){ setOpenFaq(openFaq===i ? null : i); }} style={{width:"100%",padding:"20px 4px",display:"flex",justifyContent:"space-between",alignItems:"center",background:"none",border:"none",fontSize:"16px",cursor:"pointer",textAlign:"left",fontFamily:"Playfair Display, serif"}}>
                <span>{item.q}</span>
                <span>{openFaq===i ? "-" : "+"}</span>
              </button>
              {openFaq===i ? <div style={{padding:"0 4px 20px",fontSize:"13px",color:"rgba(0,0,0,0.5)",lineHeight:"1.75"}}>{item.a}</div> : null}
            </div>
          );
        })}
      </div>
    );
  } else if (page === "legal") {
    pageContent = (
      <div style={{maxWidth:"700px",margin:"0 auto",padding:isMobile?"48px 20px":"80px 32px"}}>
        <h1 style={{fontSize:isMobile?"42px":"56px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"4px",marginBottom:"40px"}}>{t.legal.title}</h1>
        <div style={{fontSize:"13px",color:"rgba(0,0,0,0.6)",lineHeight:"1.8",whiteSpace:"pre-wrap",fontFamily:"DM Sans, sans-serif"}}>{(legalConfig && legalConfig[lang]) ? legalConfig[lang] : t.legal.body}</div>
      </div>
    );
  }

  const showWA = socialConfig && socialConfig.whatsapp && socialConfig.whatsapp.enabled && socialConfig.whatsapp.phone;
  const showIG = socialConfig && socialConfig.instagram && socialConfig.instagram.enabled && socialConfig.instagram.username;
  const igUrl = showIG ? "https://instagram.com/" + socialConfig.instagram.username.replace(/^@/, "") : "";

  return (
    <div ref={topRef} style={{background:C_BG,minHeight:"100vh",color:"#1A1A1A"}}>
      <style>{CSS}</style>{!ageVerified && (
<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",padding:"20px"}}>
<div style={{background:"#E8E4DC",borderRadius:"18px",maxWidth:"420px",width:"100%",padding:"40px 32px",textAlign:"center"}}>
<div style={{marginBottom:"18px"}}><OlawinLogo size={32}></OlawinLogo></div>
<div style={{display:"flex",justifyContent:"center",gap:"6px",marginBottom:"20px"}}>
{[{code:"fr",label:"FR"},{code:"en",label:"EN"},{code:"es",label:"ES"}].map(function(l){ return (<button key={l.code} onClick={function(){ setLang(l.code); try { localStorage.setItem("olawin_lang", l.code); } catch(e){} }} style={{background:lang===l.code?"#1A1A1A":"transparent",color:lang===l.code?"#E8E4DC":"#1A1A1A",border:"1px solid rgba(0,0,0,0.2)",borderRadius:"8px",padding:"6px 14px",fontSize:"12px",fontWeight:"500",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>{l.label}</button>); })}
</div>
<div style={{fontSize:"11px",letterSpacing:"2px",color:"rgba(0,0,0,0.4)",marginBottom:"10px"}}>{lang==="en"?"AGE VERIFICATION":lang==="es"?"VERIFICACION DE EDAD":"VERIFICATION D'AGE"}</div>
<div style={{fontSize:"21px",fontWeight:"500",color:"#1A1A1A",marginBottom:"12px",fontFamily:"'DM Sans',sans-serif"}}>{lang==="en"?"Are you over 18?":lang==="es"?"Tienes mas de 18 anos?":"Avez-vous plus de 18 ans ?"}</div>
<div style={{fontSize:"14px",color:"rgba(0,0,0,0.6)",lineHeight:"1.6",marginBottom:"26px"}}>{ageWarning ? (lang==="en"?"You must be 18 or older to take part in Olawin draws. Please come back when you reach the legal age.":lang==="es"?"Debes tener 18 anos o mas para participar en los sorteos Olawin. Vuelve cuando tengas la edad legal.":"Vous devez avoir 18 ans ou plus pour participer aux tirages Olawin. Revenez lorsque vous aurez l'age legal.") : (lang==="en"?"Participation in Olawin draws is strictly reserved for adults (18 years and older).":lang==="es"?"La participacion en los sorteos Olawin esta reservada a personas mayores de edad (18 anos o mas).":"La participation aux tirages Olawin est strictement reservee aux personnes majeures (18 ans et plus).")}</div>
<div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
<button onClick={function(){ try { localStorage.setItem("olawin_age_ok","1"); } catch(e){} setAgeVerified(true); }} style={{background:"#1A1A1A",color:"#E8E4DC",border:"none",borderRadius:"12px",padding:"15px",fontSize:"13px",fontWeight:"500",letterSpacing:"1px",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>{lang==="en"?"I AM 18 OR OLDER":lang==="es"?"TENGO 18 ANOS O MAS":"J'AI PLUS DE 18 ANS"}</button>
<button onClick={function(){ setAgeWarning(true); }} style={{background:"transparent",color:"#1A1A1A",border:"1.5px solid rgba(0,0,0,0.25)",borderRadius:"12px",padding:"15px",fontSize:"13px",fontWeight:"500",letterSpacing:"1px",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>{lang==="en"?"I AM UNDER 18":lang==="es"?"TENGO MENOS DE 18":"J'AI MOINS DE 18 ANS"}</button>
</div>
<div style={{fontSize:"11px",color:"rgba(0,0,0,0.35)",lineHeight:"1.5",marginTop:"22px"}}>{lang==="en"?"By continuing, you confirm you meet the legal age requirement. Play responsibly.":lang==="es"?"Al continuar, confirmas que cumples con la edad legal requerida. Juega con moderacion.":"En continuant, vous confirmez avoir l'age legal requis. Jouez avec moderation."}</div>
</div>
</div>
)}
      {comingSoonContent}
        {comingSoonContent}
        {navContent}
        {pageContent}
        {showFreePost ? (
          <div onClick={function(){ setShowFreePost(false); }} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:"20px"}}>
            <div onClick={function(e){ e.stopPropagation(); }} style={{background:"#fff",borderRadius:"16px",maxWidth:"480px",width:"100%",maxHeight:"85vh",overflowY:"auto",padding:"28px",boxShadow:"0 20px 60px rgba(0,0,0,0.3)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"14px"}}>
                <h3 style={{fontSize:"20px",fontFamily:"Bebas Neue, sans-serif",letterSpacing:"2px",color:"#1A1A1A",margin:0,lineHeight:"1.2"}}>{lang==="en"?"FREE ENTRY — NO PURCHASE NECESSARY":lang==="es"?"PARTICIPACIÓN GRATUITA — SIN COMPRA":"PARTICIPATION GRATUITE — SANS ACHAT"}</h3>
                <button type="button" onClick={function(){ setShowFreePost(false); }} style={{background:"none",border:"none",fontSize:"24px",lineHeight:1,cursor:"pointer",color:"rgba(0,0,0,0.5)",padding:"0 0 0 12px"}}>×</button>
              </div>
              <div style={{fontSize:"13px",lineHeight:"1.7",color:"rgba(0,0,0,0.7)",fontFamily:"'DM Sans',sans-serif"}}>
                <p style={{marginTop:0}}>{lang==="en"?"You can enter this draw for free by post, with exactly the same chances of winning as a paid entry. No purchase is necessary, and buying tickets does not increase your chances of winning.":lang==="es"?"Puedes participar en este sorteo gratis por correo, con exactamente las mismas posibilidades de ganar que una participación de pago. No es necesaria ninguna compra, y comprar boletos no aumenta tus posibilidades de ganar.":"Vous pouvez participer gratuitement à ce tirage par courrier, avec exactement les mêmes chances de gagner qu'une participation payante. Aucun achat n'est nécessaire, et acheter des tickets n'augmente pas vos chances de gagner."}</p>
                <p>{lang==="en"?"To enter for free, send a letter or postcard including your full name, postal address, email address, phone number and the name of the draw you wish to enter. Each free entry counts as one ticket.":lang==="es"?"Para participar gratis, envía una carta o postal con tu nombre completo, dirección postal, email, número de teléfono y el nombre del sorteo en el que deseas participar. Cada participación gratuita cuenta como un boleto.":"Pour participer gratuitement, envoyez une lettre ou une carte postale indiquant vos nom et prénom, votre adresse postale, votre email, votre numéro de téléphone et le nom du tirage auquel vous souhaitez participer. Chaque participation gratuite compte pour un ticket."}</p>
                <p style={{marginBottom:0}}>{lang==="en"?"The postal address, the deadline and the full conditions are set out in our Terms & Conditions.":lang==="es"?"La dirección postal, el plazo y las condiciones completas figuran en nuestras Condiciones Generales.":"L'adresse postale, la date limite et les conditions complètes figurent dans nos CGV."}</p>
              </div>
              <button type="button" onClick={function(){ setShowFreePost(false); goTo("legal"); }} className="cta-dark" style={{width:"100%",padding:"14px",fontSize:"11px",marginTop:"20px"}}>{lang==="en"?"VIEW TERMS & CONDITIONS":lang==="es"?"VER CONDICIONES (CGV)":"VOIR LES CGV"}</button>
            </div>
          </div>
        ) : null}
      <footer style={{borderTop:"1px solid rgba(0,0,0,0.09)",padding:isMobile?"32px 20px":"48px",display:"flex",flexDirection:isMobile?"column":"row",alignItems:"center",justifyContent:"space-between",gap:"20px",textAlign:isMobile?"center":"left"}}>
        <div>
          <OlawinLogo size={26}></OlawinLogo>
          <div style={{fontSize:"10px",color:"rgba(0,0,0,0.28)",marginTop:"6px"}}>{footerCopyright}</div>
        </div>
        <div style={{display:"flex",gap:"20px",alignItems:"center",flexWrap:"wrap",justifyContent:"center"}}>
          <button onClick={function(){ goTo("mytickets"); }} className="nav-link">{t.nav.myTickets}</button>
          <button onClick={function(){ goTo("faq"); }} className="nav-link">{t.nav.faq}</button>
          <button onClick={function(){ goTo("legal"); }} className="nav-link">{t.nav.legal}</button>
          <a href={"mailto:" + footerContactEmail} style={{fontSize:"11px",letterSpacing:"2px",color:"rgba(0,0,0,0.38)",textDecoration:"none",textTransform:"uppercase"}}>{t.footer.contact}</a>
          {showIG ? (
            <a href={igUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{display:"inline-flex",alignItems:"center",padding:"4px",borderRadius:"50%",transition:"opacity 0.2s"}} onMouseEnter={function(e){e.currentTarget.style.opacity="0.6";}} onMouseLeave={function(e){e.currentTarget.style.opacity="1";}}>
              <InstagramIcon size={18}></InstagramIcon>
            </a>
          ) : null}
        </div>
      </footer>
      {isMobile && page === "home" && ageVerified ? (
        <div style={{position:"fixed",left:"14px",right:showWA?"84px":"14px",bottom:"14px",zIndex:9500}}>
          <button onClick={scrollToDraws} className="cta-dark" style={{width:"100%",padding:"16px",fontSize:"13px",borderRadius:"12px",boxShadow:"0 10px 28px rgba(0,0,0,0.30)"}}>{t.nav.buy}</button>
        </div>
      ) : null}
      {showWA ? <WhatsAppButton phone={socialConfig.whatsapp.phone} message={socialConfig.whatsapp.message}></WhatsAppButton> : null}
    </div>
  );
}

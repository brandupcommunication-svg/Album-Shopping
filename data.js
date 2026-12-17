/* ============================================================
   Album Textile — Catalogue fictif de démonstration
   En production, ces données viennent de la plateforme e-commerce
   (Shopify / WooCommerce) et le stock est synchronisé avec la caisse.
   ============================================================ */

export const unsplash = (id, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=72&auto=format&fit=crop`;
// Plusieurs largeurs : le navigateur télécharge la plus petite qui suffit à l'écran
export const srcset = (id, widths) => widths.map((w) => `${unsplash(id, w)} ${w}w`).join(', ');

export const CATEGORIES = [
  { slug: 'ceremonie', name: 'Cérémonie', tagline: 'Costumes & robes pour mariages, baptêmes et galas', render: { model: 'gown', colors: { dress: '#0E5A49' }, angle: 24 } },
  { slug: 'robes', name: 'Robes', tagline: 'Légères, fluides, pensées pour le climat guyanais', img: '1717835558722-c823016e6c57' },
  { slug: 'basiques', name: 'Basiques', tagline: 'T-shirts, chemises en lin, essentiels du quotidien', img: '1562157873-818bc0726f68' },
  { slug: 'chaussures', name: 'Chaussures', tagline: 'Sandales, derbies, mules — du jour au soir', img: '1789110519533-a8b183a458ce' },
  { slug: 'bijoux', name: 'Bijoux', tagline: 'Créoles, parures et pièces de cérémonie', img: '1708220040824-b273dd0a17cc' },
  { slug: 'parfumerie', name: 'Parfumerie', tagline: 'Eaux de parfum et de toilette', img: '1733660227163-01bc46e0d7d7' },
  { slug: 'enfants', name: 'Jouets & enfants', tagline: 'Jouets en bois, peluches, idées cadeaux', img: '1712771155644-9ce7c22790d8' },
];

const SUIT_SIZES = ['44', '46', '48', '50', '52', '54', '56'];
const DRESS_SIZES = ['34', '36', '38', '40', '42', '44', '46'];
const TOP_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

/* Stock fictif déterministe : 0 = épuisé, 1–2 = stock faible */
function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); }
export function stockOf(p, colorIdx, size) {
  const c = p.colors[colorIdx];
  if (c.stock && size in c.stock) return c.stock[size];
  const h = seeded(p.id + c.name + size) % 100;
  if (h < 10) return 0;
  if (h < 26) return 1 + (h % 2);
  return 3 + (h % 9);
}

export const PRODUCTS = [
  /* ---------------- CÉRÉMONIE (3D 360°) ---------------- */
  {
    id: 'costume-royale', name: 'Costume Royale', cat: 'ceremonie', type: 'Costume 2 pièces, coupe ajustée',
    price: 289, badge: 'Vue 360°', isNew: true, model3d: 'suit', sizeLabel: 'Taille (veste)', sizes: SUIT_SIZES,
    colors: [
      { name: 'Bleu nuit', hex: '#1F2A44', parts: { jacket: '#1F2A44', trousers: '#1F2A44', lapel: '#19223A', tie: '#6D1F2A' }, stock: { 44: 2, 46: 5, 48: 7, 50: 0, 52: 3, 54: 1, 56: 4 } },
      { name: 'Anthracite', hex: '#3A3D43', parts: { jacket: '#3A3D43', trousers: '#3A3D43', lapel: '#323439', tie: '#1F2A44' } },
      { name: 'Sable', hex: '#C6AE88', parts: { jacket: '#C6AE88', trousers: '#C6AE88', lapel: '#B8A07B', tie: '#2E4A3E' } },
      { name: 'Bordeaux', hex: '#5C1D27', parts: { jacket: '#5C1D27', trousers: '#5C1D27', lapel: '#501821', tie: '#1C1C1C' } },
      { name: 'Ivoire', hex: '#E7DFCE', parts: { jacket: '#E7DFCE', trousers: '#E7DFCE', lapel: '#DCD3C0', tie: '#9C7A44' } },
    ],
    desc: "Le costume deux pièces qui traverse toutes les cérémonies. Veste droite deux boutons à revers crantés, pantalon à pinces fines et bas sans revers. Une laine froide légère, respirante, choisie pour les températures de Guyane.",
    details: ['Laine froide 260 g/m², doublure viscose respirante', 'Veste 2 boutons, fente dos, poche poitrine', 'Pantalon taille ajustable, ourlet retouchable', 'Nettoyage à sec uniquement'],
    fit: 'Coupe ajustée : prenez votre taille habituelle, l’ourlet du pantalon se fait sur place en boutique.',
    pair: ['richelieu-cognac', 'smoking-saint-joseph', 'eau-vetiver-blanc'],
  },
  {
    id: 'smoking-saint-joseph', name: 'Smoking Saint-Joseph', cat: 'ceremonie', type: 'Smoking col châle satiné',
    price: 349, badge: 'Vue 360°', model3d: 'tuxedo', sizeLabel: 'Taille (veste)', sizes: SUIT_SIZES,
    colors: [
      { name: 'Blanc cassé', hex: '#ECE6DA', parts: { jacket: '#ECE6DA', trousers: '#151515', lapel: '#E2DACB', tie: '#111111' } },
      { name: 'Noir', hex: '#151515', parts: { jacket: '#151515', trousers: '#151515', lapel: '#0B0B0B', tie: '#0B0B0B' } },
      { name: 'Bleu minuit', hex: '#18203A', parts: { jacket: '#18203A', trousers: '#121729', lapel: '#0F1426', tie: '#0F1426' } },
    ],
    desc: "Le smoking des grandes soirées, avec son col châle en satin et son bouton unique. La version blanc cassé, portée avec un pantalon noir, est la tenue de mariage tropicale par excellence.",
    details: ['Laine et mohair, revers et galons en satin', 'Veste 1 bouton, col châle', 'Pantalon à galon satiné', 'Nœud papillon assorti offert'],
    fit: 'Coupe ajustée, taille normalement.',
    pair: ['richelieu-cognac', 'costume-royale', 'eau-nuit-noire'],
  },
  {
    id: 'robe-mahury', name: 'Robe longue Mahury', cat: 'ceremonie', type: 'Robe de soirée en satin, col V',
    price: 179, badge: 'Vue 360°', isNew: true, model3d: 'gown', sizeLabel: 'Taille', sizes: DRESS_SIZES,
    colors: [
      { name: 'Émeraude', hex: '#0E5A49', parts: { dress: '#0E5A49' }, stock: { 34: 1, 36: 4, 38: 6, 40: 3, 42: 0, 44: 2, 46: 1 } },
      { name: 'Rubis', hex: '#7A1626', parts: { dress: '#7A1626' } },
      { name: 'Champagne', hex: '#D8C2A0', parts: { dress: '#D8C2A0' } },
      { name: 'Bleu nuit', hex: '#1D2747', parts: { dress: '#1D2747' } },
      { name: 'Noir', hex: '#161616', parts: { dress: '#161616' } },
    ],
    desc: "Une robe longue en satin fluide qui accroche la lumière à chaque pas. Bretelles fines réglables, dos échancré et jupe évasée jusqu'au sol, pour les mariages, galas et soirées de fin d'année.",
    details: ['Satin polyester recyclé, doublure intégrale', 'Bretelles fines réglables, fermeture invisible au dos', 'Longueur : 150 cm depuis l’épaule (taille 38)', 'Lavage à la main à 30 °C'],
    fit: 'Coupe près du corps au buste, ample dès la taille.',
    pair: ['sandales-brides-dorees', 'parure-ceremonie', 'eau-ambre-soleil'],
  },
  {
    id: 'robe-kaw', name: 'Robe bustier Kaw', cat: 'ceremonie', type: 'Robe longue bustier, encolure cœur',
    price: 159, badge: 'Vue 360°', model3d: 'gown-bustier', sizeLabel: 'Taille', sizes: DRESS_SIZES,
    colors: [
      { name: 'Lilas', hex: '#B9A6C9', parts: { dress: '#B9A6C9' } },
      { name: 'Rose poudré', hex: '#E2B8AF', parts: { dress: '#E2B8AF' } },
      { name: 'Bleu ciel', hex: '#A9C3DA', parts: { dress: '#A9C3DA' } },
      { name: 'Sauge', hex: '#9CAA8E', parts: { dress: '#9CAA8E' } },
    ],
    desc: "Bustier structuré à encolure cœur et jupe longue qui virevolte. Pensée pour les demoiselles d'honneur, elle existe en quatre teintes pastel faciles à coordonner pour tout un cortège.",
    details: ['Satin léger, bustier baleiné', 'Fermeture éclair au dos', 'Commande groupée cortège : nous consulter', 'Lavage à la main à 30 °C'],
    fit: 'Prenez votre taille habituelle ; bustier ajustable en boutique.',
    pair: ['creoles-serties', 'sandales-brides-dorees', 'robe-mahury'],
  },

  /* ---------------- ROBES ---------------- */
  { id: 'robe-montabo', name: 'Robe Montabo', cat: 'robes', type: 'Robe courte à bretelles fines', price: 59, isNew: true, sizes: DRESS_SIZES, sizeLabel: 'Taille',
    colors: [{ name: 'Beige lin', hex: '#D8C8B0', img: '1789110519342-6d3f6b07a749' }],
    desc: "Une petite robe légère à bretelles fines, coupée dans un mélange lin-viscose qui reste frais par 32 °C.", details: ['55 % lin, 45 % viscose', 'Longueur genou', 'Lavage 30 °C'] },
  { id: 'robe-pripri', name: 'Robe Pripri', cat: 'robes', type: 'Robe longue fluide', price: 69, sizes: DRESS_SIZES, sizeLabel: 'Taille', badge: 'Best-seller',
    colors: [{ name: 'Jaune soleil', hex: '#E2B23C', img: '1717835558722-c823016e6c57' }],
    desc: "Robe longue fluide au tomber parfait, idéale pour les après-midis en terrasse comme pour une fête de famille.", details: ['100 % viscose', 'Fendue sur le côté', 'Lavage 30 °C'] },
  { id: 'robe-sinnamary', name: 'Robe Sinnamary', cat: 'robes', type: 'Robe midi en coton', price: 65, sizes: DRESS_SIZES, sizeLabel: 'Taille',
    colors: [{ name: 'Blanc', hex: '#F2EFE8', img: '1505343755928-4508be18636a' }],
    desc: "La robe blanche du dimanche : coton léger, bretelles fines et jupe midi évasée.", details: ['100 % coton', 'Doublée', 'Lavage 30 °C'] },
  { id: 'robe-comte', name: 'Robe Comté', cat: 'robes', type: 'Robe ample manches bouffantes', price: 55, sizes: DRESS_SIZES, sizeLabel: 'Taille',
    colors: [{ name: 'Terracotta', hex: '#D0643A', img: '1794180487902-d8f7b8e024dc' }],
    desc: "Une robe ample aux manches bouffantes, dans une couleur terracotta lumineuse.", details: ['100 % viscose', 'Ceinture amovible', 'Lavage 30 °C'] },
  { id: 'robe-maroni', name: 'Robe Maroni', cat: 'robes', type: 'Robe chemise en popeline', price: 62, sizes: DRESS_SIZES, sizeLabel: 'Taille',
    colors: [{ name: 'Bleu ciel', hex: '#9DB9D8', img: '1783609409013-601f4acdede3' }],
    desc: "Robe chemise en popeline de coton, à porter ceinturée ou ouverte sur un maillot.", details: ['100 % coton', 'Boutonnage complet', 'Lavage 40 °C'] },

  /* ---------------- BASIQUES ---------------- */
  { id: 'tshirt-essentiel', name: 'T-shirt Essentiel', cat: 'basiques', type: 'Coton bio, col rond', price: 19, badge: 'Best-seller', sizes: TOP_SIZES, sizeLabel: 'Taille',
    colors: [
      { name: 'Blanc', hex: '#F4F2EE', img: '1651761179569-4ba2aa054997' },
      { name: 'Gris chiné', hex: '#AEB4BB', img: '1564584217132-2271feaeb3c5' },
    ],
    desc: "Le t-shirt qu'on rachète chaque saison : coton bio épais mais respirant, col qui ne se déforme pas.", details: ['100 % coton biologique, 180 g/m²', 'Coupe droite unisexe', 'Lavage 40 °C'] },
  { id: 'chemise-lin-kourou', name: 'Chemise en lin Kourou', cat: 'basiques', type: 'Lin lavé, col officier', price: 49, isNew: true, sizes: TOP_SIZES, sizeLabel: 'Taille',
    colors: [
      { name: 'Blanc', hex: '#F2EFE7', img: '1713881587420-113c1c43e28a' },
      { name: 'Bleu grisé', hex: '#9FAABB', img: '1713881842156-3d9ef36418cc' },
    ],
    desc: "Une chemise en lin lavé à col officier : la pièce la plus fraîche de votre garde-robe.", details: ['100 % lin lavé', 'Manches courtes', 'Lavage 30 °C, séchage à plat'] },
  { id: 'lot-tshirts', name: 'Lot de 3 T-shirts', cat: 'basiques', type: 'Couleurs au choix', price: 45, oldPrice: 57, sizes: TOP_SIZES, sizeLabel: 'Taille',
    colors: [{ name: 'Assortiment', hex: 'linear-gradient(135deg,#7a1e1e 0 33%,#1e2c55 33% 66%,#e3c040 66%)', img: '1562157873-818bc0726f68' }],
    desc: "Trois t-shirts Essentiel au prix de deux et demi.", details: ['100 % coton biologique', 'Coloris assortis', 'Lavage 40 °C'] },

  /* ---------------- CHAUSSURES ---------------- */
  { id: 'richelieu-cognac', name: 'Richelieu cuir', cat: 'chaussures', type: 'Cuir de veau, semelle cuir', price: 119, sizes: ['39', '40', '41', '42', '43', '44', '45', '46'], sizeLabel: 'Pointure',
    colors: [
      { name: 'Cognac', hex: '#9A5A2C', img: '1625357165350-bdbcb6d7d524' },
      { name: 'Havane', hex: '#6B3A1E', img: '1664505504065-31f8937d2261' },
    ],
    desc: "Le richelieu en cuir de veau, à porter avec un costume comme avec un chino.", details: ['Cuir de veau pleine fleur', 'Semelle cuir + patin gomme', 'Embauchoirs conseillés'] },
  { id: 'derby-boucles', name: 'Derby double boucle', cat: 'chaussures', type: 'Cuir patiné', price: 129, sizes: ['39', '40', '41', '42', '43', '44', '45', '46'], sizeLabel: 'Pointure',
    colors: [{ name: 'Marron', hex: '#6E4325', img: '1533867617858-e7b97e060509' }],
    desc: "Deux boucles, un cuir patiné à la main : la chaussure qui signe une tenue.", details: ['Cuir de veau patiné', 'Semelle gomme', 'Fabriqué au Portugal'] },
  { id: 'sandales-brides-dorees', name: 'Sandales à brides', cat: 'chaussures', type: 'Talon 9 cm, cuir métallisé', price: 69, isNew: true, sizes: ['36', '37', '38', '39', '40', '41'], sizeLabel: 'Pointure',
    colors: [{ name: 'Doré', hex: '#C9A55C', img: '1789110519533-a8b183a458ce', img2: '1789110519321-f598dd52c7fd' }],
    desc: "Des sandales à brides fines et talon aiguille, pour finir une tenue de cérémonie.", details: ['Cuir métallisé', 'Talon 9 cm', 'Bride cheville réglable'] },
  { id: 'sandales-bicolores', name: 'Sandales bicolores', cat: 'chaussures', type: 'Talon 10 cm, brides croisées', price: 72, sizes: ['36', '37', '38', '39', '40', '41'], sizeLabel: 'Pointure',
    colors: [{ name: 'Noir & nude', hex: 'linear-gradient(135deg,#151515 50%,#e8c9b4 50%)', img: '1789110519528-7b20c28b64d4' }],
    desc: "Brides croisées noires sur base nude : l'élégance graphique.", details: ['Synthétique effet daim', 'Talon 10 cm', 'Fermeture zip arrière'] },
  { id: 'mules-pastel', name: 'Mules pastel', cat: 'chaussures', type: 'Petit talon carré', price: 45, sizes: ['36', '37', '38', '39', '40', '41'], sizeLabel: 'Pointure',
    colors: [{ name: 'Rose & ciel', hex: 'linear-gradient(135deg,#e9b6c3 50%,#a8c4e4 50%)', img: '1585488434451-7ee645d0574b' }],
    desc: "Des mules à petit talon carré, faciles à enfiler et confortables toute la journée.", details: ['Synthétique', 'Talon 5 cm', 'Semelle intérieure rembourrée'] },

  /* ---------------- BIJOUX ---------------- */
  { id: 'creoles-epaisses', name: 'Créoles épaisses', cat: 'bijoux', type: 'Acier doré à l’or fin', price: 39, badge: 'Best-seller', sizes: ['Unique'], sizeLabel: 'Taille',
    colors: [{ name: 'Doré', hex: '#CFAE5E', img: '1708220040824-b273dd0a17cc' }],
    desc: "Des créoles généreuses et légères, en acier inoxydable doré à l'or fin : elles ne noircissent pas.", details: ['Acier inoxydable 316L doré or fin', 'Diamètre 3 cm', 'Hypoallergénique'] },
  { id: 'creoles-serties', name: 'Créoles serties', cat: 'bijoux', type: 'Petites créoles, oxydes', price: 34, sizes: ['Unique'], sizeLabel: 'Taille',
    colors: [{ name: 'Doré', hex: '#CFAE5E', img: '1729101913531-69d0954b191e' }],
    desc: "Petites créoles serties d'oxydes de zirconium, à porter tous les jours.", details: ['Argent 925 doré', 'Oxydes de zirconium', 'Diamètre 1,4 cm'] },
  { id: 'creoles-torsadees', name: 'Créoles torsadées', cat: 'bijoux', type: 'Acier doré', price: 29, sizes: ['Unique'], sizeLabel: 'Taille',
    colors: [{ name: 'Doré', hex: '#CFAE5E', img: '1617038260897-41a1f14a8ca0' }],
    desc: "Créoles torsadées au fini brillant, entre bijou ancien et pièce moderne.", details: ['Acier inoxydable doré', 'Diamètre 2,2 cm', 'Hypoallergénique'] },
  { id: 'parure-ceremonie', name: 'Parure de cérémonie', cat: 'bijoux', type: 'Collier + boucles d’oreilles', price: 129, isNew: true, sizes: ['Unique'], sizeLabel: 'Taille',
    colors: [{ name: 'Doré', hex: '#CFAE5E', img: '1758995115682-1452a1a9e35b' }],
    desc: "Un collier plastron et ses boucles d'oreilles assorties, pensés pour les mariages.", details: ['Laiton doré à l’or fin', 'Fermoir mousqueton', 'Livrée en écrin'] },

  /* ---------------- PARFUMERIE ---------------- */
  { id: 'eau-bois-de-rose', name: 'Bois de Rose', cat: 'parfumerie', type: 'Eau de parfum', price: 69, sizes: ['50 ml', '100 ml'], sizePrices: { '100 ml': 95 }, sizeLabel: 'Contenance', isNew: true,
    colors: [{ name: 'Flacon bois', hex: '#9C6B43', img: '1749191745108-c636380b2898' }],
    desc: "Un sillage boisé et rosé, en hommage à l'essence emblématique de la forêt guyanaise.", details: ['Notes de tête : bergamote, poivre rose', 'Cœur : bois de rose, iris', 'Fond : santal, musc'] },
  { id: 'eau-ambre-soleil', name: 'Ambre Soleil', cat: 'parfumerie', type: 'Eau de parfum', price: 65, sizes: ['50 ml', '100 ml'], sizePrices: { '100 ml': 89 }, sizeLabel: 'Contenance', badge: 'Best-seller',
    colors: [{ name: 'Ambre', hex: '#C98A3A', img: '1733660227163-01bc46e0d7d7' }],
    desc: "Ambre chaud, vanille et fleur de tiaré : un parfum solaire pour le soir.", details: ['Tête : mandarine', 'Cœur : tiaré, fleur d’oranger', 'Fond : ambre, vanille'] },
  { id: 'eau-vetiver-blanc', name: 'Vétiver Blanc', cat: 'parfumerie', type: 'Eau de toilette', price: 49, sizes: ['50 ml', '100 ml'], sizePrices: { '100 ml': 72 }, sizeLabel: 'Contenance',
    colors: [{ name: 'Transparent', hex: '#E9ECEE', img: '1594125311687-3b1b3eafa9f4' }],
    desc: "Frais et vert, un vétiver lumineux relevé de citron vert.", details: ['Tête : citron vert, menthe', 'Cœur : vétiver', 'Fond : cèdre, musc blanc'] },
  { id: 'eau-nuit-noire', name: 'Nuit Noire', cat: 'parfumerie', type: 'Eau de parfum intense', price: 79, sizes: ['50 ml', '100 ml'], sizePrices: { '100 ml': 109 }, sizeLabel: 'Contenance',
    colors: [{ name: 'Noir', hex: '#1B1B1B', img: '1647507653704-bde7f2d6dbf0' }],
    desc: "Cuir, tabac blond et fève tonka : l'intensité des grandes soirées.", details: ['Tête : cardamome', 'Cœur : cuir, tabac', 'Fond : fève tonka, oud'] },

  /* ---------------- JOUETS & ENFANTS ---------------- */
  { id: 'fusee-bois', name: 'Fusée en bois à empiler', cat: 'enfants', type: 'Dès 18 mois', price: 29, badge: 'Coup de cœur', isNew: true, sizes: ['Unique'], sizeLabel: 'Taille',
    colors: [{ name: 'Bois naturel', hex: '#D8B98C', img: '1712771155644-9ce7c22790d8' }],
    desc: "Une fusée en blocs de bois à empiler, clin d'œil au Centre spatial de Kourou. Parfaite pour les premiers jeux d'adresse.", details: ['Hêtre massif, peinture à l’eau', '9 pièces', 'Norme CE, dès 18 mois'] },
  { id: 'coffret-avion-voiture', name: 'Coffret avion & voiture', cat: 'enfants', type: 'Bois peint, dès 2 ans', price: 34, sizes: ['Unique'], sizeLabel: 'Taille',
    colors: [{ name: 'Multicolore', hex: 'linear-gradient(135deg,#e7c34a 50%,#2b2b2b 50%)', img: '1788140538871-9c682ba73f0a' }],
    desc: "Un avion et une voiture en bois peint, avec leurs petites maisons.", details: ['Bois massif', '6 pièces', 'Norme CE, dès 2 ans'] },
  { id: 'ours-doudou', name: 'Ours en peluche', cat: 'enfants', type: 'Peluche très douce, 35 cm', price: 24, badge: 'Idée cadeau', sizes: ['Unique'], sizeLabel: 'Taille',
    colors: [{ name: 'Caramel', hex: '#A57A52', img: '1766465182486-1d558f382494' }],
    desc: "Le doudou ours tout doux, lavable en machine.", details: ['Polyester recyclé', 'Hauteur 35 cm', 'Lavable 30 °C, dès la naissance'] },
  { id: 'camion-bois', name: 'Camion en bois', cat: 'enfants', type: 'Dès 18 mois', price: 27, sizes: ['Unique'], sizeLabel: 'Taille',
    colors: [{ name: 'Rose & orange', hex: 'linear-gradient(135deg,#e7a2c0 50%,#ee7d36 50%)', img: '1577122602163-32704f11893c' }],
    desc: "Un petit camion en bois aux couleurs vives, roues montées sur axe métal.", details: ['Bois massif', 'Roues caoutchouc', 'Norme CE'] },
];

export const byId = (id) => PRODUCTS.find(p => p.id === id);
export const catOf = (slug) => CATEGORIES.find(c => c.slug === slug);
export const priceOf = (p, size) => (p.sizePrices && p.sizePrices[size]) || p.price;

export const SHIPPING = [
  { id: 'retrait', name: 'Retrait en boutique à Kourou', note: 'Prêt sous 2 h ouvrées · SMS dès que c’est prêt', price: 0 },
  { id: 'kourou', name: 'Livraison à domicile — Kourou', note: 'Le jour même avant 14 h, sinon le lendemain', price: 4.9, freeFrom: 120 },
  { id: 'guyane', name: 'Livraison Guyane (littoral)', note: 'Cayenne, Matoury, Rémire, Macouria, Sinnamary, Saint-Laurent · 24 à 72 h', price: 9.9, freeFrom: 120 },
  { id: 'colissimo', name: 'Colissimo — autres communes', note: 'Délais La Poste, numéro de suivi par SMS', price: 12.9 },
];

export const FREE_SHIPPING = 120;

/* ---------------- Sous-rubriques (méga-menu et filtres) ----------------
   Chaque article reçoit des étiquettes ; le lien boutique.html?t=… filtre
   dessus (avec ?cat=… en plus pour rester dans un univers). En production :
   collections automatiques Shopify basées sur les tags produits. */
const TAGS = {
  'costume-royale': ['homme', 'costumes', 'mariage', 'bapteme'],
  'smoking-saint-joseph': ['homme', 'smokings', 'mariage', 'soiree'],
  'robe-mahury': ['femme', 'robes-soiree', 'longue', 'mariage', 'soiree'],
  'robe-kaw': ['femme', 'bustier', 'demoiselles', 'longue', 'mariage'],
  'robe-montabo': ['femme', 'courte', 'lin', 'quotidien'],
  'robe-pripri': ['femme', 'longue', 'fluide', 'quotidien', 'bapteme'],
  'robe-sinnamary': ['femme', 'midi', 'coton', 'bapteme', 'quotidien'],
  'robe-comte': ['femme', 'courte', 'ample', 'quotidien'],
  'robe-maroni': ['femme', 'midi', 'robe-chemise', 'coton', 'quotidien'],
  'tshirt-essentiel': ['tshirts', 'coton', 'quotidien'],
  'chemise-lin-kourou': ['chemises', 'lin', 'quotidien'],
  'lot-tshirts': ['tshirts', 'lots', 'coton', 'quotidien'],
  'richelieu-cognac': ['homme', 'chaussures-ville', 'richelieu', 'mariage'],
  'derby-boucles': ['homme', 'chaussures-ville', 'derby', 'soiree'],
  'sandales-brides-dorees': ['femme', 'sandales', 'talons', 'mariage', 'soiree'],
  'sandales-bicolores': ['femme', 'sandales', 'talons', 'soiree'],
  'mules-pastel': ['femme', 'mules', 'quotidien'],
  'creoles-epaisses': ['creoles', 'acier', 'quotidien', 'cadeau'],
  'creoles-serties': ['creoles', 'argent', 'quotidien', 'cadeau'],
  'creoles-torsadees': ['creoles', 'acier', 'cadeau'],
  'parure-ceremonie': ['parures', 'mariage', 'soiree', 'cadeau'],
  'eau-bois-de-rose': ['edp', 'boise', 'mixte', 'cadeau'],
  'eau-ambre-soleil': ['edp', 'ambre', 'elle', 'soiree', 'cadeau'],
  'eau-vetiver-blanc': ['edt', 'frais', 'lui', 'quotidien'],
  'eau-nuit-noire': ['edp', 'boise', 'lui', 'soiree'],
  'fusee-bois': ['bois', '18-mois', 'cadeau'],
  'coffret-avion-voiture': ['bois', '2-ans', 'cadeau'],
  'ours-doudou': ['peluches', 'naissance', 'cadeau'],
  'camion-bois': ['bois', '18-mois'],
};
PRODUCTS.forEach((p) => {
  p.tags = [...(TAGS[p.id] || [])];
  if (p.isNew) p.tags.push('nouveautes');
  if (p.badge === 'Best-seller') p.tags.push('best');
  if (p.model3d) p.tags.push('360');
  if (p.price < 50) p.tags.push('petits-prix');
});

export const TAG_LABELS = {
  nouveautes: 'Nouveautés', best: 'Best-sellers', 360: 'Vue 3D 360°', 'petits-prix': 'Petits prix, moins de 50 €',
  homme: 'Homme', femme: 'Femme', mariage: 'Mariage', soiree: 'Gala & soirée', bapteme: 'Baptême & communion', quotidien: 'Au quotidien', cadeau: 'Idées cadeaux',
  costumes: 'Costumes', smokings: 'Smokings', 'robes-soiree': 'Robes de soirée', bustier: 'Robes bustier', demoiselles: 'Demoiselles d’honneur',
  courte: 'Robes courtes', midi: 'Robes midi', longue: 'Robes longues', fluide: 'Robes fluides', 'robe-chemise': 'Robes chemises', ample: 'Robes amples',
  coton: 'Coton', lin: 'Lin', tshirts: 'T-shirts', chemises: 'Chemises', lots: 'Lots & packs',
  'chaussures-ville': 'Chaussures de ville', richelieu: 'Richelieus', derby: 'Derbies', sandales: 'Sandales', talons: 'Talons', mules: 'Mules',
  creoles: 'Créoles', parures: 'Parures & colliers', acier: 'Acier doré', argent: 'Argent doré',
  edp: 'Eaux de parfum', edt: 'Eaux de toilette', boise: 'Parfums boisés', ambre: 'Parfums ambrés & floraux', frais: 'Parfums frais', elle: 'Parfums pour elle', lui: 'Parfums pour lui', mixte: 'Parfums mixtes',
  bois: 'Jouets en bois', peluches: 'Peluches & doudous', naissance: 'Dès la naissance', '18-mois': 'Dès 18 mois', '2-ans': 'Dès 2 ans',
};
/* étiquettes « transversales » : combinées à un univers, le titre devient « Univers — Étiquette » */
export const GENERIC_TAGS = ['nouveautes', 'best', '360', 'petits-prix', 'homme', 'femme', 'mariage', 'soiree', 'bapteme', 'quotidien', 'cadeau', 'coton', 'lin'];

const s = (q) => `boutique.html?${q}`;
const pdp = (id) => `produit.html?id=${id}`;
/* Arborescence du méga-menu : univers → colonnes → liens (href « #size » = guide des tailles) */
export const MENU = [
  { slug: 'nouveautes', name: 'Nouveautés', href: s('t=nouveautes'), cols: [
    { title: 'À la une', links: [['Nouveautés', s('t=nouveautes')], ['Best-sellers', s('t=best')], ['Vue 3D 360°', s('t=360')], ['Petits prix, moins de 50 €', s('t=petits-prix')], ['Toute la boutique', 'boutique.html']] },
    { title: 'Les pièces du moment', links: [['Costume Royale', pdp('costume-royale')], ['Robe longue Mahury', pdp('robe-mahury')], ['Chemise en lin Kourou', pdp('chemise-lin-kourou')], ['Sandales à brides', pdp('sandales-brides-dorees')], ['Bois de Rose', pdp('eau-bois-de-rose')]] },
    { title: 'Par occasion', links: [['Mariage', s('t=mariage')], ['Gala & soirée', s('t=soiree')], ['Baptême & communion', s('t=bapteme')], ['Au quotidien', s('t=quotidien')], ['Idées cadeaux', s('t=cadeau')]] },
    { title: 'Services', links: [['Essayage sur rendez-vous', 'index.html#rendez-vous'], ['Retrait en boutique sous 2 h', 'index.html#faq'], ['Guide des tailles', '#size'], ['Mes favoris', s('fav=1')]] },
  ] },
  { slug: 'ceremonie', name: 'Cérémonie', hl: true, href: s('cat=ceremonie'), cols: [
    { title: 'Homme', href: s('cat=ceremonie&t=homme'), links: [['Costumes', s('t=costumes')], ['Smokings', s('t=smokings')], ['Chaussures de ville', s('t=chaussures-ville')]] },
    { title: 'Femme', href: s('cat=ceremonie&t=femme'), links: [['Robes de soirée', s('t=robes-soiree')], ['Robes bustier', s('t=bustier')], ['Demoiselles d’honneur', s('t=demoiselles')], ['Sandales à talons', s('t=talons')], ['Parures & colliers', s('t=parures')]] },
    { title: 'Par occasion', links: [['Mariage', s('t=mariage')], ['Gala & soirée', s('t=soiree')], ['Baptême & communion', s('t=bapteme')]] },
    { title: 'À la une', links: [['Nouveautés cérémonie', s('cat=ceremonie&t=nouveautes')], ['Vue 3D 360°', s('t=360')], ['Toute la cérémonie', s('cat=ceremonie')]] },
    { title: 'Services', links: [['Essayage sur rendez-vous', 'index.html#rendez-vous'], ['Ourlets et retouches en boutique', 'index.html#faq'], ['Guide des tailles', '#size']] },
  ] },
  { slug: 'robes', name: 'Robes', href: s('cat=robes'), cols: [
    { title: 'Par longueur', links: [['Robes courtes', s('t=courte')], ['Robes midi', s('t=midi')], ['Robes longues', s('t=longue')]] },
    { title: 'Par style', links: [['Robes fluides', s('t=fluide')], ['Robes chemises', s('t=robe-chemise')], ['Robes amples', s('t=ample')], ['Robes bustier', s('t=bustier')]] },
    { title: 'Par occasion', links: [['Au quotidien', s('cat=robes&t=quotidien')], ['Baptême & communion', s('cat=robes&t=bapteme')], ['Robes de soirée', s('t=robes-soiree')]] },
    { title: 'Matières', links: [['Coton', s('cat=robes&t=coton')], ['Lin & viscose', s('cat=robes&t=lin')]] },
    { title: 'À la une', links: [['Nouveautés robes', s('cat=robes&t=nouveautes')], ['Best-sellers', s('cat=robes&t=best')], ['Toutes les robes', s('cat=robes')]] },
  ] },
  { slug: 'basiques', name: 'Basiques', href: s('cat=basiques'), cols: [
    { title: 'Hauts', links: [['T-shirts', s('t=tshirts')], ['Chemises', s('t=chemises')], ['Lots & packs', s('t=lots')]] },
    { title: 'Matières', links: [['Coton bio', s('cat=basiques&t=coton')], ['Lin lavé', s('cat=basiques&t=lin')]] },
    { title: 'À la une', links: [['Nouveautés', s('cat=basiques&t=nouveautes')], ['Best-sellers', s('cat=basiques&t=best')], ['Petits prix', s('cat=basiques&t=petits-prix')], ['Toutes les basiques', s('cat=basiques')]] },
  ] },
  { slug: 'chaussures', name: 'Chaussures', href: s('cat=chaussures'), cols: [
    { title: 'Femme', href: s('cat=chaussures&t=femme'), links: [['Sandales', s('t=sandales')], ['Talons', s('t=talons')], ['Mules', s('t=mules')]] },
    { title: 'Homme', href: s('cat=chaussures&t=homme'), links: [['Richelieus', s('t=richelieu')], ['Derbies', s('t=derby')], ['Chaussures de ville', s('t=chaussures-ville')]] },
    { title: 'Par occasion', links: [['Mariage', s('cat=chaussures&t=mariage')], ['Gala & soirée', s('cat=chaussures&t=soiree')], ['Au quotidien', s('cat=chaussures&t=quotidien')]] },
    { title: 'À la une', links: [['Nouveautés', s('cat=chaussures&t=nouveautes')], ['Petits prix', s('cat=chaussures&t=petits-prix')], ['Guide des pointures', '#size'], ['Toutes les chaussures', s('cat=chaussures')]] },
  ] },
  { slug: 'bijoux', name: 'Bijoux', href: s('cat=bijoux'), cols: [
    { title: 'Créoles', href: s('t=creoles'), links: [['Créoles épaisses', pdp('creoles-epaisses')], ['Créoles serties', pdp('creoles-serties')], ['Créoles torsadées', pdp('creoles-torsadees')]] },
    { title: 'Parures', links: [['Parures & colliers', s('t=parures')], ['Bijoux de mariage', s('cat=bijoux&t=mariage')]] },
    { title: 'Matières', links: [['Acier doré', s('t=acier')], ['Argent doré', s('t=argent')]] },
    { title: 'À la une', links: [['Best-sellers', s('cat=bijoux&t=best')], ['Idées cadeaux', s('cat=bijoux&t=cadeau')], ['Petits prix', s('cat=bijoux&t=petits-prix')], ['Tous les bijoux', s('cat=bijoux')]] },
  ] },
  { slug: 'parfumerie', name: 'Parfumerie', href: s('cat=parfumerie'), cols: [
    { title: 'Type', links: [['Eaux de parfum', s('t=edp')], ['Eaux de toilette', s('t=edt')]] },
    { title: 'Familles olfactives', links: [['Boisés', s('t=boise')], ['Ambrés & floraux', s('t=ambre')], ['Frais', s('t=frais')]] },
    { title: 'Pour qui', links: [['Pour elle', s('t=elle')], ['Pour lui', s('t=lui')], ['Mixtes', s('t=mixte')]] },
    { title: 'À la une', links: [['Nouveautés', s('cat=parfumerie&t=nouveautes')], ['Best-sellers', s('cat=parfumerie&t=best')], ['Idées cadeaux', s('cat=parfumerie&t=cadeau')], ['Toute la parfumerie', s('cat=parfumerie')]] },
  ] },
  { slug: 'enfants', name: 'Jouets & enfants', href: s('cat=enfants'), cols: [
    { title: 'Jouets', links: [['Jouets en bois', s('t=bois')], ['Peluches & doudous', s('t=peluches')]] },
    { title: 'Par âge', links: [['Dès la naissance', s('t=naissance')], ['Dès 18 mois', s('t=18-mois')], ['Dès 2 ans', s('t=2-ans')]] },
    { title: 'À la une', links: [['Idées cadeaux', s('cat=enfants&t=cadeau')], ['Coup de cœur : la fusée', pdp('fusee-bois')], ['Petits prix', s('cat=enfants&t=petits-prix')], ['Tout l’univers enfant', s('cat=enfants')]] },
  ] },
];

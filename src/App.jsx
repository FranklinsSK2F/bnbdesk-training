import { useState, useEffect, useRef, useCallback } from 'react';

/* ═══════════════════════════════════════════════════════════════
   BNBDESK TRAINING · Séjours Parisiens
   Design: Airbnb UI · Identité BnbClean (noir / blanc / or)
   Rôle BnbDesk: gestionnaire opérationnel à distance
   ═══════════════════════════════════════════════════════════════ */

// ── TOKENS ─────────────────────────────────────────────────────────
const C = {
  or: '#C9A84C',
  orLight: '#E8C97A',
  orPale: '#FDF5E1',
  noir: '#1A1A1A',
  noirSoft: '#2D2D2D',
  blanc: '#FFFFFF',
  g05: '#F7F7F7',
  g10: '#EBEBEB',
  g30: '#D0D0D0',
  g60: '#717171',
  g80: '#484848',
  red: '#FF385C',
  green: '#008A05',
  blue: '#0066CC',
  shadow: '0 1px 2px rgba(0,0,0,.08), 0 4px 12px rgba(0,0,0,.05)',
  shadowHover: '0 2px 4px rgba(0,0,0,.18), 0 8px 24px rgba(0,0,0,.12)',
};

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Circular", "Helvetica Neue", Arial, sans-serif; background: ${C.blanc}; color: ${C.noir}; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
  @keyframes slideIn { from{transform:translateY(8px);opacity:0} to{transform:translateY(0);opacity:1} }
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
  .pulse { animation: pulse 1.5s ease-in-out infinite; }
  .slide-in { animation: slideIn .25s ease; }
  .fade-in { animation: fadeIn .3s ease; }
  input:focus, button:focus, textarea:focus { outline: 2px solid ${C.or}; outline-offset: 2px; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: ${C.g30}; border-radius: 4px; }
  .msg-bubble-client { background: ${C.g05}; border: 1px solid ${C.g10}; border-radius: 0 16px 16px 16px; }
  .msg-bubble-agent  { background: ${C.noir}; color: ${C.blanc}; border-radius: 16px 16px 0 16px; }
  .msg-bubble-system { color: ${C.g60}; font-size: 11px; text-align: center; }
  .conv-card { border: 1px solid ${C.g10}; border-radius: 12px; transition: all .2s; cursor: pointer; }
  .conv-card:hover { box-shadow: ${C.shadowHover}; border-color: ${C.g30}; }
  .conv-card.active { border: 2px solid ${C.noir}; box-shadow: ${C.shadowHover}; }
  .conv-card.waiting { border-color: ${C.red}; }
  .conv-card.done { border-color: ${C.green}; }
  .conv-card.pending { opacity: .45; cursor: default; }
  .btn-primary { background: ${C.noir}; color: ${C.blanc}; border: none; border-radius: 8px; padding: 12px 20px; font-size: 14px; font-weight: 600; cursor: pointer; transition: background .15s; }
  .btn-primary:hover { background: ${C.noirSoft}; }
  .btn-primary:disabled { background: ${C.g30}; cursor: default; }
  .btn-gold { background: linear-gradient(135deg, ${C.or}, ${C.orLight}); color: ${C.blanc}; border: none; border-radius: 8px; padding: 12px 20px; font-size: 14px; font-weight: 600; cursor: pointer; box-shadow: 0 2px 8px rgba(201,168,76,.3); }
  .btn-outline { background: transparent; border: 1.5px solid ${C.g30}; border-radius: 8px; padding: 10px 16px; font-size: 13px; font-weight: 500; cursor: pointer; transition: border-color .15s, background .15s; color: ${C.noir}; }
  .btn-outline:hover { border-color: ${C.noir}; }
  .opt-btn { width:100%; text-align:left; padding: 12px 14px; font-size: 13.5px; border: 1.5px solid ${C.g10}; border-radius: 10px; background: ${C.blanc}; cursor: pointer; transition: border-color .15s, background .15s; color: ${C.noir}; line-height: 1.4; }
  .opt-btn:hover:not(:disabled) { border-color: ${C.noir}; background: ${C.g05}; }
  .opt-btn.correct { border-color: ${C.green}; background: #F0FAF0; color: ${C.green}; }
  .opt-btn.wrong   { border-color: ${C.red};   background: #FFF0F2; color: ${C.red};   }
  .opt-btn:disabled { cursor: default; }
  .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .tag { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 6px; font-size: 11px; background: ${C.g05}; color: ${C.g80}; border: 1px solid ${C.g10}; }
  .score-ring { width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; }
  .divider { height: 1px; background: ${C.g10}; margin: 0; }
  .pill-urgent { background: #FFF0F0; border: 1px solid #FFCDD2; color: ${C.red}; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .pill-open   { background: #EFF6FF; border: 1px solid #BFDBFE; color: ${C.blue}; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .pill-done   { background: #F0FFF4; border: 1px solid #A7F3D0; color: ${C.green}; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .pill-idle   { background: ${C.g05}; border: 1px solid ${C.g10}; color: ${C.g60}; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .or-bar { height: 3px; background: linear-gradient(90deg, ${C.or}, ${C.orLight}, ${C.or}); border-radius: 2px; }
  .header-bnb { display: flex; align-items: center; justify-content: space-between; padding: 0 24px; height: 64px; border-bottom: 1px solid ${C.g10}; background: ${C.blanc}; position: sticky; top: 0; z-index: 100; }
  .logo-text { font-size: 20px; font-weight: 800; color: ${C.noir}; letter-spacing: -0.5px; }
  .logo-text span { color: ${C.or}; }
  .stat-card { background: ${C.blanc}; border: 1px solid ${C.g10}; border-radius: 12px; padding: 14px 16px; min-width: 110px; }
  .inbox-row { display: flex; align-items: center; padding: 14px 16px; border-bottom: 1px solid ${C.g10}; cursor: pointer; transition: background .15s; gap: 12px; }
  .inbox-row:hover { background: ${C.g05}; }
  .inbox-row.selected { background: ${C.g05}; }
  .avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
  .msg-input-box { border: 1.5px solid ${C.g30}; border-radius: 24px; padding: 14px 18px; font-size: 14px; width: 100%; resize: none; transition: border-color .15s; font-family: inherit; }
  .msg-input-box:focus { outline: none; border-color: ${C.noir}; }
  .send-btn { width: 40px; height: 40px; border-radius: 50%; background: ${C.noir}; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: ${C.blanc}; font-size: 16px; flex-shrink: 0; transition: background .15s; }
  .send-btn:hover { background: ${C.noirSoft}; }
  .level-card { border: 1.5px solid ${C.g10}; border-radius: 10px; padding: 12px 14px; cursor: pointer; transition: all .15s; }
  .level-card:hover { border-color: ${C.g30}; }
  .level-card.selected { border-color: ${C.or}; background: ${C.orPale}; }
  .checklist-item { display: flex; gap: 8px; align-items: flex-start; font-size: 12px; color: ${C.g60}; margin-bottom: 4px; }
  .checklist-item::before { content: "✓"; color: ${C.or}; font-weight: 700; flex-shrink: 0; margin-top: 1px; }
`;

// ── APPARTEMENTS ─────────────────────────────────────────────────
const APTS = {
  monceau: {
    name: 'Suite Monceau',
    emoji: '🌿',
    addr: '178 r. Courcelles · 75017',
    surf: '45m²',
    cap: 4,
    access: 'boîte à clé',
    jacuzzi: false,
    clim: false,
    four: false,
    peignoir: false,
    stars: 4,
    note: 4.95,
  },
  montmartre: {
    name: 'Suite Montmartre',
    emoji: '🎨',
    addr: '24 r. Dunkerque · 75010',
    surf: '85m²',
    cap: 6,
    access: 'boîte à clé',
    jacuzzi: false,
    clim: false,
    four: false,
    peignoir: false,
    stars: 4,
    note: 4.97,
  },
  louvre: {
    name: 'Suite Louvre',
    emoji: '🏛️',
    addr: '11 r. des Halles · 75001',
    surf: '55m²',
    cap: 4,
    access: 'boîte à clé',
    jacuzzi: true,
    clim: true,
    four: false,
    peignoir: true,
    stars: 5,
    note: 4.98,
  },
  palaisroyal: {
    name: 'Suite Palais Royal',
    emoji: '👑',
    addr: '11 r. des Halles · 75001',
    surf: '65m²',
    cap: 4,
    access: 'boîte à clé',
    jacuzzi: true,
    clim: true,
    four: false,
    peignoir: true,
    stars: 5,
    note: 4.97,
  },
  champsElysees: {
    name: 'Champs-Élysées',
    emoji: '⭐',
    addr: '23 av. Wagram · 75017',
    surf: '70m²',
    cap: 6,
    access: 'boîte à clé',
    jacuzzi: true,
    clim: true,
    four: false,
    peignoir: true,
    stars: 5,
    note: 4.99,
  },
  opera: {
    name: 'Suite Opéra',
    emoji: '🎭',
    addr: '7 r. Pasquier · 75008',
    surf: '50m²',
    cap: 4,
    access: 'digicode',
    jacuzzi: true,
    clim: true,
    four: true,
    peignoir: true,
    stars: 5,
    note: 4.99,
  },
  concorde: {
    name: 'Suite Concorde',
    emoji: '🕊️',
    addr: '7 r. Pasquier · 75008',
    surf: '50m²',
    cap: 4,
    access: 'digicode',
    jacuzzi: true,
    clim: true,
    four: true,
    peignoir: true,
    stars: 5,
    note: 4.98,
  },
  madeleine: {
    name: 'Suite Madeleine',
    emoji: '💎',
    addr: '7 r. Pasquier · 75008',
    surf: '90m²',
    cap: 6,
    access: 'digicode',
    jacuzzi: true,
    clim: true,
    four: true,
    peignoir: true,
    stars: 5,
    note: 4.99,
  },
};
const APT_KEYS = Object.keys(APTS);

const LEVELS = {
  1: {
    label: 'Débutant',
    color: '#008A05',
    bg: '#F0FFF4',
    convCount: 3,
    qPerConv: 2,
    mixLang: false,
  },
  2: {
    label: 'Confirmé',
    color: '#E65C00',
    bg: '#FFF8F0',
    convCount: 5,
    qPerConv: 3,
    mixLang: true,
  },
  3: {
    label: 'Avancé',
    color: '#1565C0',
    bg: '#EFF6FF',
    convCount: 8,
    qPerConv: 4,
    mixLang: true,
  },
  4: {
    label: 'Expert',
    color: '#6A1B9A',
    bg: '#FAF5FF',
    convCount: 8,
    qPerConv: 5,
    mixLang: true,
  },
};

const NAMES = [
  'Sophie',
  'Emma',
  'Marie',
  'Léa',
  'James',
  'Carlos',
  'Yuki',
  'María',
  'Amina',
  'Hannah',
  'Pierre',
  'Thomas',
  'Lin',
  'Fatou',
  'Rachel',
  'David',
];
const FLAGS = [
  '🇫🇷',
  '🇬🇧',
  '🇺🇸',
  '🇩🇪',
  '🇪🇸',
  '🇮🇹',
  '🇯🇵',
  '🇨🇳',
  '🇲🇦',
  '🇧🇷',
  '🇦🇺',
  '🇨🇦',
  '🇧🇪',
  '🇸🇦',
  '🇳🇱',
  '🇰🇷',
];

// ── QUESTIONS STATIQUES (par logique de fil conducteur) ─────────────────────
// Chaque apt a des SCÉNARIOS: séquences de questions liées
function buildScenarios(aptId) {
  const a = APTS[aptId];
  const nm = a.name;
  const scenarios = {
    // SCÉNARIO 1: Arrivée (fil: check-in → accès → code → installation)
    arrivee_fr: [
      {
        priority: 'high',
        topic: 'checkin',
        lang: 'fr',
        clientMsg: `Bonjour ! On arrive demain soir vers 22h, comment ça se passe pour l'entrée ?`,
        question: `Arrivée tardive — protocole accès ${nm} ?`,
        options:
          a.access === 'boîte à clé'
            ? [
                'Boîte à clé sécurisée — je vous envoie le code avant votre arrivée',
                'Un agent sera présent pour vous accueillir',
                "L'accès est impossible après 20h",
                "Appelez le gardien de l'immeuble",
              ]
            : [
                'Serrure à digicode — je vous envoie le code avant votre arrivée',
                'Un agent sera présent pour vous accueillir',
                "L'accès est impossible après 20h",
                'Une clé vous sera remise en main propre',
              ],
        correct: 0,
        explanation: `${nm} : ${a.access}. BnbDesk transmet le code d'accès avant l'arrivée. Autonome 24h/24.`,
        follow: `Super ! Et le check-out, c'est à quelle heure ?`,
      },
      {
        priority: 'med',
        topic: 'checkout',
        lang: 'fr',
        clientMsg: `Super ! Et le check-out, c'est à quelle heure ?`,
        question: `Heure de départ — que répondre ?`,
        options: [
          'Avant 11h00 — je vous confirme par message la veille',
          'Avant 12h00 (midi)',
          "Pas d'heure fixe, c'est flexible",
          'Avant 14h00',
        ],
        correct: 0,
        explanation: `Check-out avant 11h00. BnbDesk confirme et coordonne avec l'équipe ménage.`,
        follow: `On a des valises lourdes, est-ce qu'on peut laisser nos bagages après ?`,
      },
      {
        priority: 'low',
        topic: 'bagages',
        lang: 'fr',
        clientMsg: `On a des valises lourdes, est-ce qu'on peut laisser nos bagages après le check-out ?`,
        question: `Conservation bagages — réponse ?`,
        options: [
          'Je me renseigne et vous reviens rapidement avec une solution',
          'Oui, pas de problème, laissez-les',
          'Non, impossible, partez à 11h exactement',
          'Utilisez un service Luggage Hero en ville',
        ],
        correct: 0,
        explanation: `BnbDesk vérifie la disponibilité avec l'équipe terrain et revient au client. Jamais promettre sans confirmer.`,
        follow: null,
      },
    ],
    arrivee_en: [
      {
        priority: 'high',
        topic: 'checkin',
        lang: 'en',
        clientMsg: `Hi! We're arriving late tomorrow around 10 PM. How does check-in work?`,
        question: `Late arrival — what to say?`,
        options:
          a.access === 'boîte à clé'
            ? [
                "Key lockbox — I'll send you the code before arrival, fully autonomous",
                'A team member will be there',
                'No access after 8 PM',
                "You'll need to call the building concierge",
              ]
            : [
                "Digital door code — I'll send it before arrival, fully autonomous",
                'A team member will be there',
                'No access after 8 PM',
                'A key will be handed to you in person',
              ],
        correct: 0,
        explanation: `${nm} uses a ${a.access}. BnbDesk sends the code before arrival. 24/7 autonomous access.`,
        follow: `Great! And what time is check-out?`,
      },
      {
        priority: 'med',
        topic: 'checkout',
        lang: 'en',
        clientMsg: `Great! And what time is check-out?`,
        question: `Check-out time — correct answer?`,
        options: [
          "Before 11:00 AM — I'll confirm by message the evening before",
          'Before 12:00 PM (noon)',
          'No fixed time, flexible',
          'Before 2:00 PM',
        ],
        correct: 0,
        explanation: `Check-out before 11 AM. BnbDesk confirms and coordinates with the cleaning team.`,
        follow: `Can we request a late check-out?`,
      },
      {
        priority: 'low',
        topic: 'late_checkout',
        lang: 'en',
        clientMsg: `Is a late check-out possible? Our flight is at 3 PM.`,
        question: `Late checkout request — how to handle?`,
        options: [
          'Check availability with the team and get back to you within the hour',
          'Yes, of course, no problem',
          'Absolutely not possible',
          'Late checkout is €50 extra',
        ],
        correct: 0,
        explanation: `BnbDesk checks with the cleaning team schedule and gets back to the client. Never confirm without checking.`,
        follow: null,
      },
    ],

    // SCÉNARIO 2: Ménage / Propreté (fil: signalement → documentation → coordination → suivi)
    menage_fr: [
      {
        priority: 'high',
        topic: 'proprete',
        lang: 'fr',
        clientMsg: `On vient d'arriver et l'appartement n'est pas propre — il y a encore des affaires du précédent locataire.`,
        question: `Réclamation propreté à l'arrivée — réaction ?`,
        options: [
          "S'excuser sincèrement, demander des photos, et contacter immédiatement l'équipe ménage pour intervention urgente",
          "Dire que ce n'est pas possible, l'appartement est toujours propre",
          'Leur suggérer de nettoyer eux-mêmes',
          'Les rediriger directement vers Airbnb',
        ],
        correct: 0,
        explanation: `Propreté = urgence. BnbDesk coordonne l'équipe ménage pour une intervention rapide et documente l'incident.`,
        follow: `L'équipe peut venir dans combien de temps ?`,
      },
      {
        priority: 'high',
        topic: 'coordination_menage',
        lang: 'fr',
        clientMsg: `L'équipe peut venir dans combien de temps ?`,
        question: `Délai intervention ménage — que promettre ?`,
        options: [
          "Je contacte l'équipe maintenant et vous confirme l'heure précise dans 15 minutes",
          'Dans 2 heures maximum, je vous le promets',
          "Aujourd'hui c'est impossible, on arrange ça demain",
          "L'équipe sera là dans 30 minutes",
        ],
        correct: 0,
        explanation: `BnbDesk contacte l'équipe terrain, obtient une heure réelle et confirme au client. Pas de promesse non vérifiée.`,
        follow: `D'accord. Et pour compenser ce désagrément ?`,
      },
      {
        priority: 'med',
        topic: 'compensation',
        lang: 'fr',
        clientMsg: `D'accord. Et pour compenser ce désagrément ?`,
        question: `Demande de compensation — comment gérer ?`,
        options: [
          'Reconnaître le désagrément, signaler au propriétaire et revenir avec une proposition concrète',
          'Offrir immédiatement un remboursement de 50€',
          "Dire qu'aucune compensation n'est possible",
          'Rediriger vers Airbnb pour signalement',
        ],
        correct: 0,
        explanation: `BnbDesk remonte au propriétaire/directeur. Jamais promettre une compensation sans validation. Empathie + suivi.`,
        follow: null,
      },
    ],
    menage_en: [
      {
        priority: 'high',
        topic: 'proprete',
        lang: 'en',
        clientMsg: `We just arrived and the apartment hasn't been cleaned. There are towels from the previous guests.`,
        question: `Cleanliness on arrival — first response?`,
        options: [
          'Sincerely apologize, ask for photos, immediately contact the cleaning team for urgent intervention',
          "Deny it's possible — the apartment is always clean",
          'Suggest they tidy up themselves',
          'Direct them to contact Airbnb',
        ],
        correct: 0,
        explanation: `Cleanliness = emergency. BnbDesk coordinates the cleaning team for rapid intervention and documents the incident.`,
        follow: `How long until someone can come?`,
      },
      {
        priority: 'high',
        topic: 'coordination_menage',
        lang: 'en',
        clientMsg: `How long until someone can come?`,
        question: `Cleaning team ETA — what to say?`,
        options: [
          "I'm contacting the team now and will confirm the exact time in 15 minutes",
          'Within 2 hours, I promise',
          "We can't arrange anything today, tomorrow is the earliest",
          'The team will be there in 30 minutes',
        ],
        correct: 0,
        explanation: `BnbDesk contacts the terrain team, gets a real time and confirms with the client. No unverified promises.`,
        follow: `Also, I think I'll leave a bad review.`,
      },
      {
        priority: 'high',
        topic: 'review',
        lang: 'en',
        clientMsg: `I'm going to leave a bad review unless this is resolved quickly.`,
        question: `Review threat during incident — response?`,
        options: [
          'Acknowledge frustration, assure urgent resolution, and follow up personally once done',
          'Beg them not to leave a review',
          'Say they have no right to leave a review',
          'Ignore and focus only on the cleaning',
        ],
        correct: 0,
        explanation: `Stay calm. Resolve the issue, follow up to confirm it's done. Good resolution prevents bad reviews.`,
        follow: null,
      },
    ],

    // SCÉNARIO 3: Services (fil: demande → orientation concierge → coordination → confirmation)
    services_fr: [
      {
        priority: 'med',
        topic: 'concierge',
        lang: 'fr',
        clientMsg: `Bonjour, on aimerait avoir une table dans un bon restaurant ce soir pour 4 personnes. Vous pouvez arranger ça ?`,
        question: `Demande restaurant — rôle BnbDesk ?`,
        options: [
          'Mettre en contact avec notre concierge partenaire qui gère les réservations et expériences à Paris',
          'Appeler le restaurant directement pour eux',
          'Leur envoyer une liste Google Maps',
          'Leur dire de se débrouiller',
        ],
        correct: 0,
        explanation: `BnbDesk met le client en contact avec le concierge partenaire, qui gère restaurants, taxis, visites, expériences.`,
        follow: `Super ! Et pour un taxi vers l'aéroport demain matin à 5h ?`,
      },
      {
        priority: 'med',
        topic: 'transfer',
        lang: 'fr',
        clientMsg: `Super ! Et pour un taxi vers l'aéroport demain matin à 5h ?`,
        question: `Transfert aéroport — comment coordonner ?`,
        options: [
          'Je transmets la demande au concierge partenaire qui confirme le véhicule et le tarif, je reviens vers vous',
          'Je réserve le taxi directement pour vous',
          "Ce service n'est pas disponible",
          'Utilisez Uber ou G7 directement',
        ],
        correct: 0,
        explanation: `BnbDesk transmet au concierge partenaire, s'assure de la confirmation et informe le client. Coordination, pas exécution directe.`,
        follow: `Et un lit bébé, c'est possible pour notre prochain séjour ?`,
      },
      {
        priority: 'low',
        topic: 'equipement',
        lang: 'fr',
        clientMsg: `Et un lit bébé pour notre petite de 18 mois, c'est possible ?`,
        question: `Lit bébé — procédure ?`,
        options: [
          "Service disponible, payant — je coordonne avec l'équipe terrain pour l'installation avant votre arrivée",
          "Oui, c'est inclus et gratuit",
          "Non, ce service n'existe pas",
          'Apportez le vôtre',
        ],
        correct: 0,
        explanation: `Lit bébé = service à la carte payant. BnbDesk coordonne avec l'équipe terrain pour l'installation.`,
        follow: null,
      },
    ],
    services_en: [
      {
        priority: 'med',
        topic: 'concierge',
        lang: 'en',
        clientMsg: `Hi! We'd love a table at a nice restaurant tonight for 4 people. Can you help?`,
        question: `Restaurant request — BnbDesk role?`,
        options: [
          'Connect you with our concierge partner who handles reservations and Paris experiences',
          'Call the restaurant directly for you',
          'Send a Google Maps list',
          'Tell them to handle it themselves',
        ],
        correct: 0,
        explanation: `BnbDesk connects the client with the concierge partner, who manages restaurants, taxis, tours, and experiences.`,
        follow: `Great! And could you arrange an airport transfer for tomorrow at 5 AM?`,
      },
      {
        priority: 'med',
        topic: 'transfer',
        lang: 'en',
        clientMsg: `Could you arrange an airport transfer for tomorrow at 5 AM?`,
        question: `Airport transfer — coordination process?`,
        options: [
          "I'll pass the request to our concierge partner, who will confirm the vehicle and price — I'll get back to you",
          "I'll book the taxi directly",
          "This service isn't available",
          'Use Uber or G7 yourself',
        ],
        correct: 0,
        explanation: `BnbDesk passes to the concierge partner, ensures confirmation and informs the client. Coordination, not direct execution.`,
        follow: `Perfect. What about a birthday decoration for my partner?`,
      },
      {
        priority: 'low',
        topic: 'decoration',
        lang: 'en',
        clientMsg: `It's my partner's birthday. Can you arrange a decoration in the apartment?`,
        question: `Birthday decoration — how to handle?`,
        options: [
          'Paid extra service — I coordinate with the terrain team and concierge for setup before arrival',
          'Yes, included at no charge',
          'Not possible',
          'Order from Amazon and set it up yourself',
        ],
        correct: 0,
        explanation: `Decoration = paid extra service. BnbDesk coordinates the terrain team and concierge. Confirm timing and details.`,
        follow: null,
      },
    ],

    // SCÉNARIO 4: Urgences techniques (fil: signalement → diagnostic → escalade → suivi)
    urgence_fr: [
      {
        priority: 'high',
        topic: 'wifi',
        lang: 'fr',
        clientMsg: `Depuis hier soir le wifi ne fonctionne plus du tout. On télétravaille, c'est urgent !`,
        question: `Panne wifi urgente — première action ?`,
        options: [
          "S'excuser, guider pour redémarrer la box (bouton derrière), et rester en ligne pour confirmer la résolution",
          "Dire que ce n'est pas notre responsabilité, appeler l'opérateur",
          'Attendre le lendemain',
          'Envoyer un technicien demain',
        ],
        correct: 0,
        explanation: `BnbDesk guide le redémarrage en temps réel. Si échec → escalade immédiate à l'équipe terrain/maintenance.`,
        follow: `J'ai redémarré mais ça ne marche toujours pas.`,
      },
      {
        priority: 'high',
        topic: 'escalade_technique',
        lang: 'fr',
        clientMsg: `J'ai redémarré mais ça ne marche toujours pas.`,
        question: `Wifi toujours en panne — que faire ?`,
        options: [
          "Escalader immédiatement à l'équipe maintenance, suivre l'intervention et tenir le client informé en temps réel",
          "Leur dire d'utiliser leurs données mobiles",
          'Attendre et espérer que ça revienne seul',
          "Contacter l'opérateur internet",
        ],
        correct: 0,
        explanation: `BnbDesk escalade à l'équipe technique, suit l'intervention et communique au client. Jamais laisser sans nouvelles.`,
        follow: `Merci. Et le détecteur de fumée bipe depuis ce matin aussi !`,
      },
      {
        priority: 'high',
        topic: 'urgence_securite',
        lang: 'fr',
        clientMsg: `Et le détecteur de fumée bipe sans arrêt depuis ce matin !`,
        question: `Détecteur de fumée bipe — protocole ?`,
        options: [
          "Vérifier s'il y a de la fumée/danger, guider pour localiser le détecteur, escalader immédiatement à l'équipe terrain",
          "Dire d'enlever les piles",
          "Ignorer, c'est probablement une fausse alarme",
          'Planifier une visite technique la semaine prochaine',
        ],
        correct: 0,
        explanation: `Sécurité = priorité absolue. Vérifier danger réel, guider le client, escalader immédiatement à l'équipe terrain.`,
        follow: null,
      },
    ],
    urgence_en: [
      {
        priority: 'high',
        topic: 'urgence_eau',
        lang: 'en',
        clientMsg: `Water is leaking from the ceiling in the bathroom! It's getting worse.`,
        question: `Water leak — emergency protocol?`,
        options: [
          'Immediately escalate to the terrain team and emergency contacts, ask client for photos, follow up in real time',
          'Ask them to wait until morning',
          'Tell them to call the building management themselves',
          "Check if it's really serious first",
        ],
        correct: 0,
        explanation: `Water leak = absolute emergency. Immediate escalation + photo documentation + real-time client updates.`,
        follow: `The team isn't picking up! What do I do?`,
      },
      {
        priority: 'high',
        topic: 'escalade_urgence',
        lang: 'en',
        clientMsg: `I can't reach anyone from the team! The water is still dripping.`,
        question: `Team unreachable in emergency — next step?`,
        options: [
          'Try all backup contacts, escalate to the director, and guide client on stopping water at the source if possible',
          'Tell them to call a plumber themselves',
          'Submit a maintenance ticket online',
          "Say you'll handle it tomorrow morning",
        ],
        correct: 0,
        explanation: `BnbDesk has backup escalation chain. Try all contacts, escalate to director, guide client actively. Never go silent.`,
        follow: `There's also a gas smell now.`,
      },
      {
        priority: 'high',
        topic: 'gaz',
        lang: 'en',
        clientMsg: `Now I smell gas in the apartment too!`,
        question: `Gas smell — immediate response?`,
        options: [
          "Tell client to EVACUATE IMMEDIATELY, call 18 (fire brigade), don't touch switches — then escalate to director",
          'Open windows and wait to see if the smell goes away',
          'Check if the oven was left on',
          'Call a maintenance person tomorrow',
        ],
        correct: 0,
        explanation: `Gas = life-threatening emergency. Evacuate + call 18 FIRST, then notify director. Client safety above all.`,
        follow: null,
      },
    ],

    // SCÉNARIO 5: Équipements & infos pratiques (fil: question spécifique apt → info précise → upsell service)
    info_fr: [
      {
        priority: 'med',
        topic: 'jacuzzi',
        lang: 'fr',
        clientMsg: `Bonjour, on voulait confirmer — il y a bien un jacuzzi dans l'appartement ?`,
        question: `Jacuzzi — réponse pour ${nm} ?`,
        options: a.jacuzzi
          ? [
              'Oui — jacuzzi privatif avec télévision intégrée, disponible dès votre arrivée',
              'Non, pas de jacuzzi dans cette suite',
              "Jacuzzi en accès commun dans l'immeuble",
              'Sur demande et réservation anticipée',
            ]
          : [
              "Non — cette suite dispose d'une douche à l'italienne uniquement, pas de jacuzzi",
              'Oui, jacuzzi privatif',
              'Jacuzzi en commun',
              'Sur demande',
            ],
        correct: 0,
        explanation: a.jacuzzi
          ? `${nm} : jacuzzi privatif avec TV intégrée.`
          : `${nm} : douche à l'italienne. Pas de jacuzzi dans cette suite.`,
        follow: `Et la climatisation, elle fonctionne ?`,
      },
      {
        priority: 'low',
        topic: 'clim',
        lang: 'fr',
        clientMsg: `Et la climatisation, elle fonctionne bien pour l'été ?`,
        question: `Climatisation — info pour ${nm} ?`,
        options: a.clim
          ? [
              'Oui — climatisation réversible (froid en été, chauffage en hiver), incluse et opérationnelle',
              'Non, pas de clim dans cette suite',
              'Ventilateur uniquement',
              'Climatisation portable disponible sur demande',
            ]
          : [
              "Non — cette suite n'a pas de climatisation. Chauffage central inclus.",
              'Oui, clim réversible',
              'Ventilateur fourni',
              'Clim sur demande',
            ],
        correct: 0,
        explanation: a.clim
          ? 'Climatisation réversible incluse.'
          : 'Pas de climatisation — chauffage central uniquement.',
        follow: `On est 5 personnes, on rentrera bien dans l'appartement ?`,
      },
      {
        priority: 'med',
        topic: 'capacite',
        lang: 'fr',
        clientMsg: `On est ${
          a.cap >= 5 ? 5 : 3
        } personnes au total, on rentrera bien dans l'appartement ?`,
        question: `Capacité — ${a.cap >= 5 ? 5 : 3} personnes dans ${nm} ?`,
        options:
          a.cap >= 5
            ? [
                `Oui — la suite accueille jusqu'à ${a.cap} voyageurs, vous êtes dans la capacité`,
                `Non, ${a.cap} personnes maximum seulement`,
                `Illimité`,
                `Selon la configuration`,
              ]
            : a.cap >= 3
            ? [
                `Oui — capacité max ${a.cap} voyageurs, vous rentrez`,
                `Non, dépassement de capacité`,
                `Pas de limite`,
                `Selon les cas`,
              ]
            : [
                `Non — capacité max ${a.cap} voyageurs, vous dépassez la limite`,
                `Oui, pas de problème`,
                `Illimité`,
                `Selon les cas`,
              ],
        correct: 0,
        explanation: `${nm} : capacité maximale ${a.cap} voyageurs.`,
        follow: null,
      },
    ],
    info_en: [
      {
        priority: 'med',
        topic: 'jacuzzi',
        lang: 'en',
        clientMsg: `Quick question — is there definitely a jacuzzi in the apartment?`,
        question: `Jacuzzi — correct answer for ${nm}?`,
        options: a.jacuzzi
          ? [
              'Yes — private jacuzzi with built-in TV, available from check-in',
              'No jacuzzi in this suite',
              'Shared jacuzzi in the building',
              'On request with advance reservation',
            ]
          : [
              'No — this suite has an Italian walk-in shower only, no jacuzzi',
              'Yes, private jacuzzi',
              'Shared jacuzzi',
              'On request',
            ],
        correct: 0,
        explanation: a.jacuzzi
          ? `${nm}: private jacuzzi with built-in TV.`
          : `${nm}: Italian shower only. No jacuzzi in this suite.`,
        follow: `What about air conditioning?`,
      },
      {
        priority: 'low',
        topic: 'clim',
        lang: 'en',
        clientMsg: `Is there air conditioning for the summer?`,
        question: `A/C — info for ${nm}?`,
        options: a.clim
          ? [
              'Yes — reversible A/C (cooling in summer, heating in winter), included and operational',
              'No A/C in this suite',
              'Fan only',
              'Portable A/C on request',
            ]
          : [
              'No — this suite has no A/C. Central heating is included.',
              'Yes, reversible A/C',
              'Fan provided',
              'A/C on request',
            ],
        correct: 0,
        explanation: a.clim
          ? 'Reversible A/C included.'
          : 'No A/C — central heating only.',
        follow: `Perfect. Are bathrobes provided?`,
      },
      {
        priority: 'low',
        topic: 'linge',
        lang: 'en',
        clientMsg: `Are bathrobes and towels provided in the apartment?`,
        question: `Linen & bathrobes — info for ${nm}?`,
        options: a.peignoir
          ? [
              'Yes — Le Jacquard Français bathrobes + full hotel linen provided (bath sheets, towels, bath mat, face cloths)',
              'No, bring your own',
              'Towels only, no bathrobes',
              'On request only',
            ]
          : [
              'Hotel linen provided (Le Jacquard Français) — no bathrobes in this suite',
              'Bring your own',
              'Bathrobes included',
              'On request',
            ],
        correct: 0,
        explanation: a.peignoir
          ? 'Le Jacquard Français linen + bathrobes included.'
          : 'Le Jacquard Français linen included. No bathrobes in this suite.',
        follow: null,
      },
    ],

    // SCÉNARIO 6: Annulations & réclamations (fil: signalement → procédure → empathie → résolution)
    reclamation_fr: [
      {
        priority: 'med',
        topic: 'annulation',
        lang: 'fr',
        clientMsg: `Bonjour, je dois annuler ma réservation suite à un problème de santé. Comment procéder ?`,
        question: `Annulation — comment orienter le client ?`,
        options: [
          "Exprimer de la compréhension, orienter vers la plateforme Airbnb pour l'annulation, et proposer de l'aide si besoin",
          'Annuler directement dans le système',
          "Dire que c'est impossible",
          'Proposer un remboursement immédiat',
        ],
        correct: 0,
        explanation: `Les annulations se gèrent via Airbnb. BnbDesk oriente, accompagne et exprime de l'empathie. Ne peut pas traiter directement.`,
        follow: `La politique d'annulation est très stricte, je vais perdre mon argent.`,
      },
      {
        priority: 'med',
        topic: 'litige',
        lang: 'fr',
        clientMsg: `C'est vraiment injuste, je vais perdre tout l'argent alors que c'est pour raisons médicales.`,
        question: `Client mécontent de la politique — réaction ?`,
        options: [
          "Exprimer de l'empathie, expliquer qu'on remonte la situation au propriétaire, proposer d'aider à documenter la demande sur Airbnb",
          "Dire que ce n'est pas notre problème",
          'Promettre un remboursement',
          'Raccrocher',
        ],
        correct: 0,
        explanation: `BnbDesk fait le lien entre le client et le propriétaire. Empathie + aide concrète pour la procédure Airbnb. Jamais promettre.`,
        follow: `Merci de votre compréhension. Y a-t-il autre chose que vous puissiez faire ?`,
      },
      {
        priority: 'low',
        topic: 'suivi',
        lang: 'fr',
        clientMsg: `Y a-t-il autre chose que vous puissiez faire concrètement pour m'aider ?`,
        question: `Client cherche aide supplémentaire — réponse ?`,
        options: [
          "Proposer d'alerter le propriétaire, d'aider à rédiger le message Airbnb et de faire un suivi du dossier",
          "Dire qu'on a fait le maximum",
          'Proposer une réduction sur le prochain séjour sans validation',
          'Transférer au support Airbnb directement',
        ],
        correct: 0,
        explanation: `BnbDesk coordonne avec le propriétaire et accompagne le client dans la démarche. Rôle de gestionnaire, pas de décideur.`,
        follow: null,
      },
    ],
    reclamation_en: [
      {
        priority: 'med',
        topic: 'annulation',
        lang: 'en',
        clientMsg: `Hi, I need to cancel my booking due to a medical emergency. What's the process?`,
        question: `Cancellation request — how to handle?`,
        options: [
          'Express empathy, direct to Airbnb for the cancellation, offer to help with documentation if needed',
          'Cancel directly in the system',
          "Say it's impossible",
          'Offer an immediate refund',
        ],
        correct: 0,
        explanation: `Cancellations go through Airbnb. BnbDesk guides, supports, and empathizes. Cannot process directly.`,
        follow: `The cancellation policy is so strict — I'll lose all my money.`,
      },
      {
        priority: 'high',
        topic: 'litige',
        lang: 'en',
        clientMsg: `This is really unfair. It's a medical emergency and I'll lose everything I paid.`,
        question: `Client angry about policy — response?`,
        options: [
          'Empathize fully, escalate to the property owner, offer to help document the case on Airbnb',
          "Say it's not our problem",
          'Promise a refund',
          'End the conversation',
        ],
        correct: 0,
        explanation: `BnbDesk is the liaison between client and owner. Empathy + concrete help with Airbnb process. Never promise refunds.`,
        follow: `Can you at least speak to the owner on my behalf?`,
      },
      {
        priority: 'med',
        topic: 'escalade_proprietaire',
        lang: 'en',
        clientMsg: `Can you contact the owner directly on my behalf?`,
        question: `Client asks BnbDesk to contact owner — role?`,
        options: [
          "Yes — I'll flag this urgently to the property owner with your full situation and follow up with you",
          'No, we have no contact with the owner',
          'We can only act through Airbnb',
          'This is outside our scope',
        ],
        correct: 0,
        explanation: `BnbDesk has a direct line to the property owner. This is exactly its role: relay urgent client situations.`,
        follow: null,
      },
    ],
  };

  return scenarios;
}

function getScenarioForSession(aptId, level, sessionIndex) {
  const scenarios = buildScenarios(aptId);
  const lvl = LEVELS[level] || LEVELS[1];
  const preferLang = lvl.mixLang ? (Math.random() > 0.5 ? 'en' : 'fr') : 'fr';
  const scenarioKeys = Object.keys(scenarios).filter((k) =>
    k.endsWith(preferLang === 'en' ? '_en' : '_fr')
  );
  if (scenarioKeys.length === 0) return [];
  const key = scenarioKeys[sessionIndex % scenarioKeys.length];
  const scenario = scenarios[key] || [];
  const count = Math.min(lvl.qPerConv, scenario.length);
  return scenario.slice(0, count);
}

// ── GÉNÉRATEUR IA ─────────────────────────────────────────────────
async function fetchAIQuestions(aptId, level, lang, sessionIndex) {
  const a = APTS[aptId];
  const lvl = LEVELS[level] || LEVELS[1];
  const fr = lang !== 'en';
  const count = lvl.qPerConv;

  const scenarioThemes = [
    'arrivée et accès autonome',
    'ménage et coordination équipe terrain',
    'services via concierge partenaire',
    'urgences techniques et maintenance',
    "informations sur l'appartement et équipements",
    'réclamations clients et litiges',
    'demandes spéciales et événements',
    'coordination avec propriétaire et syndics',
  ];
  const theme = scenarioThemes[sessionIndex % scenarioThemes.length];

  const sys = `Tu génères des QCM de formation pour agents BnbDesk — service de gestion opérationnelle à distance, Séjours Parisiens Paris.

RÔLE BNBDESK (crucial):
• BnbDesk est le GESTIONNAIRE OPÉRATIONNEL, pas le concierge
• BnbDesk répond aux clients et coordonne tous les intervenants
• Pour restaurants/taxis/visites → met en contact avec le CONCIERGE PARTENAIRE
• Pour ménage → coordonne l'ÉQUIPE MÉNAGE et s'assure que c'est fait
• Pour maintenance → coordonne l'ÉQUIPE TERRAIN et suit l'intervention
• BnbDesk ne fait jamais directement mais coordonne et s'assure du résultat

APPARTEMENT: ${a.name} | ${a.addr} | ${a.surf} | max ${a.cap}p
jacuzzi:${a.jacuzzi ? 'OUI' : 'NON'} | clim:${a.clim ? 'OUI' : 'NON'} | accès:${
    a.access
  } | four séparé:${a.four ? 'OUI' : 'NON'} | peignoirs:${
    a.peignoir ? 'OUI' : 'NON'
  }
Check-in:15h | Check-out:11h | Équipe 8h-20h | Linge Le Jacquard Français | Nespresso

THÈME DE LA CONVERSATION: ${theme}
NIVEAU: ${level}/4 (${lvl.label}) | LANGUE: ${fr ? 'FRANÇAIS' : 'ENGLISH'}${
    level >= 3 ? ' | Inclure situations difficiles/urgences' : ''
  } 

IMPORTANT: Les ${count} questions doivent former un FIL CONDUCTEUR logique sur le thème "${theme}". La conversation doit progresser naturellement: question initiale → complication → résolution. Le "follow" de chaque question doit être le "clientMsg" naturel de la suivante.

JSON strict sans markdown:
[{"priority":"high|med|low","clientMsg":"message client","question":"question pour l'agent ≤8 mots","options":["bonne réponse","mauvaise B","mauvaise C","mauvaise D"],"correct":0,"explanation":"explication courte du rôle BnbDesk","topic":"mot-clé","follow":"message de suivi naturel ou null"}]`;

  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1000,
      system: sys,
      messages: [
        {
          role: 'user',
          content: `Génère ${count} questions sur "${theme}" pour ${a.name} niveau ${level}`,
        },
      ],
    }),
  });
  if (!r.ok) throw new Error('api');
  const d = await r.json();
  const txt = d.content?.find((b) => b.type === 'text')?.text || '[]';
  const parsed = JSON.parse(txt.replace(/```json|```/g, '').trim());
  if (!Array.isArray(parsed) || !parsed.length) throw new Error('parse');
  return parsed;
}

// ── COMPOSANTS UI ─────────────────────────────────────────────────

function Header({ trainee, level, scores, elapsed, urgN }) {
  const fmt = (s) =>
    `${Math.floor(s / 60)
      .toString()
      .padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  const acc =
    scores.total > 0 ? Math.round((scores.correct / scores.total) * 100) : null;
  const spd =
    scores.total > 0 ? Math.round(scores.speedSum / scores.total) : null;
  const glob = acc !== null ? Math.round(acc * 0.6 + (spd || 0) * 0.4) : null;

  return (
    <div className="header-bnb">
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div className="logo-text">
          Bnb<span>Desk</span>
        </div>
        <div style={{ height: 28, width: 1, background: '#EBEBEB' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: `linear-gradient(135deg,${C.or},${C.orLight})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {(trainee || '?')[0].toUpperCase()}
          </div>
          <span style={{ fontSize: 14, fontWeight: 500, color: C.noir }}>
            {trainee}
          </span>
          {level && (
            <span
              style={{
                fontSize: 11,
                padding: '2px 8px',
                borderRadius: 12,
                background: LEVELS[level]?.bg,
                color: LEVELS[level]?.color,
                fontWeight: 600,
              }}
            >
              {LEVELS[level]?.label}
            </span>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {urgN > 0 && (
          <div className="pill-urgent pulse">
            🔴 {urgN} client{urgN > 1 ? 's' : ''} attend{urgN > 1 ? 'ent' : ''}
          </div>
        )}
        {[
          {
            l: 'Score',
            v: glob !== null ? glob + '%' : '—',
            c:
              glob === null
                ? C.g60
                : glob >= 75
                ? C.green
                : glob >= 50
                ? '#E65C00'
                : C.red,
          },
          {
            l: 'Précision',
            v: acc !== null ? acc + '%' : '—',
            c:
              acc === null
                ? C.g60
                : acc >= 80
                ? C.green
                : acc >= 60
                ? '#E65C00'
                : C.red,
          },
        ].map((s, i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: C.g60, fontWeight: 500 }}>
              {s.l}
            </div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: s.c,
                lineHeight: 1.2,
              }}
            >
              {s.v}
            </div>
          </div>
        ))}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            border: `1px solid ${C.g10}`,
            borderRadius: 20,
            fontSize: 13,
            fontWeight: 600,
            color: C.g80,
          }}
        >
          <span style={{ fontSize: 12 }}>⏱</span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {fmt(elapsed)}
          </span>
        </div>
      </div>
    </div>
  );
}

function ConvCard({ aptId, conv, isActive, onClick, tick }) {
  const a = APTS[aptId];
  const waitSec = conv.waitingSince
    ? Math.floor((Date.now() - conv.waitingSince) / 1000)
    : 0;
  const isReady = conv.activated && conv.questions.length > 0 && !conv.loading;
  const pri = conv.questions[conv.currentQ]?.priority || 'med';
  const lastMsg = conv.messages.filter((m) => m.role === 'client').slice(-1)[0];

  let cardClass = 'conv-card';
  if (!conv.activated) cardClass += ' pending';
  else if (isActive) cardClass += ' active';
  else if (conv.status === 'done') cardClass += ' done';
  else if (conv.status === 'waiting' && isReady) cardClass += ' waiting';

  const statusEl = !conv.activated ? (
    <span className="pill-idle">En attente</span>
  ) : conv.loading ? (
    <span className="pill-idle">⏳ Chargement</span>
  ) : conv.status === 'done' ? (
    <span className="pill-done">✓ Terminé</span>
  ) : conv.status === 'waiting' ? (
    <span className="pill-urgent">Nouveau !</span>
  ) : (
    <span className="pill-open">En cours</span>
  );

  return (
    <div
      className={cardClass}
      onClick={() => isReady && onClick(aptId)}
      style={{
        background: C.blanc,
        padding: 0,
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Barre or en haut si actif */}
      {isActive && <div className="or-bar" />}

      <div style={{ padding: '12px 14px' }}>
        {/* Header carte */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              className="avatar"
              style={{ background: C.g05, width: 36, height: 36, fontSize: 16 }}
            >
              {a.emoji}
            </div>
            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: C.noir,
                  lineHeight: 1.2,
                }}
              >
                {a.name}
              </div>
              <div style={{ fontSize: 11, color: C.g60 }}>
                {conv.guest || '—'}
              </div>
            </div>
          </div>
          {statusEl}
        </div>

        {/* Dernier message */}
        <div
          style={{ fontSize: 12, color: C.g60, lineHeight: 1.4, minHeight: 32 }}
        >
          {conv.loading && (
            <span className="pulse">Génération de la conversation…</span>
          )}
          {!conv.loading && lastMsg && (
            <span>
              {(lastMsg.text || '').slice(0, 72)}
              {(lastMsg.text || '').length > 72 ? '…' : ''}
            </span>
          )}
          {!conv.loading && !lastMsg && conv.activated && (
            <span style={{ color: C.g30 }}>En attente du client…</span>
          )}
        </div>
      </div>

      {/* Footer */}
      {isReady && conv.status !== 'done' && (
        <div
          style={{
            borderTop: `1px solid ${C.g05}`,
            padding: '8px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: C.g05,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                fontSize: 11,
                color:
                  pri === 'high' ? C.red : pri === 'med' ? '#E65C00' : C.green,
                fontWeight: 600,
              }}
            >
              {pri === 'high' ? '🔴' : pri === 'med' ? '🟡' : '🟢'}
            </span>
            <span style={{ fontSize: 11, color: C.g60 }}>
              Q{conv.currentQ + 1}/{conv.questions.length}
            </span>
          </div>
          {conv.status === 'waiting' && waitSec > 10 && (
            <span style={{ fontSize: 11, color: C.red, fontWeight: 600 }}>
              {waitSec}s
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function ChatView({ conv, apt, curQ, feedback, onAnswer, onNext }) {
  const messagesEnd = useRef(null);
  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conv?.messages?.length]);

  if (!conv)
    return (
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: C.g60,
          gap: 12,
          padding: 40,
        }}
      >
        <div style={{ fontSize: 48 }}>💬</div>
        <div style={{ fontSize: 16, fontWeight: 500, color: C.g80 }}>
          Sélectionnez une conversation
        </div>
        <div
          style={{
            fontSize: 13,
            color: C.g60,
            textAlign: 'center',
            maxWidth: 260,
          }}
        >
          Cliquez sur une conversation active dans la liste pour commencer à
          répondre
        </div>
      </div>
    );

  if (conv.loading)
    return (
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: C.g60,
          gap: 12,
          padding: 40,
        }}
      >
        <div className="pulse" style={{ fontSize: 48 }}>
          ⚡
        </div>
        <div style={{ fontSize: 15, fontWeight: 500, color: C.g80 }}>
          Génération de la conversation IA…
        </div>
      </div>
    );

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Conversation header — style Airbnb messages */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: `1px solid ${C.g10}`,
          background: C.blanc,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            className="avatar"
            style={{
              background: C.g05,
              width: 44,
              height: 44,
              fontSize: 22,
              border: `1px solid ${C.g10}`,
            }}
          >
            {apt.emoji}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 600, color: C.noir }}>
                {apt.name}
              </span>
              <span style={{ fontSize: 11, color: C.g60 }}>·</span>
              <span style={{ fontSize: 12, color: C.g60 }}>{conv.guest}</span>
              <span
                style={{
                  fontSize: 11,
                  padding: '2px 6px',
                  borderRadius: 4,
                  background: conv.lang === 'en' ? '#EFF6FF' : '#F0FFF4',
                  color: conv.lang === 'en' ? '#1565C0' : '#008A05',
                  fontWeight: 600,
                }}
              >
                {conv.lang === 'en' ? 'EN' : 'FR'}
              </span>
            </div>
            <div style={{ fontSize: 12, color: C.g60, marginTop: 2 }}>
              {apt.addr} · {apt.surf} · max {apt.cap}p
            </div>
          </div>
          {/* Info rapide */}
          <div
            style={{
              display: 'flex',
              gap: 4,
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
              maxWidth: 200,
            }}
          >
            {[
              apt.jacuzzi ? '✓ Jacuzzi' : '✗ Jacuzzi',
              apt.clim ? '✓ Clim' : '✗ Clim',
              apt.access,
              apt.four ? '✓ Four sep.' : 'Four 2-en-1',
              apt.peignoir ? '✓ Peignoirs' : '✗ Peignoirs',
            ].map((t, i) => (
              <span key={i} className="tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          background: C.blanc,
        }}
      >
        {conv.messages.map((m, i) => (
          <div
            key={i}
            className="slide-in"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems:
                m.role === 'agent'
                  ? 'flex-end'
                  : m.role === 'system'
                  ? 'center'
                  : 'flex-start',
            }}
          >
            {m.role === 'system' && (
              <div className="msg-bubble-system">{m.text}</div>
            )}
            {m.role === 'client' && (
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  alignItems: 'flex-end',
                  maxWidth: '70%',
                }}
              >
                <div
                  className="avatar"
                  style={{
                    background: C.g05,
                    width: 28,
                    height: 28,
                    fontSize: 14,
                    flexShrink: 0,
                    border: `1px solid ${C.g10}`,
                  }}
                >
                  👤
                </div>
                <div
                  className="msg-bubble-client"
                  style={{
                    padding: '10px 14px',
                    fontSize: 14,
                    lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>
              </div>
            )}
            {m.role === 'agent' && (
              <div style={{ maxWidth: '70%' }}>
                <div
                  className="msg-bubble-agent"
                  style={{
                    padding: '10px 14px',
                    fontSize: 14,
                    lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: C.g60,
                    marginTop: 3,
                    textAlign: 'right',
                  }}
                >
                  BnbDesk · Vous
                </div>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEnd} />
      </div>

      {/* Zone réponse */}
      {conv.status !== 'done' && curQ && (
        <div
          style={{
            borderTop: `1px solid ${C.g10}`,
            padding: '16px 20px',
            background: C.blanc,
          }}
        >
          {/* Question */}
          <div
            style={{
              marginBottom: 12,
              padding: '10px 14px',
              background: C.orPale,
              borderRadius: 10,
              borderLeft: `3px solid ${C.or}`,
              fontSize: 13,
              color: C.noirSoft,
              fontWeight: 500,
            }}
          >
            <span
              style={{
                color: C.or,
                fontSize: 11,
                fontWeight: 700,
                display: 'block',
                marginBottom: 2,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Votre réponse
            </span>
            {curQ.question}
          </div>

          {/* Options */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              marginBottom: 10,
            }}
          >
            {curQ.options.map((opt, i) => {
              let cls = 'opt-btn';
              if (feedback?.show) {
                if (i === feedback.correctIdx) cls += ' correct';
                else if (i === feedback.chosenIdx && !feedback.correct)
                  cls += ' wrong';
              }
              return (
                <button
                  key={i}
                  className={cls}
                  disabled={!!feedback?.show}
                  onClick={() => !feedback?.show && onAnswer(i)}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {feedback?.show && (
            <div
              className="fade-in"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 10,
                background: feedback.correct ? '#F0FFF4' : '#FFF0F2',
                border: `1px solid ${feedback.correct ? '#A7F3D0' : '#FFCDD2'}`,
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: feedback.correct ? C.green : C.red,
                  flex: 1,
                  lineHeight: 1.4,
                  fontWeight: 500,
                }}
              >
                {feedback.correct ? '✅ ' : '❌ '}
                {feedback.explanation}
              </div>
              <button
                className="btn-primary"
                onClick={onNext}
                style={{
                  padding: '8px 18px',
                  fontSize: 13,
                  whiteSpace: 'nowrap',
                }}
              >
                {conv.inFollow ? 'Suite →' : 'Question →'}
              </button>
            </div>
          )}
        </div>
      )}

      {conv.status === 'done' && (
        <div
          style={{
            padding: '20px',
            textAlign: 'center',
            background: `linear-gradient(135deg,${C.orPale},${C.blanc})`,
            borderTop: `1px solid ${C.g10}`,
          }}
        >
          <div style={{ fontSize: 24, marginBottom: 6 }}>✅</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: C.noir }}>
            Conversation terminée
          </div>
          <div style={{ fontSize: 13, color: C.g60, marginTop: 4 }}>
            Sélectionnez une autre conversation dans la liste
          </div>
        </div>
      )}
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState('login');
  const [inputName, setInputName] = useState('');
  const [trainee, setTrainee] = useState('');
  const [level, setLevel] = useState(1);
  const [convs, setConvs] = useState({});
  const [activeId, setActiveId] = useState(null);
  const [scores, setScores] = useState({
    correct: 0,
    total: 0,
    speedSum: 0,
    done: 0,
  });
  const [elapsed, setElapsed] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [history, setHistory] = useState([]);
  const [tick, setTick] = useState(0);
  const timerRef = useRef(null);
  const schedRefs = useRef([]);
  const sessionCountRef = useRef({}); // aptId -> session index

  useEffect(() => {
    if (screen !== 'sim') return;
    timerRef.current = setInterval(() => {
      setElapsed((e) => e + 1);
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [screen]);

  const loadQs = useCallback(async (aptId, lvl) => {
    const idx = sessionCountRef.current[aptId] || 0;
    sessionCountRef.current[aptId] = idx + 1;
    const cfg = LEVELS[lvl];
    const preferLang = cfg.mixLang ? (Math.random() > 0.5 ? 'en' : 'fr') : 'fr';
    // Try static scenarios first, then AI
    const staticQs = getScenarioForSession(aptId, lvl, idx);
    if (staticQs.length > 0 && idx < 4) {
      return { qs: staticQs, lang: preferLang, source: 'scenario' };
    }
    // AI for variety
    try {
      const aiQs = await fetchAIQuestions(aptId, lvl, preferLang, idx);
      return { qs: aiQs, lang: preferLang, source: 'ia' };
    } catch {
      const fallback = getScenarioForSession(aptId, lvl, idx + 1);
      return {
        qs: fallback.length ? fallback : staticQs,
        lang: preferLang,
        source: 'scenario',
      };
    }
  }, []);

  const startSim = useCallback(
    async (name, lvl) => {
      setTrainee(name);
      setLevel(lvl);
      setScores({ correct: 0, total: 0, speedSum: 0, done: 0 });
      setElapsed(0);
      setActiveId(null);
      setFeedback(null);
      schedRefs.current.forEach(clearTimeout);
      schedRefs.current = [];
      sessionCountRef.current = {};

      const shuffled = [...APT_KEYS].sort(() => Math.random() - 0.5);
      const namePool = [...NAMES].sort(() => Math.random() - 0.5);
      const flagPool = [...FLAGS].sort(() => Math.random() - 0.5);
      const mkGuest = (i) =>
        `${flagPool[i % FLAGS.length]} ${namePool[i % NAMES.length]}`;

      const base = {};
      APT_KEYS.forEach((id, i) => {
        base[id] = {
          aptId: id,
          guest: mkGuest(i),
          lang: 'fr',
          questions: [],
          currentQ: 0,
          inFollow: false,
          status: 'pending',
          activated: false,
          waitingSince: null,
          messages: [{ role: 'system', text: `— ${APTS[id].name} —` }],
          loading: false,
          source: 'scenario',
        };
      });
      setConvs(base);
      setScreen('sim');

      const cfg = LEVELS[lvl];
      const totalConvs = Math.min(cfg.convCount, 8);
      let cumulDelay = 0;

      for (let i = 0; i < totalConvs; i++) {
        const aptId = shuffled[i];
        let delay;
        if (i === 0) delay = 0;
        else if (i === 1) delay = 10000 + Math.random() * 50000;
        else if (i === 2) delay = 20000 + Math.random() * 100000;
        else {
          const gap = 10000 + Math.random() * 890000; // 10s à 15min
          delay = cumulDelay + gap;
        }
        cumulDelay = delay;

        const t = setTimeout(async () => {
          setConvs((prev) => ({
            ...prev,
            [aptId]: {
              ...prev[aptId],
              activated: true,
              loading: true,
              status: 'waiting',
              waitingSince: Date.now() + 1000,
            },
          }));
          const { qs, lang, source } = await loadQs(aptId, lvl);
          setConvs((prev) => ({
            ...prev,
            [aptId]: {
              ...prev[aptId],
              questions: qs,
              lang,
              loading: false,
              source,
              messages: [
                { role: 'system', text: `— ${APTS[aptId].name} —` },
                { role: 'client', text: qs[0].clientMsg },
              ],
              waitingSince: Date.now(),
            },
          }));
        }, delay);
        schedRefs.current.push(t);
      }
    },
    [loadQs]
  );

  const selectConv = useCallback((aptId) => {
    setConvs((prev) => {
      const c = prev[aptId];
      if (!c || !c.activated || !c.questions.length) return prev;
      return {
        ...prev,
        [aptId]: { ...c, status: c.status === 'waiting' ? 'open' : c.status },
      };
    });
    setActiveId(aptId);
    setFeedback(null);
  }, []);

  const answer = useCallback(
    (idx) => {
      if (!activeId || feedback?.show) return;
      const conv = convs[activeId];
      if (!conv || !conv.questions.length) return;
      const q = conv.inFollow
        ? conv.questions[conv.currentQ]?.followUpQ
        : conv.questions[conv.currentQ];
      if (!q) return;
      const isOk = idx === (q.correct ?? 0);
      const waitSec = conv.waitingSince
        ? (Date.now() - conv.waitingSince) / 1000
        : 30;
      const spd = Math.max(0, Math.round(100 - waitSec * 1.5));
      const reply = q.options[q.correct ?? 0];
      const followMsg =
        !conv.inFollow && q.follow ? [{ role: 'client', text: q.follow }] : [];
      setScores((p) => ({
        ...p,
        total: p.total + 1,
        correct: p.correct + (isOk ? 1 : 0),
        speedSum: p.speedSum + (isOk ? spd : 0),
      }));
      setConvs((prev) => ({
        ...prev,
        [activeId]: {
          ...prev[activeId],
          messages: [
            ...prev[activeId].messages,
            { role: 'agent', text: reply },
            ...followMsg,
          ],
        },
      }));
      setFeedback({
        show: true,
        correct: isOk,
        explanation: q.explanation || '',
        chosenIdx: idx,
        correctIdx: q.correct ?? 0,
      });
    },
    [activeId, convs, feedback]
  );

  const nextQ = useCallback(async () => {
    if (!activeId) return;
    const conv = convs[activeId];
    if (!conv) return;
    setFeedback(null);
    if (
      !conv.inFollow &&
      conv.questions[conv.currentQ]?.follow &&
      conv.questions[conv.currentQ + 1]
    ) {
      const next = conv.currentQ + 1;
      setConvs((prev) => ({
        ...prev,
        [activeId]: {
          ...prev[activeId],
          inFollow: false,
          currentQ: next,
          waitingSince: Date.now(),
          messages: [
            ...prev[activeId].messages,
            { role: 'client', text: prev[activeId].questions[next].clientMsg },
          ],
        },
      }));
      return;
    }
    if (!conv.inFollow && conv.questions[conv.currentQ]?.followUpQ) {
      setConvs((prev) => ({
        ...prev,
        [activeId]: {
          ...prev[activeId],
          inFollow: true,
          waitingSince: Date.now(),
        },
      }));
      return;
    }
    const next = conv.currentQ + 1;
    if (next >= conv.questions.length) {
      // Nouvelle série
      setConvs((prev) => ({
        ...prev,
        [activeId]: {
          ...prev[activeId],
          inFollow: false,
          loading: true,
          messages: [
            ...prev[activeId].messages,
            { role: 'system', text: '— Nouvelle série de questions —' },
          ],
        },
      }));
      setScores((p) => ({ ...p, done: p.done + 1 }));
      const { qs, lang, source } = await loadQs(activeId, level);
      setConvs((prev) => ({
        ...prev,
        [activeId]: {
          ...prev[activeId],
          questions: qs,
          lang,
          loading: false,
          source,
          currentQ: 0,
          inFollow: false,
          waitingSince: Date.now(),
          messages: [
            ...prev[activeId].messages,
            { role: 'client', text: qs[0].clientMsg },
          ],
        },
      }));
    } else {
      setConvs((prev) => ({
        ...prev,
        [activeId]: {
          ...prev[activeId],
          inFollow: false,
          currentQ: next,
          waitingSince: Date.now(),
          messages: [
            ...prev[activeId].messages,
            { role: 'client', text: prev[activeId].questions[next].clientMsg },
          ],
        },
      }));
    }
  }, [activeId, convs, level, loadQs]);

  // Finish check
  useEffect(() => {
    if (screen !== 'sim') return;
    const activated = APT_KEYS.filter(
      (id) => convs[id]?.activated && !convs[id]?.loading
    );
    if (
      activated.length >= Math.min(LEVELS[level].convCount, 8) &&
      scores.done >= Math.min(LEVELS[level].convCount, 8)
    ) {
      clearInterval(timerRef.current);
      schedRefs.current.forEach(clearTimeout);
      const acc =
        scores.total > 0
          ? Math.round((scores.correct / scores.total) * 100)
          : 0;
      const spd =
        scores.total > 0 ? Math.round(scores.speedSum / scores.total) : 0;
      const glob = Math.round(acc * 0.6 + spd * 0.4);
      const rec = {
        trainee,
        level,
        global: glob,
        acc,
        spd,
        time: elapsed,
        date: new Date().toLocaleString('fr-FR'),
      };
      setHistory((h) => [...h, rec]);
      try {
        window.storage
          ?.set(`bnbd:${trainee}:${Date.now()}`, JSON.stringify(rec), true)
          .catch(() => {});
      } catch {}
      setScreen('finish');
    }
  }, [convs, scores, screen, level, elapsed, trainee]);

  const fmt = (s) =>
    `${Math.floor(s / 60)
      .toString()
      .padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  const col = (v) =>
    v === null ? C.g60 : v >= 75 ? C.green : v >= 50 ? '#E65C00' : C.red;

  // ── LOGIN ──────────────────────────────────────────────────────
  if (screen === 'login')
    return (
      <>
        <style>{css}</style>
        <div
          style={{
            minHeight: '100vh',
            background: `linear-gradient(160deg, ${C.noir} 0%, ${C.noirSoft} 60%, #1A1A1A 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div style={{ width: '100%', maxWidth: 460 }}>
            {/* Logo */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: C.or,
                  letterSpacing: 3,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Séjours Parisiens
              </div>
              <div
                style={{
                  fontSize: 36,
                  fontWeight: 800,
                  color: C.blanc,
                  letterSpacing: -1,
                }}
              >
                Bnb<span style={{ color: C.or }}>Desk</span>
              </div>
              <div
                style={{
                  width: 40,
                  height: 2,
                  background: `linear-gradient(90deg,${C.or},${C.orLight})`,
                  margin: '12px auto 0',
                  borderRadius: 2,
                }}
              />
              <div
                style={{
                  fontSize: 13,
                  color: 'rgba(255,255,255,0.5)',
                  marginTop: 10,
                }}
              >
                Simulateur de formation · Agents opérationnels
              </div>
            </div>

            {/* Card */}
            <div
              style={{
                background: C.blanc,
                borderRadius: 20,
                padding: '28px 28px 24px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
              }}
            >
              <h2
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: C.noir,
                  marginBottom: 6,
                }}
              >
                Commencer la session
              </h2>
              <p
                style={{
                  fontSize: 13,
                  color: C.g60,
                  marginBottom: 24,
                  lineHeight: 1.5,
                }}
              >
                Entrez votre prénom pour personnaliser votre formation et
                sauvegarder vos scores.
              </p>

              <div style={{ marginBottom: 20 }}>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: C.g80,
                    display: 'block',
                    marginBottom: 6,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Prénom / First name
                </label>
                <input
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  placeholder="Ex: Rose Solène"
                  onKeyDown={(e) =>
                    e.key === 'Enter' &&
                    inputName.trim() &&
                    startSim(inputName.trim(), level)
                  }
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    fontSize: 15,
                    borderRadius: 10,
                    border: `1.5px solid ${C.g10}`,
                    transition: 'border-color .15s',
                    background: C.blanc,
                    color: C.noir,
                  }}
                  onFocus={(e) => (e.target.style.borderColor = C.or)}
                  onBlur={(e) => (e.target.style.borderColor = C.g10)}
                />
              </div>

              <div style={{ marginBottom: 24 }}>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: C.g80,
                    display: 'block',
                    marginBottom: 8,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Niveau de difficulté
                </label>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 8,
                  }}
                >
                  {Object.entries(LEVELS).map(([lv, cfg]) => (
                    <div
                      key={lv}
                      className={`level-card${
                        Number(lv) === level ? ' selected' : ''
                      }`}
                      onClick={() => setLevel(Number(lv))}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                              color: Number(lv) === level ? cfg.color : C.noir,
                            }}
                          >
                            Niv. {lv} — {cfg.label}
                          </div>
                          <div
                            style={{ fontSize: 11, color: C.g60, marginTop: 3 }}
                          >
                            {cfg.convCount} conv · {cfg.qPerConv} q/conv
                          </div>
                          <div style={{ fontSize: 11, color: C.g60 }}>
                            {cfg.mixLang ? 'FR + EN' : 'FR uniquement'}
                          </div>
                        </div>
                        {Number(lv) === level && (
                          <div
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: '50%',
                              background: cfg.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#fff',
                              fontSize: 10,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            ✓
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ce qui est évalué */}
              <div
                style={{
                  background: C.g05,
                  borderRadius: 10,
                  padding: '12px 14px',
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: C.g80,
                    marginBottom: 8,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Ce qui est évalué
                </div>
                {[
                  'Coordination équipe ménage et terrain',
                  'Orientation vers le concierge partenaire',
                  'Réactivité face aux urgences',
                  'Maîtrise des informations par suite',
                  'Qualité de réponse en FR et EN',
                ].map((item, i) => (
                  <div key={i} className="checklist-item">
                    {item}
                  </div>
                ))}
              </div>

              <button
                className={inputName.trim() ? 'btn-gold' : 'btn-primary'}
                disabled={!inputName.trim()}
                onClick={() =>
                  inputName.trim() && startSim(inputName.trim(), level)
                }
                style={{ width: '100%', fontSize: 15 }}
              >
                Démarrer la simulation →
              </button>
            </div>

            {history.length > 0 && (
              <div
                style={{
                  marginTop: 16,
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: 12,
                  padding: '14px 16px',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.6)',
                    marginBottom: 10,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Sessions récentes
                </div>
                {history
                  .slice(-4)
                  .reverse()
                  .map((s, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12,
                        padding: '6px 0',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                        color: 'rgba(255,255,255,0.7)',
                      }}
                    >
                      <span>
                        {s.trainee} · Niv.{s.level} · {s.date?.split(',')[0]}
                      </span>
                      <span
                        style={{
                          color:
                            s.global >= 75
                              ? '#4CAF50'
                              : s.global >= 50
                              ? C.or
                              : C.red,
                          fontWeight: 700,
                        }}
                      >
                        {s.global}%
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </>
    );

  // ── FINISH ─────────────────────────────────────────────────────
  if (screen === 'finish') {
    const acc =
      scores.total > 0 ? Math.round((scores.correct / scores.total) * 100) : 0;
    const spd =
      scores.total > 0 ? Math.round(scores.speedSum / scores.total) : 0;
    const glob = Math.round(acc * 0.6 + spd * 0.4);
    const grade =
      glob >= 90
        ? 'Excellent 🏆'
        : glob >= 75
        ? 'Très bien 🌟'
        : glob >= 60
        ? 'Bien 👍'
        : glob >= 45
        ? 'À améliorer 📈'
        : 'En dessous des attentes 📚';
    const unlock = glob >= 75 && level < 4;
    return (
      <>
        <style>{css}</style>
        <div
          style={{
            minHeight: '100vh',
            background: `linear-gradient(160deg,${C.noir},${C.noirSoft})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              background: C.blanc,
              borderRadius: 20,
              padding: '32px 28px',
              maxWidth: 440,
              width: '100%',
              boxShadow: '0 20px 60px rgba(0,0,0,.4)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 56, marginBottom: 8 }}>
              {glob >= 75 ? '🎯' : '💪'}
            </div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: C.noir,
                marginBottom: 4,
              }}
            >
              Session terminée
            </h1>
            <p style={{ fontSize: 13, color: C.g60, marginBottom: 24 }}>
              {trainee} · Niveau {level} · {fmt(elapsed)}
            </p>

            <div
              style={{
                background: `linear-gradient(135deg,${C.noir},${C.noirSoft})`,
                borderRadius: 16,
                padding: '24px 20px',
                marginBottom: 20,
                color: C.blanc,
              }}
            >
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 800,
                  color: glob >= 75 ? C.orLight : C.red,
                  marginBottom: 4,
                }}
              >
                {glob}%
              </div>
              <div
                style={{
                  fontSize: 16,
                  color: 'rgba(255,255,255,0.8)',
                  marginBottom: 16,
                }}
              >
                {grade}
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3,1fr)',
                  gap: 12,
                }}
              >
                {[
                  { l: 'Précision', v: acc + '%' },
                  { l: 'Rapidité', v: spd + '%' },
                  { l: 'Conv.', v: scores.done },
                ].map((s, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      borderRadius: 10,
                      padding: '10px 8px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        color: 'rgba(255,255,255,0.5)',
                        marginBottom: 2,
                      }}
                    >
                      {s.l}
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700 }}>{s.v}</div>
                  </div>
                ))}
              </div>
            </div>

            {unlock && (
              <div
                style={{
                  background: C.orPale,
                  border: `1px solid ${C.or}`,
                  borderRadius: 12,
                  padding: '12px 16px',
                  marginBottom: 16,
                  fontSize: 13,
                  color: '#7A5C00',
                  fontWeight: 500,
                }}
              >
                🎉 Score ≥ 75% — Niveau {level + 1} débloqué !
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn-outline"
                onClick={() => setScreen('login')}
                style={{ flex: 1 }}
              >
                ← Accueil
              </button>
              <button
                className="btn-gold"
                onClick={() => startSim(trainee, unlock ? level + 1 : level)}
                style={{ flex: 2 }}
              >
                {unlock ? `Niveau ${level + 1} →` : 'Recommencer'}
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── SIMULATOR ─────────────────────────────────────────────────
  const activeConv = activeId ? convs[activeId] : null;
  const apt = activeId ? APTS[activeId] : null;
  const curQ =
    activeConv && !activeConv.inFollow
      ? activeConv.questions[activeConv.currentQ]
      : activeConv?.inFollow
      ? activeConv.questions[activeConv.currentQ]?.followUpQ
      : null;
  const urgN = APT_KEYS.filter(
    (id) =>
      convs[id]?.activated &&
      convs[id]?.status === 'waiting' &&
      !convs[id]?.loading
  ).length;

  // Trier convs: urgentes en haut, puis ouvertes, puis terminées, puis en attente
  const sortedKeys = [...APT_KEYS].sort((a, b) => {
    const order = { waiting: 0, open: 1, done: 2, pending: 3 };
    const sa = convs[a]?.status || 'pending';
    const sb = convs[b]?.status || 'pending';
    if (!convs[a]?.activated) return 1;
    if (!convs[b]?.activated) return -1;
    return (order[sa] || 3) - (order[sb] || 3);
  });

  return (
    <>
      <style>{css}</style>
      <div
        style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: C.blanc,
        }}
      >
        <Header
          trainee={trainee}
          level={level}
          scores={scores}
          elapsed={elapsed}
          urgN={urgN}
        />
        <div className="or-bar" />

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Liste conversations — style inbox Airbnb */}
          <div
            style={{
              width: 340,
              flexShrink: 0,
              borderRight: `1px solid ${C.g10}`,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              background: C.blanc,
            }}
          >
            {/* Header inbox */}
            <div
              style={{
                padding: '16px 16px 12px',
                borderBottom: `1px solid ${C.g10}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <h2 style={{ fontSize: 16, fontWeight: 700, color: C.noir }}>
                  Messages
                </h2>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span
                    style={{
                      fontSize: 11,
                      padding: '3px 8px',
                      borderRadius: 12,
                      background: C.noir,
                      color: C.blanc,
                      fontWeight: 600,
                    }}
                  >
                    {
                      APT_KEYS.filter(
                        (id) =>
                          convs[id]?.activated &&
                          convs[id]?.status !== 'pending'
                      ).length
                    }{' '}
                    actives
                  </span>
                  {urgN > 0 && (
                    <span
                      style={{
                        fontSize: 11,
                        padding: '3px 8px',
                        borderRadius: 12,
                        background: C.red,
                        color: C.blanc,
                        fontWeight: 600,
                      }}
                    >
                      {urgN} urgent{urgN > 1 ? 'es' : ''}
                    </span>
                  )}
                </div>
              </div>
              {/* Filtres style Airbnb */}
              <div style={{ display: 'flex', gap: 6 }}>
                {['Tout', 'Urgentes', 'En cours', 'Terminées'].map((f, i) => (
                  <button
                    key={i}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 20,
                      border: `1px solid ${i === 0 ? C.noir : C.g10}`,
                      background: i === 0 ? C.noir : C.blanc,
                      color: i === 0 ? C.blanc : C.g60,
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            {/* Liste */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {sortedKeys.map((id) => (
                <div
                  key={id}
                  className={`inbox-row${activeId === id ? ' selected' : ''}`}
                  onClick={() =>
                    convs[id]?.activated &&
                    convs[id]?.questions.length &&
                    selectConv(id)
                  }
                  style={{
                    opacity: convs[id]?.activated ? 1 : 0.4,
                    cursor:
                      convs[id]?.activated && convs[id]?.questions.length
                        ? 'pointer'
                        : 'default',
                    padding: '14px 16px',
                    gap: 12,
                    alignItems: 'flex-start',
                  }}
                >
                  {/* Avatar */}
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div
                      className="avatar"
                      style={{
                        background: C.g05,
                        width: 44,
                        height: 44,
                        fontSize: 20,
                        border: `1px solid ${C.g10}`,
                      }}
                    >
                      {APTS[id].emoji}
                    </div>
                    {convs[id]?.status === 'waiting' &&
                      convs[id]?.activated &&
                      !convs[id]?.loading && (
                        <div
                          className="pulse"
                          style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            background: C.red,
                            border: `2px solid ${C.blanc}`,
                          }}
                        />
                      )}
                  </div>
                  {/* Contenu */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: 3,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight:
                            convs[id]?.status === 'waiting' ? 700 : 600,
                          color: C.noir,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: '140px',
                        }}
                      >
                        {APTS[id].name}
                      </span>
                      {convs[id]?.status === 'waiting' &&
                      convs[id]?.activated &&
                      !convs[id]?.loading ? (
                        <span className="pill-urgent" style={{ fontSize: 10 }}>
                          Nouveau
                        </span>
                      ) : convs[id]?.status === 'done' ? (
                        <span className="pill-done" style={{ fontSize: 10 }}>
                          ✓
                        </span>
                      ) : convs[id]?.loading ? (
                        <span className="pill-idle" style={{ fontSize: 10 }}>
                          …
                        </span>
                      ) : convs[id]?.status === 'open' ? (
                        <span className="pill-open" style={{ fontSize: 10 }}>
                          Ouvert
                        </span>
                      ) : (
                        <span className="pill-idle" style={{ fontSize: 10 }}>
                          En attente
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: C.g60,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {convs[id]?.guest || '—'}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: convs[id]?.status === 'waiting' ? C.noir : C.g60,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        marginTop: 2,
                        fontWeight: convs[id]?.status === 'waiting' ? 500 : 400,
                      }}
                    >
                      {convs[id]?.loading
                        ? 'Génération en cours…'
                        : convs[id]?.messages
                            ?.filter((m) => m.role === 'client')
                            .slice(-1)[0]
                            ?.text?.slice(0, 50) || '—'}
                    </div>
                    {convs[id]?.activated &&
                      convs[id]?.status !== 'done' &&
                      convs[id]?.questions.length > 0 &&
                      !convs[id]?.loading && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            marginTop: 4,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 10,
                              color:
                                convs[id]?.questions[convs[id]?.currentQ]
                                  ?.priority === 'high'
                                  ? C.red
                                  : C.g60,
                            }}
                          >
                            {convs[id]?.questions[convs[id]?.currentQ]
                              ?.priority === 'high'
                              ? '🔴 Priorité haute'
                              : ''}
                          </span>
                          <span style={{ fontSize: 10, color: C.g60 }}>
                            Q{convs[id]?.currentQ + 1}/
                            {convs[id]?.questions.length}
                          </span>
                        </div>
                      )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Zone conversation principale */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <ChatView
              conv={activeConv}
              apt={apt}
              curQ={curQ}
              feedback={feedback}
              onAnswer={answer}
              onNext={nextQ}
            />
          </div>

          {/* Panneau droit: info appartement (si conv active) */}
          {activeConv && apt && (
            <div
              style={{
                width: 260,
                flexShrink: 0,
                borderLeft: `1px solid ${C.g10}`,
                overflowY: 'auto',
                background: C.g05,
                padding: '20px 16px',
              }}
            >
              <div style={{ marginBottom: 20 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: C.g60,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: 10,
                  }}
                >
                  Informations
                </div>
                <div
                  style={{
                    background: C.blanc,
                    borderRadius: 12,
                    padding: '14px',
                    boxShadow: C.shadow,
                  }}
                >
                  <div
                    style={{
                      fontSize: 22,
                      textAlign: 'center',
                      marginBottom: 8,
                    }}
                  >
                    {apt.emoji}
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: C.noir,
                      textAlign: 'center',
                      marginBottom: 4,
                    }}
                  >
                    {apt.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: C.g60,
                      textAlign: 'center',
                      marginBottom: 12,
                    }}
                  >
                    {apt.addr}
                  </div>
                  <div className="divider" style={{ marginBottom: 12 }} />
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 6,
                    }}
                  >
                    {[
                      { l: 'Surface', v: apt.surf },
                      { l: 'Capacité', v: `max ${apt.cap}p` },
                      { l: 'Accès', v: apt.access },
                      { l: 'Check-in', v: '15h00' },
                      { l: 'Check-out', v: '11h00' },
                      { l: 'Note', v: `⭐ ${apt.note}` },
                    ].map((info, i) => (
                      <div
                        key={i}
                        style={{
                          background: C.g05,
                          borderRadius: 8,
                          padding: '8px 10px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: 10,
                            color: C.g60,
                            marginBottom: 1,
                          }}
                        >
                          {info.l}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: C.noir,
                          }}
                        >
                          {info.v}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: C.g60,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: 10,
                  }}
                >
                  Équipements
                </div>
                <div
                  style={{
                    background: C.blanc,
                    borderRadius: 12,
                    padding: '12px 14px',
                    boxShadow: C.shadow,
                  }}
                >
                  {[
                    { l: 'Jacuzzi privatif', v: apt.jacuzzi },
                    { l: 'Climatisation', v: apt.clim },
                    { l: 'Four séparé', v: apt.four },
                    { l: 'Peignoirs Le JF', v: apt.peignoir },
                    { l: 'Balcons', v: apt.balcon },
                  ].map((eq, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '5px 0',
                        borderBottom: i < 4 ? `1px solid ${C.g05}` : 'none',
                      }}
                    >
                      <span style={{ fontSize: 12, color: C.g80 }}>{eq.l}</span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: eq.v ? C.green : C.g60,
                        }}
                      >
                        {eq.v ? '✓ Oui' : '✗ Non'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: C.g60,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: 10,
                  }}
                >
                  Rôle BnbDesk
                </div>
                <div
                  style={{
                    background: C.orPale,
                    borderRadius: 12,
                    padding: '12px 14px',
                    border: `1px solid ${C.or}33`,
                  }}
                >
                  {[
                    "Coordonner l'équipe ménage",
                    'Orienter vers le concierge partenaire',
                    "Escalader à l'équipe terrain",
                    'Relayer au propriétaire',
                    'Suivre la résolution',
                  ].map((r, i) => (
                    <div
                      key={i}
                      className="checklist-item"
                      style={{ color: C.noirSoft }}
                    >
                      {r}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

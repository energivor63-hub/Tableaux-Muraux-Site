/* ═══════════════════════════════════════════════════════════════════════
 * tracking.js — MESURE GA4 + META PIXEL (LOT P1-TRACKING-01)
 *
 * Rôle UNIQUE : lire les UTM de l'URL et émettre les événements de mesure
 * vers les balises DÉJÀ chargées dans la page :
 *   GA4  — G-BP8100DQ8B      : gtag('event', nom, params)
 *   Meta — 4010403609112081  : fbq('trackCustom', nom, params)
 *
 * Événements (noms exacts, identiques sur les deux plateformes) :
 *   view_item      { slug, nom }                        œuvre ouverte
 *   select_item    { slug, format, support, finition }  variante choisie
 *   whatsapp_click { slug, montant }                    CTA WhatsApp
 *
 * UTM lus depuis l'URL (utm_source, utm_medium, utm_campaign, utm_content)
 * et joints à chaque événement quand ils sont présents. utm_source est
 * normalisé en minuscules (facebook / instagram / pinterest).
 *
 * TRAFIC AGENT (lot H) : si le User-Agent annonce un agent IA / crawler
 * (m365copilotapp, Copilot, ClaudeBot, ChatGPT-User, Google-Extended, CCBot),
 * le paramètre visitor_type=agent est joint à TOUS les événements (gtag ET
 * fbq). Aucune émission n'est bloquée : le filtrage se fait côté GA4.
 * UA humain (ou absent) : le paramètre n'est pas émis.
 *
 * Chargement DIRECT, sans CMP (décision opérateur) : aucune bannière, aucun
 * blocage, aucune condition de consentement. Ce fichier n'ouvre AUCUNE
 * connexion de lui-même : il ne fait qu'appeler gtag/fbq s'ils existent.
 * Sans balise (test jsdom, navigateur qui bloque), les appels sont muets et
 * ne lèvent jamais d'exception.
 * ═══════════════════════════════════════════════════════════════════════ */
(function (global) {
    'use strict';

    var GA4_ID = 'G-BP8100DQ8B';
    var PIXEL_ID = '4010403609112081';
    var CLES_UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
    var MAX_JOURNAL = 100;
    /** Fragments de User-Agent qui désignent un agent IA / crawler. */
    var UA_AGENTS = ['m365copilotapp', 'copilot', 'claudebot', 'chatgpt-user', 'google-extended', 'ccbot'];

    /** UTM réellement présents dans la requête (clé absente si valeur vide). */
    function lireUtm(recherche) {
        var utm = {};
        if (!recherche) return utm;
        var params;
        try {
            params = new global.URLSearchParams(recherche);
        } catch (err) {
            return utm;
        }
        CLES_UTM.forEach(function (cle) {
            var valeur = params.get(cle);
            if (!valeur) return;
            valeur = String(valeur).trim();
            if (!valeur) return;
            // Casse normalisée à la source : « Instagram » et « instagram »
            // comptent comme le même réseau dans GA4.
            if (cle === 'utm_source') valeur = valeur.toLowerCase();
            utm[cle] = valeur;
        });
        return utm;
    }

    /** 'agent' si l'UA ou le referrer est celui d'un agent IA / crawler, sinon null. */
    function lireVisitorType(ua) {
        var texte = String(ua || '').toLowerCase();
        var referrer = (global.document && global.document.referrer || '').toLowerCase();
        if (!texte && !referrer) return null;
        for (var i = 0; i < UA_AGENTS.length; i++) {
            if (texte.indexOf(UA_AGENTS[i]) !== -1 || referrer.indexOf('m365copilotapp') !== -1) return 'agent';
        }
        return null;
    }

    /** Montant numérique en MAD, ou null (jamais NaN dans la charge utile). */
    function montantOuNull(valeur) {
        if (valeur === null || valeur === undefined || valeur === '') return null;
        var n = Number(valeur);
        return isFinite(n) ? n : null;
    }

    var utm = lireUtm(global.location && global.location.search);
    var visitorType = lireVisitorType(global.navigator && global.navigator.userAgent);
    var journal = [];
    var dejaVus = Object.create(null);

    /**
     * UA agent : le marqueur doit couvrir TOUS les hits gtag, page_view
     * compris. tracking.js est chargé dans <head> AVANT le bootstrap GA4 :
     * gtag('set') est donc poussé avant gtag('config'), c'est-à-dire avant
     * l'envoi du page_view automatique. Si gtag n'existe pas encore, on
     * installe le relais dataLayer standard que le bootstrap réutilise.
     * fbq n'est pas touché : le pixel reste inchangé.
     */
    function poserMarqueurAgent() {
        if (!visitorType) return;
        try {
            if (typeof global.gtag !== 'function') {
                global.dataLayer = global.dataLayer || [];
                global.gtag = function () { global.dataLayer.push(arguments); };
            }
            global.gtag('set', { visitor_type: visitorType });
        } catch (err) { /* mesure muette */ }
    }
    poserMarqueurAgent();

    /** Émet un événement sur les deux plateformes ; rend la charge utile. */
    function envoyer(nom, params) {
        var charge = {};
        Object.keys(params || {}).forEach(function (cle) {
            var valeur = params[cle];
            if (valeur === null || valeur === undefined || valeur === '') return;
            charge[cle] = valeur;
        });
        Object.keys(utm).forEach(function (cle) { charge[cle] = utm[cle]; });
        // Marqueur agent : ajouté APRÈS les UTM, jamais écrasé par un paramètre
        // d'événement. Aucune émission n'est filtrée ici (filtrage côté GA4).
        if (visitorType) charge.visitor_type = visitorType;

        journal.push({ nom: nom, params: charge });
        if (journal.length > MAX_JOURNAL) journal.shift();

        // Mesure muette : une balise absente ou cassée ne touche pas le visiteur.
        try {
            if (typeof global.gtag === 'function') global.gtag('event', nom, charge);
        } catch (err) { /* ignoré */ }
        try {
            if (typeof global.fbq === 'function') global.fbq('trackCustom', nom, charge);
        } catch (err) { /* ignoré */ }
        return charge;
    }

    global.Suivi = {
        ga4: GA4_ID,
        pixel: PIXEL_ID,

        /** UTM lus au chargement de la page (copie). */
        utm: function () { return Object.assign({}, utm); },

        /** 'agent' si l'UA est un agent IA / crawler, sinon null. */
        visitorType: function () { return visitorType; },

        /** Journal local des événements (diagnostic / tests). */
        journal: function () { return journal.slice(); },

        envoyer: envoyer,

        /** Œuvre consultée (lightbox ou ancre #oeuvre-<slug>) — une fois par slug. */
        viewItem: function (options) {
            var o = options || {};
            var slug = o.slug ? String(o.slug) : '';
            if (!slug || dejaVus[slug]) return null;
            dejaVus[slug] = true;
            return envoyer('view_item', {
                slug: slug, nom: o.nom || '',
                items: [{ item_id: slug, item_name: o.nom || '', quantity: 1,
                          price: montantOuNull(o.montant) }]
            });
        },

        /** Variante choisie sur une œuvre (format / support / finition). */
        selectItem: function (options) {
            var o = options || {};
            return envoyer('select_item', {
                slug: o.slug || '', format: o.format || '', support: o.support || '',
                finition: o.finition || '',
                items: [{ item_id: o.slug || '', item_name: o.nom || '', quantity: 1,
                          price: montantOuNull(o.montant),
                          item_variant: [o.format, o.support, o.finition].filter(Boolean).join(' / ') }]
            });
        },

        /** Clic WhatsApp : slug de l'œuvre (ou de la page) + montant en MAD. */
        whatsappClick: function (options) {
            var o = options || {};
            return envoyer('whatsapp_click', {
                slug: o.slug || '',
                montant: montantOuNull(o.montant),
                format: o.format || '',
                support: o.support || '',
                finition: o.finition || '',
                offre: o.offre || ''
            });
        }
    };
})(window);

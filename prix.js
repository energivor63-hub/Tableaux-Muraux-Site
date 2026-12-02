/**
 * ═══════════════════════════════════════════════════════════════
 *  PRIX — SOURCE UNIQUE D'AFFICHAGE
 *
 *  1) Prix éditorial (`prixAffiche`) : champ `prix` de contenu.js, qui reste
 *     le PLANCHER RÉEL de la combinaison (70/140/210/420 à 40×50). Aucun
 *     montant n'est codé en dur.
 *  2) Offre publique (`prixCarte`) : référence calculée depuis la grille v8
 *     (80×120 bâche tendue châssis pin = 335 MAD ; triptyque 2 panneaux =
 *     670 MAD). Les formats paysage (transposés) portent le même prix que
 *     leur équivalent portrait (surface et périmètre identiques).
 *     `metaIncertaine` ⇒ « Sur demande ».
 *
 *  Miroir Node : registre/formules_tarifs.mjs — test de PARITÉ obligatoire.
 *  Script classique (UMD) : global `Prix` + module.exports hors navigateur.
 * ═══════════════════════════════════════════════════════════════
 */
(function (global) {
    'use strict';

    var PRIX_SUR_DEMANDE = 'Prix sur demande';
    var MENTION_SUR_DEMANDE = 'Sur demande';
    var ARRONDI = 5;
    var MULTIPLICATEUR_TRIPTYQUE = 2;

    /** Prix brut nettoyé (chaîne vide si absent ou non textuel). */
    function prixBrut(produit) {
        if (!produit || typeof produit.prix !== 'string') return '';
        return produit.prix.trim();
    }

    /** true si le prix doit être masqué (absent, vide ou « xxxx »). */
    function prixEstMasque(produit) {
        var brut = prixBrut(produit);
        if (!brut) return true;
        return /xxxx/i.test(brut);
    }

    /** Prix éditorial, tel quel depuis contenu.js, sinon « Prix sur demande ». */
    function prixAffiche(produit) {
        if (prixEstMasque(produit)) return PRIX_SUR_DEMANDE;
        return prixBrut(produit);
    }

    // ── OFFRE v8 : prix calculés depuis la grille tarifs.json ───────────
    function arrondi5(valeur) {
        return Math.round(Number(valeur) / ARRONDI) * ARRONDI;
    }

    // ── PROMOTION : curseur lu dans tarifs.json (aucune constante) ──────
    /** Arrondi décimal de la remise (2 décimales par défaut). */
    function round2(valeur, decimales) {
        var d = parseInt(decimales, 10);
        if (!isFinite(d) || d < 0 || d > 6) d = 2;
        var f = Math.pow(10, d);
        return Math.round(Number(valeur) * f) / f;
    }

    /** Promotion normalisée (garde : pourcentage non numérique ou hors 0..90). */
    function lirePromotion(tarifs) {
        var p = (tarifs && typeof tarifs.promotion === 'object' && tarifs.promotion) ? tarifs.promotion : {};
        var decimales = parseInt(p.arrondi_remise_decimales, 10);
        if (!isFinite(decimales) || decimales < 0 || decimales > 6) decimales = 2;
        var brut = p.pourcentage;
        var num = (typeof brut === 'number') ? brut : Number(String(brut == null ? '' : brut).replace(',', '.'));
        var valide = isFinite(num) && num >= 0 && num <= 90;
        var configuree = p.actif === true;
        var alerte = (configuree && !valide)
            ? 'promotion ignorée : pourcentage « ' + brut + ' » non numérique ou hors 0..90 — prix plein appliqué'
            : null;
        var actif = configuree && valide && num > 0;
        return {
            actif: actif,
            configuree: configuree,
            pourcentage: actif ? num : 0,
            pourcentageBrut: (brut == null ? null : brut),
            portee: p.portee || 'toutes_oeuvres',
            debut: p.debut || null,
            fin: p.fin || null,
            arrondi_remise_decimales: decimales,
            valide: valide,
            alerte: alerte
        };
    }

    /** Remise appliquée au prix PLEIN (triptyque déjà ×2, arrondi5 intact). */
    function appliquerRemise(prixPlein, promotion) {
        var p = promotion || {};
        var plein = Number(prixPlein);
        if (!p.actif || !(Number(p.pourcentage) > 0)) {
            return { plein: plein, remise: plein, pourcentage: 0, actif: false };
        }
        return {
            plein: plein,
            remise: round2(plein * (1 - Number(p.pourcentage) / 100), p.arrondi_remise_decimales),
            pourcentage: Number(p.pourcentage),
            actif: true
        };
    }

    /** Montant entier → « 335 », décimal → « 284,75 ». */
    function formatMontant(montant) {
        var n = Number(montant);
        if (!isFinite(n)) return '';
        return Number.isInteger(n) ? String(n) : String(n).replace('.', ',');
    }

    /** Remise affichée avec ses 2 décimales : « 284,75 ». */
    function formatMontantRemise(montant) {
        var n = Number(montant);
        if (!isFinite(n)) return '';
        return n.toFixed(2).replace('.', ',');
    }

    /** Montant d'un détail promo : 2 déc. si remise, entier sinon. */
    function formatMontantDetail(detail) {
        return (detail && detail.actif) ? formatMontantRemise(detail.remise) : formatMontant(detail && detail.remise);
    }

    function formatDe(tarifs, id) {
        if (!tarifs || !Array.isArray(tarifs.formats)) return null;
        var cible = String(id || tarifs.reference_format || '');
        if (!cible) return null;
        return tarifs.formats.find(function (f) {
            return String(f.id) === cible || String(f.label) === cible;
        }) || null;
    }

    /** Orientation normalisée d'un format (défaut portrait). */
    function orientationDe(format) {
        if (format && format.orientation === 'carre') return 'carre';
        return format && format.orientation === 'paysage' ? 'paysage' : 'portrait';
    }

    /** Formats proposés pour une orientation (portrait | paysage). */
    function formatsPourOrientation(tarifs, orientation) {
        var cible = orientation === 'paysage' ? 'paysage' : (orientation === 'carre' ? 'carre' : 'portrait');
        return (tarifs && Array.isArray(tarifs.formats) ? tarifs.formats : [])
            .filter(function (f) { return orientationDe(f) === cible; });
    }

    /** Format transposé (mêmes surface et périmètre) — ex. 80×120 ↔ 120×80. */
    function formatTranspose(tarifs, format) {
        if (!tarifs || !Array.isArray(tarifs.formats) || !format) return null;
        var l = Number(format.l_m);
        var h = Number(format.h_m);
        return tarifs.formats.find(function (f) {
            return Math.abs(Number(f.l_m) - h) < 1e-9 && Math.abs(Number(f.h_m) - l) < 1e-9;
        }) || null;
    }

    /** Format de référence d'une orientation (portrait : 80×120, paysage : 120×80). */
    function formatReferencePourOrientation(tarifs, orientation) {
        var ref = formatDe(tarifs, tarifs && tarifs.reference_format);
        if (!ref) return null;
        var cible = orientation === 'paysage' ? 'paysage' : (orientation === 'carre' ? 'carre' : 'portrait');
        if (cible === 'carre') {
            return formatDe(tarifs, '100x100') || formatsPourOrientation(tarifs, 'carre')[0] || ref;
        }
        if (orientationDe(ref) === cible) return ref;
        return formatTranspose(tarifs, ref) || formatsPourOrientation(tarifs, cible)[0] || ref;
    }

    /** Formats triptyque autorisés (liste éditoriale tarifs.formats_triptyque). */
    function formatsTriptyque(tarifs) {
        var ids = (tarifs && Array.isArray(tarifs.formats_triptyque)) ? tarifs.formats_triptyque : [];
        var formats = ids.map(function (id) { return formatDe(tarifs, id); }).filter(Boolean);
        return formats.length ? formats : formatsPourOrientation(tarifs, 'paysage');
    }

    /** Orientation éditoriale d'une fiche (défaut portrait, triptyque ⇒ paysage). */
    function orientationProduit(produit) {
        if (estTriptyqueProduit(produit)) return 'paysage';
        if (produit && produit.orientation === 'carre') return 'carre';
        return produit && produit.orientation === 'paysage' ? 'paysage' : 'portrait';
    }

    /** Formats proposés sur la carte d'une fiche (orientation ou triptyque). */
    function formatsPourProduit(tarifs, produit) {
        if (estTriptyqueProduit(produit)) return formatsTriptyque(tarifs);
        return formatsPourOrientation(tarifs, orientationProduit(produit));
    }

    /** Format sélectionné par défaut sur la carte d'une fiche. */
    function formatReferenceProduit(tarifs, produit) {
        if (estTriptyqueProduit(produit)) {
            var tris = formatsTriptyque(tarifs);
            var ref = formatTranspose(tarifs, formatDe(tarifs, tarifs && tarifs.reference_format));
            return tris.find(function (f) { return ref && String(f.id) === String(ref.id); })
                || tris[0] || formatDe(tarifs, tarifs && tarifs.reference_format);
        }
        return formatReferencePourOrientation(tarifs, orientationProduit(produit));
    }

    function supportDe(tarifs, id) {
        if (!tarifs || !Array.isArray(tarifs.supports)) return null;
        var cible = String(id || 'bache').toLowerCase();
        return tarifs.supports.find(function (s) {
            return String(s.id).toLowerCase() === cible;
        }) || null;
    }

    function finitionDe(tarifs, id) {
        if (!tarifs || !Array.isArray(tarifs.finitions)) return null;
        var cible = String(id || 'tendu').toLowerCase();
        return tarifs.finitions.find(function (f) {
            return String(f.id).toLowerCase() === cible;
        }) || null;
    }

    function tauxMatiere(tarifs, support) {
        var taux = tarifs && tarifs.taux_matieres_premieres ? tarifs.taux_matieres_premieres : {};
        var cle = support && support.taux;
        if (cle && typeof taux[cle] === 'number') return taux[cle];
        if (support && support.id === 'canvas') return Number(taux.canvas_m2) || 0;
        return Number(taux.bache_m2) || 0;
    }

    function tauxCadre(tarifs, finition) {
        var taux = tarifs && tarifs.taux_matieres_premieres ? tarifs.taux_matieres_premieres : {};
        var cle = finition && finition.taux_cadre;
        if (!cle) return 0;
        return Number(taux[cle]) || 0;
    }

    /**
     * Prix d'une combinaison réelle (arrondi5 en fin de formule, triptyque ×2).
     * @param {object} tarifs grille tarifs.json
     * @param {{formatId?:string,support?:string,finition?:string,triptyque?:boolean}} options
     */
    function calculerPrix(tarifs, options) {
        var opts = options || {};
        if (!tarifs || !Array.isArray(tarifs.formats)) {
            throw new Error('Grille tarifaire indisponible.');
        }
        var format = formatDe(tarifs, opts.formatId);
        if (!format) throw new Error('Format tarifaire inconnu.');
        if (!isFinite(Number(format.l_m)) || !isFinite(Number(format.h_m))) {
            throw new Error('Format tarifaire invalide.');
        }
        var support = supportDe(tarifs, opts.support || 'bache');
        if (!support) throw new Error('Support tarifaire inconnu.');
        var finition = finitionDe(tarifs, opts.finition || 'tendu');
        if (!finition) throw new Error('Finition tarifaire inconnue.');
        var surface = Number(format.l_m) * Number(format.h_m);
        var perimetre = 2 * (Number(format.l_m) + Number(format.h_m));
        var panneau = arrondi5(surface * tauxMatiere(tarifs, support) + perimetre * tauxCadre(tarifs, finition));
        var montant = opts.triptyque ? panneau * MULTIPLICATEUR_TRIPTYQUE : panneau;
        return {
            montant: montant,
            panneau: panneau,
            triptyque: Boolean(opts.triptyque),
            format: format,
            support: support,
            finition: finition,
            surface: surface
        };
    }

    /** Prix de référence : 80×120 bâche tendue châssis pin (335 / 670 MAD). */
    function prixReference(tarifs, triptyque) {
        return calculerPrix(tarifs, {
            formatId: tarifs && tarifs.reference_format,
            support: 'bache',
            finition: 'tendu',
            triptyque: Boolean(triptyque)
        }).montant;
    }

    /** Libellé exact : « 335 MAD » (jamais « à partir de »). */
    function libelleReference(tarifs, triptyque) {
        return prixReference(tarifs, triptyque) + ' MAD';
    }

    /** Mention exacte affichée sous la galerie — remisée si le curseur est actif. */
    function mentionReference(tarifs) {
        var format = formatDe(tarifs, tarifs && tarifs.reference_format);
        var detail = appliquerRemise(prixReference(tarifs, false), lirePromotion(tarifs));
        return formatMontantDetail(detail) + ' MAD'
            + ' — format ' + (format ? format.label : '')
            + ', bâche tendue sur châssis pin'
            + (detail.actif
                ? ' · −' + detail.pourcentage + '% aujourd\'hui'
                : ' · autres formats et finitions disponibles');
    }

    /** Libellé exact de l'option triptyque (formatId omis ⇒ format de référence). */
    function libelleTriptyque(tarifs, formatId) {
        var format = formatDe(tarifs, formatId || (tarifs && tarifs.reference_format));
        if (!format) throw new Error('Format de référence introuvable.');
        return 'Triptyque — 3 panneaux de ' + format.label + ' chacun';
    }

    /** Combinaison de référence (format de référence, bâche, tendu). */
    function optionsReference(tarifs) {
        if (!tarifs) return null;
        var support = (tarifs.supports || []).find(function (s) { return s.taux === 'bache_m2'; })
            || (tarifs.supports || [])[0];
        var finition = (tarifs.finitions || []).find(function (f) { return f.taux_cadre == null; })
            || (tarifs.finitions || [])[0];
        if (!support || !finition) return null;
        return {
            formatId: tarifs.reference_format,
            support: support.id,
            finition: finition.id
        };
    }

    /** Panneaux explicites : nombre > 0, sinon null. */
    function panneauxDe(produit) {
        if (!produit) return null;
        var n = Number(produit.panneaux);
        return isFinite(n) && n > 0 ? n : null;
    }

    /** true si la fiche est un triptyque (le champ `panneaux` fait foi). */
    function estTriptyqueProduit(produit) {
        var panneaux = panneauxDe(produit);
        if (panneaux != null) return panneaux === 3;
        if (typeof produit.triptyque === 'string') {
            return /^(true|oui|1)$/i.test(produit.triptyque.trim());
        }
        return Boolean(produit && produit.triptyque === true);
    }

    /** Option « Triptyque » visible UNIQUEMENT si panneaux === 3. */
    function optionTriptyqueDisponible(produit) {
        return panneauxDe(produit) === 3;
    }

    /** metaIncertaine → exclue de l'envoi automatique et affichée « Sur demande ». */
    function estIncertaine(produit) {
        if (!produit) return false;
        var v = produit.metaIncertaine;
        return v === true || (typeof v === 'string' && /^(true|oui|1)$/i.test(v.trim()));
    }

    /** Prix de carte public : « 284,75 MAD » (remisé) / « Sur demande ». */
    function prixCarte(produit, tarifs) {
        if (!tarifs) return null;
        if (estIncertaine(produit)) return MENTION_SUR_DEMANDE;
        var plein = estTriptyqueProduit(produit)
            ? prixReference(tarifs, true)
            : calculerPrix(tarifs, {
                formatId: (formatReferenceProduit(tarifs, produit) || {}).id,
                support: 'bache',
                finition: 'tendu',
                triptyque: false
            }).montant;
        var detail = appliquerRemise(plein, lirePromotion(tarifs));
        return formatMontantDetail(detail) + ' MAD';
    }

    /** Détail prix de carte : { actif, plein, remise, pourcentage, mention }. */
    function prixCarteDetail(produit, tarifs) {
        if (!tarifs) return null;
        if (estIncertaine(produit)) {
            return { actif: false, plein: null, remise: null, pourcentage: 0, mention: MENTION_SUR_DEMANDE };
        }
        var plein = estTriptyqueProduit(produit)
            ? prixReference(tarifs, true)
            : calculerPrix(tarifs, {
                formatId: (formatReferenceProduit(tarifs, produit) || {}).id,
                support: 'bache',
                finition: 'tendu',
                triptyque: false
            }).montant;
        var detail = appliquerRemise(plein, lirePromotion(tarifs));
        return {
            actif: detail.actif,
            plein: detail.plein,
            remise: detail.remise,
            pourcentage: detail.pourcentage,
            mention: formatMontantDetail(detail) + ' MAD'
        };
    }

    /** Message WhatsApp pré-rempli — NON encodé (le caller encode UNE fois). */
    function messageOffre(produit, tarifs, options) {
        var opts = options || {};
        var triptyque = opts.triptyque != null ? Boolean(opts.triptyque) : estTriptyqueProduit(produit);
        var calcul = calculerPrix(tarifs, {
            formatId: opts.formatId || (tarifs && tarifs.reference_format),
            support: opts.support || 'bache',
            finition: opts.finition || 'tendu',
            triptyque: triptyque
        });
        var nom = produit && produit.nom ? produit.nom : 'cette œuvre';
        var designation = triptyque
            ? libelleTriptyque(tarifs, calcul.format.id)
            : calcul.format.label;
        return 'Je suis intéressé(e) par « ' + nom + ' » — '
            + designation + ', ' + calcul.support.label + ', '
            + calcul.finition.label + ' : '
            + formatMontantDetail(appliquerRemise(calcul.montant, lirePromotion(tarifs))) + ' MAD.';
    }

    /** Message générique d'une combinaison (page tarifs) — NON encodé. */
    function messageCombinaison(tarifs, options) {
        var opts = options || {};
        var triptyque = Boolean(opts.triptyque);
        var calcul = calculerPrix(tarifs, {
            formatId: opts.formatId || (tarifs && tarifs.reference_format),
            support: opts.support || 'bache',
            finition: opts.finition || 'tendu',
            triptyque: triptyque
        });
        var designation = triptyque
            ? libelleTriptyque(tarifs, calcul.format.id)
            : calcul.format.label;
        return 'Je souhaite commander : ' + designation + ', '
            + calcul.support.label + ', ' + calcul.finition.label
            + ' — ' + formatMontantDetail(appliquerRemise(calcul.montant, lirePromotion(tarifs))) + ' MAD.';
    }

    var api = {
        PRIX_SUR_DEMANDE: PRIX_SUR_DEMANDE,
        MENTION_SUR_DEMANDE: MENTION_SUR_DEMANDE,
        prixBrut: prixBrut,
        prixEstMasque: prixEstMasque,
        prixAffiche: prixAffiche,
        arrondi5: arrondi5,
        round2: round2,
        lirePromotion: lirePromotion,
        appliquerRemise: appliquerRemise,
        formatMontant: formatMontant,
        formatMontantRemise: formatMontantRemise,
        formatMontantDetail: formatMontantDetail,
        formatDe: formatDe,
        orientationDe: orientationDe,
        formatsPourOrientation: formatsPourOrientation,
        formatTranspose: formatTranspose,
        formatReferencePourOrientation: formatReferencePourOrientation,
        formatsTriptyque: formatsTriptyque,
        orientationProduit: orientationProduit,
        formatsPourProduit: formatsPourProduit,
        formatReferenceProduit: formatReferenceProduit,
        supportDe: supportDe,
        finitionDe: finitionDe,
        calculerPrix: calculerPrix,
        prixReference: prixReference,
        libelleReference: libelleReference,
        mentionReference: mentionReference,
        libelleTriptyque: libelleTriptyque,
        optionsReference: optionsReference,
        panneauxDe: panneauxDe,
        estTriptyqueProduit: estTriptyqueProduit,
        optionTriptyqueDisponible: optionTriptyqueDisponible,
        estIncertaine: estIncertaine,
        prixCarte: prixCarte,
        prixCarteDetail: prixCarteDetail,
        messageOffre: messageOffre,
        messageCombinaison: messageCombinaison
    };

    global.Prix = api;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================
// FANKÈ — Google Apps Script  (VERSION 6)
// Gère : Vendeurs · Commandes · Vérifications · Affiliations
//      + GPS Livreurs · Inscriptions Livreurs · Cautions
//      + Confirmations Livraison · Blacklist
// ============================================================

const SHEET_NAME_VENDEURS        = 'Vendeurs';
const SHEET_NAME_COMMANDES       = 'Commandes';
const SHEET_NAME_VERIFICATIONS   = 'Vérifications';
const SHEET_NAME_AFFILIATIONS    = 'Affiliations';
const SHEET_NAME_POSITIONS       = 'Positions';
const SHEET_NAME_LIVREURS        = 'Livreurs';           // Inscription livreurs
const SHEET_NAME_CONFIRMATIONS   = 'Confirmations';      // Codes livraison
const SHEET_NAME_BLACKLIST       = 'Blacklist';          // Livreurs frauduleux

// Colonnes Vérifications
const COL_VRF_ID        = 1;
const COL_VRF_DATE      = 2;
const COL_VRF_PRENOM    = 3;
const COL_VRF_NOM       = 4;
const COL_VRF_NAISSANCE = 5;
const COL_VRF_NATION    = 6;
const COL_VRF_TYPEID    = 7;
const COL_VRF_NUMEROID  = 8;
const COL_VRF_TEL       = 9;
const COL_VRF_VILLE     = 10;
const COL_VRF_ADRESSE   = 11;
const COL_VRF_CODE      = 12;
const COL_VRF_P1NOM     = 13;
const COL_VRF_P1TEL     = 14;
const COL_VRF_P2NOM     = 15;
const COL_VRF_P2TEL     = 16;
const COL_VRF_STATUT    = 17;
const COL_VRF_NOTES     = 18;
const COL_VRF_EMAIL     = 19;

// Colonnes Livreurs (inscrits)
const COL_LIV_ID        = 1;
const COL_LIV_DATE      = 2;
const COL_LIV_PRENOM    = 3;
const COL_LIV_NOM       = 4;
const COL_LIV_TEL       = 5;
const COL_LIV_EMAIL     = 6;
const COL_LIV_VILLE     = 7;
const COL_LIV_VEHICULE  = 8;
const COL_LIV_PLAQUE    = 9;
const COL_LIV_PARRAIN   = 10;
const COL_LIV_PAR_TEL   = 11;
const COL_LIV_CAUTION   = 12;   // Montant caution
const COL_LIV_CAU_STAT  = 13;   // Statut caution : Non payée / Payée / Remboursée
const COL_LIV_STATUT    = 14;   // en_attente / approuvé / refusé / blacklisté
const COL_LIV_SCORE     = 15;   // nouveau / bronze / argent / or
const COL_LIV_COURSES   = 16;
const COL_LIV_NOTES     = 17;
const COL_LIV_CODE_CNI  = 18;   // Code secret CNI

// ════════════════════════════════════════════════════════════════
//  doGet — Lire les données (GET)
// ════════════════════════════════════════════════════════════════
function doGet(e) {
  try {
    const action = e.parameter.action || 'vendeurs';
    let result;

    if      (action === 'vendeurs')            result = getVendeurs(e.parameter);
    else if (action === 'check_statut')        result = verifierStatut(e.parameter.tel || '');
    else if (action === 'get_position')        result = getPosition(e.parameter.id || '');
    else if (action === 'livreurs')            result = getLivreurs();
    else if (action === 'get_blacklist')       result = getBlacklist();
    else if (action === 'check_livreur')       result = checkLivreur(e.parameter.tel || '');
    else if (action === 'get_confirmations')   result = getConfirmations(e.parameter.livreur_id || '');
    else if (action === 'get_livreurs_admin')  result = getLivreursAdmin();
    else if (action === 'ping')                result = { status: 'ok', message: 'FANKÈ API v6 opérationnelle', timestamp: new Date().toISOString() };
    else                                       result = { error: 'Action inconnue: ' + action };

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ════════════════════════════════════════════════════════════════
//  doPost — Recevoir des données (POST)
// ════════════════════════════════════════════════════════════════
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss   = SpreadsheetApp.getActiveSpreadsheet();
    let result;

    if      (data.action === 'commande')            result = enregistrerCommande(data, ss);
    else if (data.action === 'verifier_identite')   result = enregistrerVerification(data, ss);
    else if (data.action === 'inscrire_affilie')    result = inscrireAffilie(data, ss);
    else if (data.action === 'set_position')        result = setPosition(data, ss);
    else if (data.action === 'inscrire_livreur')    result = inscrireLivreur(data, ss);
    else if (data.action === 'generer_code_livraison') result = genererCodeLivraison(data, ss);
    else if (data.action === 'confirmer_livraison') result = confirmerLivraison(data, ss);
    else if (data.action === 'signaler_litige')     result = signalerLitige(data, ss);
    else if (data.action === 'blacklister_livreur') result = blacklisterLivreur(data, ss);
    else if (data.action === 'valider_livreur')     result = validerLivreur(data, ss);
    else if (data.action === 'update_caution')      result = updateCaution(data, ss);
    else                                            result = inscrireVendeur(data, ss);

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ════════════════════════════════════════════════════════════════
//  1. LIRE LES VENDEURS
// ════════════════════════════════════════════════════════════════
function getVendeurs(params) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_VENDEURS);
  if (!sheet) return { error: 'Onglet "Vendeurs" introuvable.' };

  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];

  const headers = data[0].map(h => h.toString().trim().toLowerCase());
  const rows    = data.slice(1);

  const vendeurs = rows
    .filter(row => {
      const idx = headers.indexOf('actif');
      if (idx === -1) return true;
      const val = row[idx];
      return val === true || val === 'TRUE' || val === 'OUI' || val === 1;
    })
    .map((row, i) => {
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = row[idx] !== undefined ? row[idx] : ''; });
      obj.produits = (typeof obj.produits === 'string')
        ? obj.produits.split(',').map(p => p.trim()).filter(p => p)
        : [];
      obj.note    = parseFloat(obj.note)  || 5;
      obj.nb_avis = parseInt(obj.nb_avis) || 0;
      obj.id      = obj.id || (i + 1);
      return obj;
    });

  const q = (params.q || '').toLowerCase();
  if (q) {
    return vendeurs.filter(v =>
      (v.nom      || '').toLowerCase().includes(q) ||
      (v.boutique || '').toLowerCase().includes(q) ||
      (v.ville    || '').toLowerCase().includes(q) ||
      (v.produits || []).some(p => p.toLowerCase().includes(q))
    );
  }
  return vendeurs;
}

// ════════════════════════════════════════════════════════════════
//  2. VÉRIFIER LE STATUT D'UNE VÉRIFICATION (par téléphone)
// ════════════════════════════════════════════════════════════════
function verifierStatut(tel) {
  if (!tel) return { error: 'Numéro de téléphone requis.' };

  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_VERIFICATIONS);
  if (!sheet) return { statut: 'introuvable', message: 'Aucun dossier trouvé.' };

  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return { statut: 'introuvable', message: 'Aucun dossier trouvé.' };

  const telNormalise = tel.replace(/\s/g, '');
  for (let i = data.length - 1; i >= 1; i--) {
    const telSheet = (data[i][COL_VRF_TEL - 1] || '').toString().replace(/\s/g, '');
    if (telSheet === telNormalise || telSheet.endsWith(telNormalise) || telNormalise.endsWith(telSheet)) {
      return {
        found:   true,
        id:      data[i][COL_VRF_ID - 1]     || '',
        prenom:  data[i][COL_VRF_PRENOM - 1] || '',
        nom:     data[i][COL_VRF_NOM - 1]    || '',
        date:    data[i][COL_VRF_DATE - 1]   || '',
        statut:  data[i][COL_VRF_STATUT - 1] || 'En attente',
        notes:   data[i][COL_VRF_NOTES - 1]  || '',
      };
    }
  }
  return { found: false, statut: 'introuvable', message: 'Aucun dossier trouvé pour ce numéro.' };
}

// ════════════════════════════════════════════════════════════════
//  3. INSCRIPTION VENDEUR
// ════════════════════════════════════════════════════════════════
function inscrireVendeur(data, ss) {
  const sheet = ss.getSheetByName(SHEET_NAME_VENDEURS);
  if (!sheet) return { error: 'Onglet "Vendeurs" introuvable.' };

  sheet.appendRow([
    '',
    data.nom         || '',
    data.boutique    || '',
    '',
    (data.nom || 'XX').slice(0, 2).toUpperCase(),
    data.ville       || '',
    data.quartier    || '',
    data.telephone   || '',
    data.whatsapp    || data.telephone || '',
    'nouveau',
    (data.produits   || []).join(', '),
    data.description || '',
    new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
    5, 0, 'FALSE',
    new Date().toISOString(),
  ]);

  return { success: true, message: 'Demande vendeur reçue.' };
}

// ════════════════════════════════════════════════════════════════
//  4. ENREGISTRER UNE COMMANDE
// ════════════════════════════════════════════════════════════════
function enregistrerCommande(data, ss) {
  let sheet = ss.getSheetByName(SHEET_NAME_COMMANDES);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME_COMMANDES);
    const h = ['ID','Date','Client Nom','Client Tél','Client Adresse','Vendeur ID','Vendeur Nom','Boutique','Produits','Détails','Message Client','Statut'];
    const hr = sheet.getRange(1, 1, 1, h.length);
    hr.setValues([h]);
    hr.setFontWeight('bold');
    hr.setBackground('#f5c518');
    sheet.setFrozenRows(1);
  }

  const id = 'CMD-' + Date.now();
  sheet.appendRow([
    id, new Date().toLocaleString('fr-FR'),
    data.clientNom     || '', data.clientTel      || '', data.clientAdresse || '',
    data.vendeurId     || '', data.vendeurNom     || '', data.boutique      || '',
    (data.produits || []).join(', '), data.details || '', data.message      || '',
    'Nouvelle',
  ]);

  return { success: true, message: 'Commande enregistrée.', id };
}

// ════════════════════════════════════════════════════════════════
//  5. ENREGISTRER UNE VÉRIFICATION D'IDENTITÉ
// ════════════════════════════════════════════════════════════════
function enregistrerVerification(data, ss) {
  let sheet = ss.getSheetByName(SHEET_NAME_VERIFICATIONS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME_VERIFICATIONS);
    const h = [
      'ID','Date Soumission','Prénom','Nom','Date Naissance','Nationalité',
      'Type Pièce','Numéro Pièce','WhatsApp','Ville','Adresse','Code Secret',
      'Parrain 1 Nom','Parrain 1 Tél','Parrain 2 Nom','Parrain 2 Tél',
      'Statut','Notes Admin','Email'
    ];
    const hr = sheet.getRange(1, 1, 1, h.length);
    hr.setValues([h]);
    hr.setFontWeight('bold');
    hr.setBackground('#1a1a2e');
    hr.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }

  const id = 'VRF-' + Date.now();
  sheet.appendRow([
    id, new Date().toLocaleString('fr-FR'),
    data.prenom      || '', data.nom         || '', data.naissance   || '',
    data.nationalite || '', data.typeID      || '', data.numeroID    || '',
    data.telephone   || '', data.ville       || '', data.adresse     || '',
    data.codeSecret  || '',
    data.parrain1Nom || '', data.parrain1Tel || '',
    data.parrain2Nom || '', data.parrain2Tel || '',
    'En attente', '',
    data.email       || '',
  ]);

  return { success: true, message: 'Dossier de vérification enregistré.', id };
}

// ════════════════════════════════════════════════════════════════
//  6. INSCRIRE UN AFFILIÉ
// ════════════════════════════════════════════════════════════════
function inscrireAffilie(data, ss) {
  let sheet = ss.getSheetByName(SHEET_NAME_AFFILIATIONS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME_AFFILIATIONS);
    const h = ['ID','Date','Nom Revendeur','WhatsApp','Ville','Vendeur Souhaité','Produits Souhaités','Score Initial','Statut','Notes'];
    const hr = sheet.getRange(1, 1, 1, h.length);
    hr.setValues([h]);
    hr.setFontWeight('bold');
    hr.setBackground('#0f3460');
    hr.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }

  const id = 'AFF-' + Date.now();
  sheet.appendRow([
    id, new Date().toLocaleString('fr-FR'),
    data.nom || '', data.whatsapp || data.telephone || '', data.ville || '',
    data.vendeur || '', data.produits || '', 'Nouveau', 'En attente', '',
  ]);

  return { success: true, message: 'Inscription affilié enregistrée.', id };
}

// ════════════════════════════════════════════════════════════════
//  7. GPS — POSITION DES LIVREURS EN TEMPS RÉEL
// ════════════════════════════════════════════════════════════════
function getLivreurs() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_POSITIONS);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];

  return data.slice(1)
    .filter(row => row[6] === true || row[6] === 'TRUE')
    .map(row => ({
      id:       row[0] || '',
      nom:      row[1] || '',
      tel:      row[2] || '',
      vehicule: row[3] || 'moto',
      lat:      parseFloat(row[4]) || 0,
      lng:      parseFloat(row[5]) || 0,
      actif:    row[6] === true || row[6] === 'TRUE',
      ts:       row[7] || '',
      zone:     row[8] || 'Cotonou',
      note:     parseFloat(row[9]) || 4.5,
      courses:  parseInt(row[10]) || 0,
      tarif:    row[11] || '500–1000',
      dispo:    row[6] === true || row[6] === 'TRUE',
    }));
}

function getPosition(livreurId) {
  if (!livreurId) return { error: 'ID livreur requis.' };

  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_POSITIONS);
  if (!sheet) return { found: false };

  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if ((data[i][0] || '').toString() === livreurId.toString()) {
      return {
        found:    true,
        id:       data[i][0],
        nom:      data[i][1],
        vehicule: data[i][3],
        lat:      parseFloat(data[i][4]) || 0,
        lng:      parseFloat(data[i][5]) || 0,
        actif:    data[i][6] === true || data[i][6] === 'TRUE',
        ts:       data[i][7] ? data[i][7].toString() : '',
      };
    }
  }
  return { found: false };
}

function setPosition(data, ss) {
  let sheet = ss.getSheetByName(SHEET_NAME_POSITIONS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME_POSITIONS);
    const h = ['ID','Nom','Téléphone','Véhicule','Lat','Lng','Actif','Timestamp','Zone','Note','Courses','Tarif'];
    const hr = sheet.getRange(1, 1, 1, h.length);
    hr.setValues([h]);
    hr.setFontWeight('bold');
    hr.setBackground('#1a1a2e');
    hr.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }

  const livreurId = data.id || ('LR-' + (data.tel || '').replace(/[^0-9]/g,'').slice(-8));
  const ts        = new Date().toLocaleString('fr-FR');

  const allData = sheet.getDataRange().getValues();
  let rowIndex  = -1;
  for (let i = 1; i < allData.length; i++) {
    if ((allData[i][0] || '').toString() === livreurId.toString()) {
      rowIndex = i + 1;
      break;
    }
  }

  const rowData = [
    livreurId, data.nom || '', data.tel || '', data.vehicule || 'moto',
    parseFloat(data.lat) || 0, parseFloat(data.lng) || 0,
    data.actif !== false, ts,
    data.zone || 'Cotonou', data.note || 4.5, data.courses || 0, data.tarif || '500–1000',
  ];

  if (rowIndex > 0) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
  } else {
    sheet.appendRow(rowData);
  }

  return { success: true, id: livreurId, ts };
}

// ════════════════════════════════════════════════════════════════
//  8. INSCRIPTION LIVREUR (avec CNI + caution)
// ════════════════════════════════════════════════════════════════
function creerFeuilleLivreurs(ss) {
  const sheet = ss.insertSheet(SHEET_NAME_LIVREURS);
  const h = [
    'ID','Date','Prénom','Nom','Téléphone','Email','Ville','Véhicule','Plaque Immat.',
    'Parrain Nom','Parrain Tél','Caution (FCFA)','Statut Caution',
    'Statut','Score','Nb Courses','Notes Admin','Code CNI'
  ];
  const hr = sheet.getRange(1, 1, 1, h.length);
  hr.setValues([h]);
  hr.setFontWeight('bold');
  hr.setBackground('#0d1117');
  hr.setFontColor('#f5c518');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 130);
  sheet.setColumnWidth(3, 100);
  sheet.setColumnWidth(4, 100);
  return sheet;
}

function inscrireLivreur(data, ss) {
  let sheet = ss.getSheetByName(SHEET_NAME_LIVREURS);
  if (!sheet) sheet = creerFeuilleLivreurs(ss);

  // Vérifier si ce numéro existe déjà
  const allData = sheet.getDataRange().getValues();
  const telNorm = (data.telephone || '').replace(/\s/g, '');
  for (let i = 1; i < allData.length; i++) {
    const t = (allData[i][COL_LIV_TEL - 1] || '').toString().replace(/\s/g, '');
    if (t === telNorm || t.endsWith(telNorm) || telNorm.endsWith(t)) {
      return { error: 'Un dossier existe déjà pour ce numéro.', existingId: allData[i][0] };
    }
  }

  // Calculer la caution selon le type de véhicule
  const vehicule = data.vehicule || 'moto';
  const caution  = vehicule === 'voiture' ? 5000 : 2000; // FCFA

  const id = 'LVR-' + Date.now();
  sheet.appendRow([
    id, new Date().toLocaleString('fr-FR'),
    data.prenom      || '',
    data.nom         || '',
    data.telephone   || '',
    data.email       || '',
    data.ville       || '',
    vehicule,
    data.plaque      || '',
    data.parrainNom  || '',
    data.parrainTel  || '',
    caution,
    'Non payée',     // Statut caution
    'en_attente',    // Statut global
    'nouveau',       // Score
    0,               // Nb courses
    '',              // Notes admin
    data.codeCNI     || '',
  ]);

  return { success: true, id, caution, message: 'Inscription enregistrée. Veuillez payer la caution.' };
}

function checkLivreur(tel) {
  if (!tel) return { error: 'Téléphone requis.' };

  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_LIVREURS);
  if (!sheet) return { found: false };

  const data    = sheet.getDataRange().getValues();
  const telNorm = tel.replace(/\s/g, '');

  for (let i = data.length - 1; i >= 1; i--) {
    const t = (data[i][COL_LIV_TEL - 1] || '').toString().replace(/\s/g, '');
    if (t === telNorm || t.endsWith(telNorm) || telNorm.endsWith(t)) {
      return {
        found:       true,
        id:          data[i][COL_LIV_ID - 1]       || '',
        prenom:      data[i][COL_LIV_PRENOM - 1]   || '',
        nom:         data[i][COL_LIV_NOM - 1]      || '',
        tel:         data[i][COL_LIV_TEL - 1]      || '',
        vehicule:    data[i][COL_LIV_VEHICULE - 1] || '',
        plaque:      data[i][COL_LIV_PLAQUE - 1]   || '',
        caution:     data[i][COL_LIV_CAUTION - 1]  || 0,
        cautionStat: data[i][COL_LIV_CAU_STAT - 1] || 'Non payée',
        statut:      data[i][COL_LIV_STATUT - 1]   || 'en_attente',
        score:       data[i][COL_LIV_SCORE - 1]    || 'nouveau',
        courses:     data[i][COL_LIV_COURSES - 1]  || 0,
        notes:       data[i][COL_LIV_NOTES - 1]    || '',
      };
    }
  }
  return { found: false, message: 'Aucun dossier livreur trouvé.' };
}

function getLivreursAdmin() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_LIVREURS);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];

  return data.slice(1).map(row => ({
    id:          row[COL_LIV_ID - 1]       || '',
    date:        row[COL_LIV_DATE - 1]     || '',
    prenom:      row[COL_LIV_PRENOM - 1]   || '',
    nom:         row[COL_LIV_NOM - 1]      || '',
    tel:         row[COL_LIV_TEL - 1]      || '',
    email:       row[COL_LIV_EMAIL - 1]    || '',
    ville:       row[COL_LIV_VILLE - 1]    || '',
    vehicule:    row[COL_LIV_VEHICULE - 1] || '',
    plaque:      row[COL_LIV_PLAQUE - 1]   || '',
    parrainNom:  row[COL_LIV_PARRAIN - 1]  || '',
    parrainTel:  row[COL_LIV_PAR_TEL - 1]  || '',
    caution:     row[COL_LIV_CAUTION - 1]  || 0,
    cautionStat: row[COL_LIV_CAU_STAT - 1] || '',
    statut:      row[COL_LIV_STATUT - 1]   || '',
    score:       row[COL_LIV_SCORE - 1]    || '',
    courses:     row[COL_LIV_COURSES - 1]  || 0,
    notes:       row[COL_LIV_NOTES - 1]    || '',
  }));
}

function validerLivreur(data, ss) {
  const sheet = ss.getSheetByName(SHEET_NAME_LIVREURS);
  if (!sheet) return { error: 'Feuille Livreurs introuvable.' };

  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if ((rows[i][COL_LIV_ID - 1] || '').toString() === (data.id || '').toString()) {
      sheet.getRange(i + 1, COL_LIV_STATUT).setValue(data.statut || 'approuvé');
      if (data.notes) sheet.getRange(i + 1, COL_LIV_NOTES).setValue(data.notes);
      return { success: true, message: 'Statut mis à jour.' };
    }
  }
  return { error: 'Livreur introuvable.' };
}

function updateCaution(data, ss) {
  const sheet = ss.getSheetByName(SHEET_NAME_LIVREURS);
  if (!sheet) return { error: 'Feuille Livreurs introuvable.' };

  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if ((rows[i][COL_LIV_ID - 1] || '').toString() === (data.id || '').toString()) {
      sheet.getRange(i + 1, COL_LIV_CAU_STAT).setValue(data.cautionStatut || 'Payée');
      return { success: true };
    }
  }
  return { error: 'Livreur introuvable.' };
}

// ════════════════════════════════════════════════════════════════
//  9. CODES DE CONFIRMATION LIVRAISON
//  Génère un code à 4 chiffres que le client donne au livreur
//  pour prouver la livraison.
// ════════════════════════════════════════════════════════════════
function creerFeuilleConfirmations(ss) {
  const sheet = ss.insertSheet(SHEET_NAME_CONFIRMATIONS);
  const h = ['ID','Date','Code','Livreur ID','Livreur Nom','Livreur Tél','Client Nom','Client Tél','Statut','Notes','Photo URL'];
  const hr = sheet.getRange(1, 1, 1, h.length);
  hr.setValues([h]);
  hr.setFontWeight('bold');
  hr.setBackground('#1a1a2e');
  hr.setFontColor('#f5c518');
  sheet.setFrozenRows(1);
  return sheet;
}

function genererCodeLivraison(data, ss) {
  let sheet = ss.getSheetByName(SHEET_NAME_CONFIRMATIONS);
  if (!sheet) sheet = creerFeuilleConfirmations(ss);

  const code = String(Math.floor(1000 + Math.random() * 9000)); // 4 chiffres
  const id   = 'CONF-' + Date.now();

  sheet.appendRow([
    id, new Date().toLocaleString('fr-FR'),
    code,
    data.livreurId  || '',
    data.livreurNom || '',
    data.livreurTel || '',
    data.clientNom  || '',
    data.clientTel  || '',
    'en_attente',
    '',
    '',
  ]);

  return { success: true, id, code };
}

function confirmerLivraison(data, ss) {
  const sheet = ss.getSheetByName(SHEET_NAME_CONFIRMATIONS);
  if (!sheet) return { error: 'Aucune confirmation en attente.' };

  const rows = sheet.getDataRange().getValues();

  // Chercher par ID de livreur + code
  for (let i = 1; i < rows.length; i++) {
    const rowLivreurId = (rows[i][3] || '').toString();
    const rowCode      = (rows[i][2] || '').toString();
    const rowStatut    = (rows[i][8] || '').toString();

    if (rowLivreurId === (data.livreurId || '').toString()
        && rowCode === (data.code || '').toString()
        && rowStatut === 'en_attente') {
      sheet.getRange(i + 1, 9).setValue('confirmé');
      if (data.notes)    sheet.getRange(i + 1, 10).setValue(data.notes);
      if (data.photoUrl) sheet.getRange(i + 1, 11).setValue(data.photoUrl);

      // Incrémenter le compteur de courses du livreur
      incrementerCourses(data.livreurId, ss);

      return { success: true, message: 'Livraison confirmée ! Paiement débloqué.' };
    }
  }

  return { error: 'Code incorrect ou déjà utilisé.', success: false };
}

function getConfirmations(livreurId) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_CONFIRMATIONS);
  if (!sheet || !livreurId) return [];

  const data = sheet.getDataRange().getValues();
  return data.slice(1)
    .filter(row => (row[3] || '').toString() === livreurId.toString())
    .map(row => ({
      id:         row[0],
      date:       row[1],
      code:       row[2],
      livreurId:  row[3],
      livreurNom: row[4],
      clientNom:  row[6],
      statut:     row[8],
      notes:      row[9],
    }));
}

function signalerLitige(data, ss) {
  const sheet = ss.getSheetByName(SHEET_NAME_CONFIRMATIONS);
  if (!sheet) return { error: 'Aucune confirmation trouvée.' };

  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if ((rows[i][0] || '').toString() === (data.confirmationId || '').toString()) {
      sheet.getRange(i + 1, 9).setValue('litige');
      sheet.getRange(i + 1, 10).setValue(data.raison || '');
      return { success: true, message: 'Litige signalé. L\'équipe FANKÈ vous contactera.' };
    }
  }
  return { error: 'Confirmation introuvable.' };
}

function incrementerCourses(livreurId, ss) {
  try {
    const sheet = ss.getSheetByName(SHEET_NAME_LIVREURS);
    if (!sheet) return;
    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if ((rows[i][COL_LIV_ID - 1] || '').toString() === (livreurId || '').toString()) {
        const currentCourses = parseInt(rows[i][COL_LIV_COURSES - 1]) || 0;
        sheet.getRange(i + 1, COL_LIV_COURSES).setValue(currentCourses + 1);

        // Mise à jour du score automatique
        const newCourses = currentCourses + 1;
        let score = 'nouveau';
        if (newCourses >= 50)      score = 'or';
        else if (newCourses >= 20) score = 'argent';
        else if (newCourses >= 5)  score = 'bronze';
        sheet.getRange(i + 1, COL_LIV_SCORE).setValue(score);
        break;
      }
    }
  } catch(e) { Logger.log('Erreur incrementer courses: ' + e.message); }
}

// ════════════════════════════════════════════════════════════════
//  10. BLACKLIST PUBLIQUE
// ════════════════════════════════════════════════════════════════
function creerFeuilleBlacklist(ss) {
  const sheet = ss.insertSheet(SHEET_NAME_BLACKLIST);
  const h = ['ID','Date','Prénom','Nom','Téléphone','Véhicule','Plaque','Raison','Signalé par','Statut'];
  const hr = sheet.getRange(1, 1, 1, h.length);
  hr.setValues([h]);
  hr.setFontWeight('bold');
  hr.setBackground('#7f0000');
  hr.setFontColor('#ffffff');
  sheet.setFrozenRows(1);
  return sheet;
}

function blacklisterLivreur(data, ss) {
  // 1. Ajouter à la Blacklist
  let blSheet = ss.getSheetByName(SHEET_NAME_BLACKLIST);
  if (!blSheet) blSheet = creerFeuilleBlacklist(ss);

  const id = 'BL-' + Date.now();
  blSheet.appendRow([
    id, new Date().toLocaleString('fr-FR'),
    data.prenom     || '',
    data.nom        || '',
    data.telephone  || '',
    data.vehicule   || '',
    data.plaque     || '',
    data.raison     || '',
    data.signalePar || 'Admin FANKÈ',
    'Actif',
  ]);

  // 2. Mettre à jour le statut dans Livreurs si l'ID est fourni
  if (data.livreurId) {
    const livSheet = ss.getSheetByName(SHEET_NAME_LIVREURS);
    if (livSheet) {
      const rows = livSheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if ((rows[i][COL_LIV_ID - 1] || '').toString() === data.livreurId.toString()) {
          livSheet.getRange(i + 1, COL_LIV_STATUT).setValue('blacklisté');
          livSheet.getRange(i + 1, COL_LIV_NOTES).setValue('BLACKLISTÉ : ' + (data.raison || ''));
          break;
        }
      }
    }
  }

  return { success: true, id, message: 'Livreur blacklisté et enregistré.' };
}

function getBlacklist() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_BLACKLIST);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];

  return data.slice(1)
    .filter(row => (row[9] || '') === 'Actif')
    .map(row => ({
      id:         row[0] || '',
      date:       row[1] || '',
      prenom:     row[2] || '',
      nom:        row[3] || '',
      telephone:  row[4] || '',
      vehicule:   row[5] || '',
      plaque:     row[6] || '',
      raison:     row[7] || '',
      signalePar: row[8] || '',
    }));
}

// ════════════════════════════════════════════════════════════════
//  11. TRIGGER — EMAIL AUTOMATIQUE QUAND STATUT CHANGE
// ════════════════════════════════════════════════════════════════
function installerTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(t => {
    if (t.getHandlerFunction() === 'onModificationStatut') ScriptApp.deleteTrigger(t);
  });

  ScriptApp.newTrigger('onModificationStatut')
    .forSpreadsheet(SpreadsheetApp.getActive())
    .onEdit()
    .create();

  Logger.log('✅ Trigger installé avec succès !');
}

function onModificationStatut(e) {
  try {
    const sheet = e.source.getActiveSheet();
    const range = e.range;
    const col   = range.getColumn();
    const row   = range.getRow();
    if (row === 1) return;

    // ── Vérifications d'identité ──
    if (sheet.getName() === SHEET_NAME_VERIFICATIONS && col === COL_VRF_STATUT) {
      const nouveauStatut = e.value || '';
      if (nouveauStatut !== 'Approuvé' && nouveauStatut !== 'Refusé') return;

      const prenom = sheet.getRange(row, COL_VRF_PRENOM).getValue() || '';
      const nom    = sheet.getRange(row, COL_VRF_NOM).getValue()    || '';
      const email  = sheet.getRange(row, COL_VRF_EMAIL).getValue()  || '';
      const notes  = sheet.getRange(row, COL_VRF_NOTES).getValue()  || '';
      if (!email) return;

      if (nouveauStatut === 'Approuvé') {
        MailApp.sendEmail({
          to: email,
          subject: '✅ Votre identité FANKÈ est vérifiée !',
          htmlBody: emailApprouve(prenom, nom, notes),
        });
      } else {
        MailApp.sendEmail({
          to: email,
          subject: '❌ Dossier FANKÈ — Action requise',
          htmlBody: emailRefuse(prenom, nom, notes),
        });
      }
    }

    // ── Livreurs : statut approuvé/refusé ──
    if (sheet.getName() === SHEET_NAME_LIVREURS && col === COL_LIV_STATUT) {
      const nouveauStatut = e.value || '';
      if (nouveauStatut !== 'approuvé' && nouveauStatut !== 'refusé') return;

      const prenom = sheet.getRange(row, COL_LIV_PRENOM).getValue() || '';
      const nom    = sheet.getRange(row, COL_LIV_NOM).getValue()    || '';
      const email  = sheet.getRange(row, COL_LIV_EMAIL).getValue()  || '';
      const caution = sheet.getRange(row, COL_LIV_CAUTION).getValue() || 0;
      if (!email) return;

      if (nouveauStatut === 'approuvé') {
        MailApp.sendEmail({
          to: email,
          subject: '✅ Dossier livreur FANKÈ approuvé !',
          htmlBody: emailLivreurApprouve(prenom, nom, caution),
        });
      } else {
        MailApp.sendEmail({
          to: email,
          subject: '❌ Dossier livreur FANKÈ — Non approuvé',
          htmlBody: emailRefuse(prenom, nom, ''),
        });
      }
    }

  } catch(err) {
    Logger.log('Erreur trigger email : ' + err.message);
  }
}

// ════════════════════════════════════════════════════════════════
//  Templates emails
// ════════════════════════════════════════════════════════════════
function emailHeader() {
  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
    <div style="background:#1a1a2e;padding:2rem;text-align:center">
      <h1 style="color:#f5c518;margin:0;font-size:1.8rem">FANKÈ</h1>
      <p style="color:#fff;margin:.5rem 0 0">Plateforme de Vendeurs · Bénin</p>
    </div>`;
}

function emailFooter() {
  return `<div style="background:#f5f5f5;padding:1rem;text-align:center;font-size:.8rem;color:#888">
      FANKÈ — Cotonou, Bénin · <a href="https://wa.me/22901990049">WhatsApp</a>
    </div></div>`;
}

function emailApprouve(prenom, nom, notes) {
  return emailHeader() + `
    <div style="padding:2rem;background:#fff">
      <h2 style="color:#2e7d32">✅ Identité Vérifiée !</h2>
      <p>Bonjour <strong>${prenom} ${nom}</strong>,</p>
      <p>Votre dossier a été <strong style="color:#2e7d32">approuvé</strong> par l'équipe FANKÈ.</p>
      <div style="background:#e8f5e9;border-radius:8px;padding:1.2rem;margin:1.5rem 0;border-left:4px solid #2e7d32">
        <strong>🎯 Vous pouvez maintenant :</strong><br/>
        &nbsp;&nbsp;• Accéder aux crédits vendeurs<br/>
        &nbsp;&nbsp;• Devenir revendeur affilié<br/>
        &nbsp;&nbsp;• Rejoindre le réseau FANKÈ
      </div>
      ${notes ? `<p><strong>Note :</strong> ${notes}</p>` : ''}
      <a href="https://wa.me/22901990049" style="display:inline-block;background:#25d366;color:#fff;padding:.8rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:bold">
        📱 Contacter FANKÈ
      </a>
    </div>` + emailFooter();
}

function emailRefuse(prenom, nom, notes) {
  return emailHeader() + `
    <div style="padding:2rem;background:#fff">
      <h2 style="color:#c62828">❌ Dossier non validé</h2>
      <p>Bonjour <strong>${prenom} ${nom}</strong>,</p>
      <p>Votre dossier n'a pas pu être validé en l'état.</p>
      ${notes ? `<div style="background:#fff3e0;border-radius:8px;padding:1.2rem;margin:1.5rem 0;border-left:4px solid #e65100">
        <strong>Raison :</strong> ${notes}
      </div>` : ''}
      <p>Vous pouvez soumettre un nouveau dossier ou contacter notre équipe.</p>
      <a href="https://wa.me/22901990049" style="display:inline-block;background:#25d366;color:#fff;padding:.8rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:bold">
        📱 Contacter FANKÈ
      </a>
    </div>` + emailFooter();
}

function emailLivreurApprouve(prenom, nom, caution) {
  return emailHeader() + `
    <div style="padding:2rem;background:#fff">
      <h2 style="color:#2e7d32">✅ Dossier Livreur Approuvé !</h2>
      <p>Bonjour <strong>${prenom} ${nom}</strong>,</p>
      <p>Félicitations ! Votre dossier de livreur a été <strong style="color:#2e7d32">approuvé</strong>.</p>
      <div style="background:#e8f5e9;border-radius:8px;padding:1.2rem;margin:1.5rem 0;border-left:4px solid #2e7d32">
        <strong>🛵 Vous pouvez maintenant :</strong><br/>
        &nbsp;&nbsp;• Activer votre GPS sur le tableau de bord livreur<br/>
        &nbsp;&nbsp;• Accepter des courses FANKÈ<br/>
        &nbsp;&nbsp;• Gagner de l'argent chaque jour<br/><br/>
        <strong>💰 Votre caution :</strong> ${caution.toLocaleString()} FCFA (remboursable si vous arrêtez)
      </div>
      <a href="https://wa.me/22901990049" style="display:inline-block;background:#25d366;color:#fff;padding:.8rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:bold">
        📱 Contacter FANKÈ
      </a>
    </div>` + emailFooter();
}

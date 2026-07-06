/*
  FANKÈ — Netlify Function : analyser-repas.js
  Proxy sécurisé vers Google Gemini 2.0 Flash
  La clé API est stockée dans les variables d'environnement Netlify
  (jamais exposée au navigateur)
*/

exports.handler = async (event) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Méthode non autorisée' }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503, headers,
      body: JSON.stringify({ error: 'GEMINI_API_KEY non configurée', demo: true })
    };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Corps de requête invalide' }) };
  }

  const { imageBase64, mimeType } = body;
  if (!imageBase64 || !mimeType) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Image manquante' }) };
  }

  const prompt = `Tu es un expert culinaire spécialisé dans la cuisine africaine, béninoise, et de l'Afrique de l'Ouest.

Analyse cette image de repas avec PRÉCISION. Identifie le plat exact (même si ce n'est pas africain).

Retourne UNIQUEMENT un JSON valide avec cette structure (aucun texte autour, aucun markdown) :

{
  "plat": "Nom précis du plat en français",
  "pays": "Pays ou région d'origine exacte",
  "emoji": "1 seul emoji représentant le plat",
  "confiance": "élevée / moyenne / faible",
  "tags": ["tag1", "tag2", "tag3"],
  "temps_prep": "durée ex: 45 min",
  "difficulte": "Facile ou Moyen ou Difficile",
  "portions": "ex: 4 personnes",
  "calories": "ex: 380 kcal / portion",
  "conseil": "Conseil pratique du chef (1-2 phrases)",
  "ingredients": [
    {
      "nom": "Nom de l'ingrédient en français",
      "quantite": "quantité précise ex: 200g",
      "emoji": "emoji de l'ingrédient",
      "essentiel": true
    }
  ],
  "etapes": [
    "Étape 1 détaillée",
    "Étape 2 détaillée",
    "Étape 3 détaillée"
  ]
}

Règles importantes :
- Pour la cuisine béninoise/togolaise/ivoirienne/ghanéenne : sois très précis sur les noms locaux
- Liste AU MOINS 6 ingrédients et AU MOINS 5 étapes
- Les ingrédients doivent être réalistes et disponibles en Afrique de l'Ouest
- Si tu n'es pas certain du plat, indique confiance: "faible" mais donne quand même ta meilleure estimation`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: imageBase64 } }
            ]
          }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 2000,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini error:', response.status, errText);
      return {
        statusCode: 502, headers,
        body: JSON.stringify({ error: `Erreur Gemini: ${response.status}`, demo: true })
      };
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return { statusCode: 502, headers, body: JSON.stringify({ error: 'Réponse vide', demo: true }) };
    }

    // Nettoyer et parser le JSON
    const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const result = JSON.parse(clean);

    return { statusCode: 200, headers, body: JSON.stringify({ success: true, result }) };

  } catch (err) {
    console.error('Function error:', err.message);
    return {
      statusCode: 500, headers,
      body: JSON.stringify({ error: err.message, demo: true })
    };
  }
};

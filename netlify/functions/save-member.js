// netlify/functions/save-member.js

exports.handler = async function (event, context) {

  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  // ✅ SEULE MODIFICATION IMPORTANTE
  const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;

  // ✅ Tu gardes tes valeurs comme tu veux
  const AIRTABLE_BASE_ID = 'appKQ6Mw6b4VkISui';
  const AIRTABLE_TABLE_NAME = 'tblbZqPygCZ5DDkvB';

  if (!AIRTABLE_API_KEY || !AIRTABLE_BASE_ID) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Configuration Airtable manquante.' })
    };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'JSON invalide.' }) };
  }

  const fields = {
    "Nom": body.nom || '',
    "Prénom": body.prenom || '',
    "Sexe": body.sexe || '',
    "Téléphone": body.telephone || '',
    "Profession": body.profession || '',
    "Quartier": body.quartier || '',
    "Date": body.dateNaissance || '',
    "Situation": body.situationMatrimoniale || '',
    "Enfants": parseInt(body.nbEnfants) || 0,
  };

  try {
    const response = await fetch(
      `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fields }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ error: result.error?.message || 'Erreur Airtable.' })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, id: result.id })
    };

  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Erreur réseau : ' + err.message })
    };
  }
};
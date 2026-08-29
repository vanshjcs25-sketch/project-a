/**
 * AI Provider Abstraction Layer — Gemini 1.5
 * Text model  : gemini-1.5-flash
 * Embedding   : text-embedding-004
 */

const axios = require('axios');

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TEXT_MODEL      = 'gemini-3.6-flash';
const EMBEDDING_MODEL = 'gemini-embedding-001';

const apiKey = () => {
  const key = process.env.AI_API_KEY;
  if (!key || key === 'your_gemini_api_key_here') {
    throw new Error('AI_API_KEY not configured. Get a free key at https://aistudio.google.com');
  }
  return key;
};

/* ─── Text generation ──────────────────────────────────────────────── */
const generateText = async (prompt, context = '') => {
  const key = apiKey();

  const fullPrompt = context
    ? `You are a regulatory compliance assistant for Indian industries.
Answer ONLY based on the provided regulatory documents below.
If the answer cannot be found in the context, say exactly:
"I cannot find this information in the available regulatory documents. Please consult the relevant authority directly."
Do NOT use your own training knowledge for regulatory facts.

=== REGULATORY DOCUMENTS ===
${context}
=== END OF DOCUMENTS ===

Question: ${prompt}`
    : prompt;

  try {
    const res = await axios.post(
      `${BASE}/${TEXT_MODEL}:generateContent?key=${key}`,
      {
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 1024 },
      }
    );

    const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini');
    return text;
  } catch (err) {
    const status = err.response?.status;
    const msg    = err.response?.data?.error?.message || err.message;
    if (status === 400) throw new Error(`Gemini 400 Bad Request: ${msg}`);
    if (status === 403) throw new Error('Gemini 403: Invalid API key or API not enabled.');
    if (status === 429) throw new Error('Gemini rate limit hit. Wait a moment and try again.');
    throw new Error(`Text generation failed: ${msg}`);
  }
};

/* ─── Embeddings ───────────────────────────────────────────────────── */
const generateEmbedding = async (text) => {
  const key = apiKey();
  const safeText = text.slice(0, 8000);

  try {
    const res = await axios.post(
      `${BASE}/${EMBEDDING_MODEL}:embedContent?key=${key}`,
      {
        model: `models/${EMBEDDING_MODEL}`,
        content: { parts: [{ text: safeText }] },
      }
    );

    const values = res.data?.embedding?.values;
    if (!values || values.length === 0) throw new Error('Empty embedding returned');
    return values;
  } catch (err) {
    const status = err.response?.status;
    const msg    = err.response?.data?.error?.message || err.message;
    if (status === 400) throw new Error(`Embedding 400 Bad Request: ${msg}`);
    if (status === 403) throw new Error('Embedding 403: Invalid API key or Embedding API not enabled.');
    if (status === 429) throw new Error('Embedding rate limit hit. Wait a moment and try again.');
    throw new Error(`Embedding generation failed: ${msg}`);
  }
};

/* ─── Cosine similarity ────────────────────────────────────────────── */
const cosineSimilarity = (a, b) => {
  if (a.length !== b.length) return 0;
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot  += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
};

/* ─── RAG query ────────────────────────────────────────────────────── */
const ragQuery = async (question, userProfile = null) => {
  const RegulatoryDocument = require('../models/RegulatoryDocument');

  // Step 1: Check if we have any documents — skip embedding if none
  const docFilter = { processingStatus: 'completed' };
  if (userProfile?.state) {
    docFilter.state = { $in: [userProfile.state, 'National'] };
  }

  const documents = await RegulatoryDocument.find(docFilter);

  // Collect all chunks that have embeddings
  const allChunks = [];
  for (const doc of documents) {
    for (const chunk of doc.chunks) {
      if (chunk.embedding && chunk.embedding.length > 0) {
        allChunks.push({
          content: chunk.content,
          sectionTitle: chunk.sectionTitle,
          source: doc.title,
          authority: doc.authority,
          state: doc.state,
          pageNumber: chunk.pageNumber,
          embedding: chunk.embedding,
        });
      }
    }
  }

  // If no embedded chunks exist, answer directly with Gemini (no grounding)
  if (allChunks.length === 0) {
    try {
      const answer = await generateText(
        `You are a regulatory compliance assistant for Indian industries. 
Answer this question about Indian industrial regulations concisely and accurately. 
Add a note that your answer is based on general knowledge and not verified documents.

Question: ${question}`
      );
      return {
        answer,
        sources: [],
        hasGrounding: false,
        note: 'No regulatory documents uploaded yet. Answer based on general knowledge.',
      };
    } catch (err) {
      return {
        answer: 'No regulatory documents have been uploaded yet. Please ask an admin to upload official regulatory PDFs for grounded answers.',
        sources: [],
        hasGrounding: false,
      };
    }
  }

  // Step 2: Embed the question
  const questionEmbedding = await generateEmbedding(question);

  // Step 3: Score all chunks
  const scored = allChunks.map(chunk => ({
    ...chunk,
    similarity: cosineSimilarity(questionEmbedding, chunk.embedding),
  }));

  // Step 4: Top 5 above threshold
  const topChunks = scored
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5)
    .filter(c => c.similarity > 0.5);

  if (topChunks.length === 0) {
    return {
      answer: 'I cannot find relevant information in the available regulatory documents for your question. Please consult the relevant government authority directly.',
      sources: [],
      hasGrounding: false,
    };
  }

  // Step 5: Build grounded context
  const context = topChunks
    .map((c, i) =>
      `[${i + 1}] Source: ${c.source} (${c.authority}, ${c.state}${c.pageNumber ? `, Page ${c.pageNumber}` : ''})\n` +
      (c.sectionTitle ? `Section: ${c.sectionTitle}\n` : '') +
      c.content
    )
    .join('\n\n---\n\n');

  // Step 6: Generate grounded answer
  const answer = await generateText(question, context);

  return {
    answer,
    sources: topChunks.map((c, i) => ({
      citationNumber: i + 1,
      source: c.source,
      authority: c.authority,
      state: c.state,
      pageNumber: c.pageNumber,
      sectionTitle: c.sectionTitle,
      relevanceScore: Math.round(c.similarity * 100),
    })),
    hasGrounding: true,
  };
};

module.exports = { generateText, generateEmbedding, ragQuery };

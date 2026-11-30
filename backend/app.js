import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '40kb' }));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const table = 'notes';

function requireDatabase(res) {
  if (supabase) return true;
  res.status(503).json({ error: 'Configure SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no backend.' });
  return false;
}

function validateNote(body = {}) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  if (!title) return { error: 'Escreva um título para a nota.' };
  if (title.length > 120) return { error: 'O título pode ter até 120 caracteres.' };
  if (content.length > 8000) return { error: 'O conteúdo pode ter até 8.000 caracteres.' };
  return { note: { title, content } };
}

app.get('/api/health', (_req, res) => res.json({ ok: true, storage: supabase ? 'supabase' : 'not-configured' }));

app.get('/api/notes', async (_req, res) => {
  if (!requireDatabase(res)) return;
  try {
    const { data, error } = await supabase.from(table).select('*').order('updated_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/notes/:id', async (req, res) => {
  if (!requireDatabase(res)) return;
  try {
    const { data, error } = await supabase.from(table).select('*').eq('id', req.params.id).maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Nota não encontrada.' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/notes', async (req, res) => {
  if (!requireDatabase(res)) return;
  const { note, error: validationError } = validateNote(req.body);
  if (validationError) return res.status(400).json({ error: validationError });
  try {
    const { data, error } = await supabase.from(table).insert(note).select().single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/notes/:id', async (req, res) => {
  if (!requireDatabase(res)) return;
  const { note, error: validationError } = validateNote(req.body);
  if (validationError) return res.status(400).json({ error: validationError });
  try {
    const { data, error } = await supabase.from(table).update({ ...note, updated_at: new Date().toISOString() }).eq('id', req.params.id).select().maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Nota não encontrada.' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/notes/:id', async (req, res) => {
  if (!requireDatabase(res)) return;
  try {
    const { data, error } = await supabase.from(table).delete().eq('id', req.params.id).select('id').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Nota não encontrada.' });
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default app;

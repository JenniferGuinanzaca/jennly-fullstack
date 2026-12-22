import { createClient } from '@supabase/supabase-js';
import type { Request, Response, NextFunction } from 'express';
import type { Database } from './database.types.js';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Missing Supabase URL or publishable key.');
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid authorization token.' });
    return;
  }

  const token = authHeader.slice(7);

  if (!token) {
    res.status(401).json({ error: 'Missing authorization token.' });
    return;
  }

  const supabase = createClient<Database>(
    supabaseUrl!,
    supabasePublishableKey!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    }
  );

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    res.status(401).json({ error: 'Invalid or expired authorization token.' });
    return;
  }

  res.locals.user = data.user;
  res.locals.supabase = supabase;

  next();
}

import { Router } from 'express';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const tripId = Number(req.query.trip_id);

  if (!Number.isInteger(tripId) || tripId <= 0) {
    res.status(400).json({ error: 'A valid trip ID is required.' });
    return;
  }

  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('trip_id', tripId)
    .eq('user_id', userId)
    .order('expense_date', { ascending: false });

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json(data);
});

router.post('/', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const { trip_id, description, category, amount, expense_date } = req.body;

  if (
    !Number.isInteger(trip_id) ||
    trip_id <= 0 ||
    typeof description !== 'string' ||
    !description.trim() ||
    typeof category !== 'string' ||
    !category.trim()
  ) {
    res.status(400).json({
      error: 'A valid trip ID, description, and category are required.',
    });
    return;
  }

  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    res.status(400).json({
      error: 'Expense amount must be greater than zero.',
    });
    return;
  }

  if (
    expense_date !== undefined &&
    (typeof expense_date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(expense_date))
  ) {
    res.status(400).json({ error: 'Expense date must use YYYY-MM-DD format.' });
    return;
  }

  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .select('id')
    .eq('id', trip_id)
    .eq('user_id', userId)
    .maybeSingle();

  if (tripError) {
    res.status(500).json({ error: tripError.message });
    return;
  }

  if (!trip) {
    res.status(404).json({ error: 'Trip not found.' });
    return;
  }

  const { data, error } = await supabase
    .from('expenses')
    .insert({
      trip_id,
      description: description.trim(),
      category: category.trim(),
      amount,
      expense_date: expense_date ?? undefined,
      user_id: userId,
    })
    .select()
    .single();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(201).json(data);
});

router.put('/:id', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const id = Number(req.params.id);
  const { description, category, amount, expense_date } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid expense ID.' });
    return;
  }

  if (
    typeof description !== 'string' ||
    !description.trim() ||
    typeof category !== 'string' ||
    !category.trim()
  ) {
    res.status(400).json({
      error: 'Description and category are required.',
    });
    return;
  }

  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    res.status(400).json({
      error: 'Expense amount must be greater than zero.',
    });
    return;
  }

  if (
    typeof expense_date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(expense_date)
  ) {
    res.status(400).json({ error: 'A valid expense date is required.' });
    return;
  }

  const { data, error } = await supabase
    .from('expenses')
    .update({
      description: description.trim(),
      category: category.trim(),
      amount,
      expense_date,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  if (!data) {
    res.status(404).json({ error: 'Expense not found.' });
    return;
  }

  res.json(data);
});

router.delete('/:id', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid expense ID.' });
    return;
  }

  const { data, error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  if (!data) {
    res.status(404).json({ error: 'Expense not found.' });
    return;
  }

  res.json({ message: 'Expense deleted successfully.' });
});

export default router;


import express from 'express';
import multer from 'multer';
import { parseReceiptWithAI } from '../services/openaiService';
import { ReceiptSchema } from '../schemas/receiptSchema';
import { prisma } from '../lib/prisma';

const router = express.Router();

const upload = multer({
  dest: 'src/uploads/'
});

router.post('/parse-receipt', upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const parsed = await parseReceiptWithAI(req.file.path);
    console.log('AI parsed receipt:', parsed);

    const validated = ReceiptSchema.safeParse(parsed);

    if (!validated.success) {
      console.error('Receipt validation failed:', validated.error);
      return res.status(400).json({ error: 'Invalid AI response' });
    }

    res.json(validated.data);
  } catch (error: any) {
    console.error('Parse receipt error:', error);
    const message = error?.message || 'Failed to parse receipt';
    res.status(500).json({ error: message });
  }
});

router.post('/save-receipt', async (req, res) => {
  const data = req.body;

  const saved = await prisma.receipt.create({
    data: {
      merchant: data.merchant,
      date: data.date,
      total: data.total,
      rawJson: data,
      corrected: data
    }
  });

  res.json(saved);
});

export default router;


import { z } from 'zod';

export const ReceiptSchema = z.object({
  merchant: z.string(),
  date: z.string(),
  currency: z.string().optional(),
  items: z.array(
    z.object({
      name: z.string(),
      amount: z.number()
    })
  ),
  total: z.number()
});

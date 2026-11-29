import { z } from 'zod';

import { zDateStr } from '@/libs/zodCustomDateSchema';

import { schema, setSchema } from '../products/products.storage.schemas';

const addedLogTable = z.object({
  id: z.coerce.number().int().positive(),
  order_date: zDateStr,
  registered_at: z
    .string()
    .min(22)
    .regex(/[0-9:.+ -]+/),
  delivery_date: zDateStr,
});

export const orderHistorySchema = z.array(
  z.union([
    schema.extend({
      ...addedLogTable.shape,
    }),
    setSchema.extend({
      ...addedLogTable.shape,
    }),
  ]),
);

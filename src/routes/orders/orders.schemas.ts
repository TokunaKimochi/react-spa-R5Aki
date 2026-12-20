import type { CalendarDate } from '@internationalized/date';

import { z } from 'zod';

import { zDateStr } from '@/libs/zodCustomDateSchema';

import { schema, setSchema } from '../products/products.storage.schemas';

const addedLogTable = z.object({
  id: z.string().regex(/^[1-9]\d*$/),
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

export const updateOrderHistorySchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/),
  order_date: zDateStr,
  order_quantity: z.union([z.coerce.number(), z.literal(null)]).refine(val => val !== null && val > 0, { message: '数を入力してください' }),
  delivery_date: z.custom<CalendarDate | null>().refine(
    (val): val is CalendarDate | null => val !== undefined && val !== null,
    { message: '納期を指定してください' },
  ),
  delivery_time_slot: z.string().pipe(z.preprocess(
    (val) => {
      if (typeof val !== 'string')
        return val;

      return val
      // 全角 => 半角
        .normalize('NFKC')
        .replace(/\D/g, '');
    },
    z
      .string({
        required_error: '時間を指定してください',
        invalid_type_error: '時間を指定してください',
      })
      .min(3, '時間を指定してください')
      .max(4, '時間を指定してください'),
  )),
});

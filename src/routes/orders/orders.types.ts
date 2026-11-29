import type { z } from 'zod';

import type { orderHistorySchema } from './orders.schemas';

export type OrderHistory = z.infer<typeof orderHistorySchema>;

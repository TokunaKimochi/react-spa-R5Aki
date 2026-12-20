import type { z } from 'zod';

import type { orderHistorySchema, updateOrderHistorySchema } from './orders.schemas';

export type OrderHistory = z.infer<typeof orderHistorySchema>;
export type UpdateOrderHistory = z.infer<typeof updateOrderHistorySchema>;

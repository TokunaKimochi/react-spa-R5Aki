import type { AxiosResponse } from 'axios';

import { useSuspenseQuery } from '@tanstack/react-query';

import axiosInstance from '@/util/axiosInstance';

import type { OrderHistory } from '../../orders.types';

export default function useFetchAnOrder({
  registeredAt,
  orderDateStr,
}: {
  // FAX 登録トランザクション開始時間
  registeredAt: string | null;
  orderDateStr: string | null;
}) {
  const fetchAnOrderFn = async () => {
    if (!registeredAt || !orderDateStr) {
      return [];
    }
    const result: void | AxiosResponse<OrderHistory> = await axiosInstance.get(`/orders?date=${orderDateStr}&date_type=order_date&registered_at=${encodeURIComponent(registeredAt)}`)
      .catch((err: string) => {
        console.error(`💥💥💥 /orders?date=${orderDateStr}&date_type=order_date&registered_at=${registeredAt} からのエラーをキャッチ❢ ${err} 💀💀💀`);
        return Promise.reject(new Error(err));
      });
    if (!result)
      return [];

    return result.data;
  };

  const { data: anOrder } = useSuspenseQuery({
    queryKey: ['/orders:an-order', registeredAt, orderDateStr],
    queryFn: fetchAnOrderFn,
  });

  return { anOrder };
}

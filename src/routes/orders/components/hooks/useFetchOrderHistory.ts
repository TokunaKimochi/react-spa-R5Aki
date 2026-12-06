import type { CalendarDate } from '@internationalized/date';
import type { AxiosResponse } from 'axios';

import { useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import axiosInstance from '@/util/axiosInstance';

import type { OrderHistory } from '../../orders.types';

export interface useFetchOrderHistoryStates {
  targetDate: CalendarDate | null;
  dateType: 'order_date' | 'delivery_date';
}

export default function useFetchOrderHistory() {
  // FAX 登録トランザクション開始時間
  const [registeredAt, setRegisteredAt] = useState<string | null>(null);
  // UI表示用の即時ステート
  const [date, setDate] = useState<useFetchOrderHistoryStates['targetDate']>(null);
  const [selectDateType, setSelectDateType] = useState<useFetchOrderHistoryStates['dateType']>('delivery_date');

  // キーボード入力を考慮したデータ取得用のデバウンス（遅延）ステート
  const [debouncedDate, setDebouncedDate] = useState<useFetchOrderHistoryStates['targetDate']>(date);

  // マウス操作用、即時更新用関数（カレンダー選択用）
  // UI上の日付(date)と、クエリ用日付(debouncedDate)を同時に更新することで、待機時間をスキップします
  const setDateImmediate = (date: CalendarDate | null) => {
    setDate(date);
    setDebouncedDate(date);
  };

  // date が変更されたら、一定ミリ秒待ってから debounced 側を更新する
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDate(date);
    }, 2500); // 遅延時間（ミリ秒）

    return () => {
      clearTimeout(timer);
    };
  }, [date]);

  const fetchOrderHistoryFn = async () => {
    const dateStr = debouncedDate?.toString();
    // React Aria の CalendarDate 型は
    // （特にパースで文字列から作られた場合）リロードで壊れることがある
    if (!dateStr || dateStr === '[object Object]') {
      return [];
    }
    const result: void | AxiosResponse<OrderHistory> = await axiosInstance.get(`/orders?date=${dateStr}&date_type=${selectDateType}${
      registeredAt ? `&registered_at=${registeredAt}` : ''
    }`)
      .catch((err: string) => {
        console.error(`💥💥💥 /orders?date=${dateStr}&date_type=${selectDateType}${
          registeredAt ? `&registered_at=${registeredAt}` : ''
        } からのエラーをキャッチ❢ ${err} 💀💀💀`);
        return Promise.reject(new Error(err));
      });
    if (!result)
      return [];

    return result.data;
  };
  const { data: ordersHistory } = useSuspenseQuery({
    queryKey: ['/orders', debouncedDate, selectDateType],
    queryFn: fetchOrderHistoryFn,
  });

  return { setRegisteredAt, date, setDate, setDateImmediate, selectDateType, setSelectDateType, ordersHistory };
}

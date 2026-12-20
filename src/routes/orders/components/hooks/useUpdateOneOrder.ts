import type { AxiosResponse } from 'axios';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import axiosInstance from '@/util/axiosInstance';

import type { UpdateOrderHistory } from '../../orders.types';

export function useUpdateOneOrder() {
  const queryClient = useQueryClient();
  const { mutateAsync: updateOneOrderHistory } = useMutation({
    mutationFn: async (updateOrder: UpdateOrderHistory) => {
      const response: AxiosResponse<{
        isSuccess: boolean;
        message: string;
      }> = await axiosInstance.put('/orders', updateOrder)
        .catch((err: string) => {
          console.error(`💥💥💥 /orders からのエラーをキャッチ❢ ${err} 💀💀💀`);
          return Promise.reject(new Error(err));
        });
      return response.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/orders:history'] }),
  });

  return { updateOneOrderHistory };
}

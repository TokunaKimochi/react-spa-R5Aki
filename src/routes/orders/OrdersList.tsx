import type { CalendarDate } from '@internationalized/date';

import { today } from '@internationalized/date';
import { Suspense, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

import DatePickerInput from '@/components/ui/DatePickerInput';
import Select from '@/components/ui/elements/Select';
import SvgSpinnersLoader5 from '@/components/ui/elements/SvgSpinnersLoader5';
import PopoverCalendar from '@/components/ui/PopoverCalendar';
import { css } from 'styled-system/css';

import type { useFetchOrderHistoryStates } from './components/hooks/useFetchOrderHistory';

import useFetchOrderHistory from './components/hooks/useFetchOrderHistory';
import PdfPreviewModal from './components/PdfPreviewModal';
import { orderHistorySchema } from './orders.schemas';

export default function OrdersList() {
  const navigate = useNavigate();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // FAX 登録トランザクション開始時間
  const [registeredAt, setRegisteredAt] = useState<string | null>(null);
  const [orderDateStr, setOrderDateStr] = useState<string | null>(null);

  const todayDate = today('Asia/Tokyo');
  const fetchParams = useLocation().state as useFetchOrderHistoryStates | null;
  const { date, setDate, setDateImmediate, selectDateType, setSelectDateType, ordersHistory } = useFetchOrderHistory();
  const orders = orderHistorySchema.parse(ordersHistory);
  // Map は挿入順を保持
  const ordersDateMap = Map.groupBy(orders, ({ registered_at }) => registered_at);

  const dateTypeArr = [
    'delivery_date',
    'order_date',
  ] as const satisfies readonly useFetchOrderHistoryStates['dateType'][];

  const dateTypes: { label: string; dateType: useFetchOrderHistoryStates['dateType'] }[] =
  [
    { label: '入荷予定日', dateType: 'delivery_date' },
    { label: '発注日', dateType: 'order_date' },
  ];

  const isDateType = (value: string): value is useFetchOrderHistoryStates['dateType'] => {
    return dateTypeArr.includes(value as useFetchOrderHistoryStates['dateType']);
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;

    if (isDateType(value)) {
      setSelectDateType(value);
      return;
    }

    Promise.resolve(navigate(value)).catch((err: string) => {
      throw new Error(err);
    });
  };

  const formattedDateSchema = z.coerce.date();
  const formattedDate = (dateString: unknown) => {
    if (!dateString)
      return '';
    const parsed = formattedDateSchema.safeParse(dateString);
    if (!parsed.success)
      return '';

    const todayStr = new Date().toLocaleDateString('ja-JP', {
      timeZone: 'Asia/Tokyo',
      dateStyle: 'short',
    });

    const weekdayStr = new Intl.DateTimeFormat('ja-JP', {
      weekday: 'short',
      timeZone: 'Asia/Tokyo',
    }).format(parsed.data);
    const dateStr = parsed.data.toLocaleDateString('ja-JP', {
      timeZone: 'Asia/Tokyo',
      dateStyle: 'short',
    });

    return dateStr === todayStr
      ? (
          <mark>
            {dateStr}
            （
            {weekdayStr}
            ）
          </mark>
        )
      : `${dateStr}（${weekdayStr}）`;
  };
  const formattedOrderQuantity = (quantity: number | null, unit: 'case' | 'inner_carton' | 'piece') => {
    if (unit === 'case')
      return `${quantity} ケース`;
    if (unit === 'inner_carton')
      return `${quantity} ボール`;
    return `${quantity} 個`;
  };

  return (
    <div className={css({ fontSize: 'sm' })}>
      <header
        className={css({
          pos: 'sticky',
          top: 0,
          zIndex: '1',
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: '1fr 1fr',
          backdropFilter: 'blur(6px)',
          px: 2,
          py: 2.5,
          boxShadow: 'sticky',
        })}
      >
        <nav
          className={css({
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            gap: '0.5rem',
          })}
        >
          <Select
            onChange={handleChange}
            value={selectDateType}
            className={css({ maxH: '2.175rem', w: 'fit-content' })}
          >
            {dateTypes.map(({ label, dateType }) => (
              <option key={dateType} value={dateType}>
                {label}
              </option>
            ))}
            <hr />
            <option value="/products">🔗 商品一覧ページへ</option>
          </Select>
          <DatePickerInput
            value={date && date.toString() !== '[object Object]' ? date : null}
            setValue={setDate}
            setValueImmediate={setDateImmediate}
            todayDate={todayDate}
            isSuppressAutoToday={!!fetchParams?.targetDate}
          >
            <PopoverCalendar onChange={e => setDateImmediate(e as CalendarDate)} todayDate={todayDate} />
          </DatePickerInput>
        </nav>
      </header>
      <main className={css({
        pos: 'fixed',
        top: '5rem',
        left: 0,
        right: 0,
        h: 'fit-content',
        maxH: 'calc(100dvh - 4.5rem)',
        w: 'fit-content',
        maxW: '99vw',
        mx: 'auto',
        p: 0,
        overflowX: 'scroll',
        scrollbar: 'hidden',
        shadow: 'xl',
        border: '1px solid',
        borderRadius: 'lg',
        borderColor: 'stone.300',
        '& tr': {
          h: '2.75rem',
        },
        '& th, & td': {
          p: '0.75rem',
        },
      })}
      >
        <table className={css({
          w: '100%',
          textAlign: 'left',
          color: 'stone.950',
          bgColor: 'stone.100',
          borderRadius: 'lg',
          borderCollapse: 'collapse',
          whiteSpace: 'nowrap',
          overflowX: 'hidden',
          '& tr': {
            textAlign: 'center',
            boxShadow: 'inset 0 -1px #d6d3d1',
          },
          '& tbody tr td mark': { color: 'teal.500', bgColor: 'transparent', fontStyle: 'normal' },
          '& tbody tr:last-child': { boxShadow: 'none' },
        })}
        >
          <thead className={css({
            pos: 'sticky',
            top: 0,
            bgColor: 'stone.200',
            borderRadius: 'lg',
          })}
          >
            {
              selectDateType === 'delivery_date'
                ? (
                    <tr>
                      <th>入荷予定日</th>
                      <th>商品名</th>
                      <th>発注数</th>
                      <th>納入期限時間</th>
                      <th>発注日</th>
                    </tr>
                  )
                : (
                    <tr>
                      <th>発注日</th>
                      <th>発注概要</th>
                      <th>発注時間</th>
                    </tr>
                  )
            }
          </thead>
          <tbody className={css({
            '& >tr': { _hover: { color: 'teal.950', bgColor: 'teal.50/75', boxShadow: 'inset 0 -1px #d6d3d1', cursor: 'pointer' } },
          })}
          >
            {
              selectDateType === 'delivery_date'
                ? (
                    orders.map(o => (
                      <tr
                        key={o.id}
                        onClick={() => {
                          setOrderDateStr(o.order_date);
                          setRegisteredAt(o.registered_at);
                          setIsPreviewOpen(true);
                        }}
                      >
                        <td>{formattedDate(o.delivery_date)}</td>
                        <td>{o.sku_name}</td>
                        <td>{formattedOrderQuantity(o.order_quantity, o.order_unit)}</td>
                        <td>{`${o.delivery_time_slot.slice(0, -2)}:${o.delivery_time_slot.slice(-2)}`}</td>
                        <td>{formattedDate(o.order_date)}</td>
                      </tr>
                    ))
                  )
                : (
                    [...ordersDateMap].map(([registeredAt, oo]) => (
                      <tr
                        key={registeredAt}
                        onClick={() => {
                          setOrderDateStr(oo[0].order_date);
                          setRegisteredAt(registeredAt);
                          setIsPreviewOpen(true);
                        }}
                      >
                        <td>{formattedDate(oo[0].order_date)}</td>
                        <td>
                          {
                            oo.length > 1
                              ? `${oo[0].sku_name} 他、計${new Intl.NumberFormat('ja-JP-u-nu-fullwide').format(oo.length)}件`
                              : oo[0].sku_name
                          }
                        </td>
                        <td>{registeredAt.slice(11, 19)}</td>
                      </tr>
                    ))
                  )
            }
          </tbody>
        </table>
      </main>
      {isPreviewOpen
        ? (
            <Suspense fallback={(
              <div className={css({
                pos: 'absolute',
                top: 'calc(50dvh - 4.5rem)',
                left: 'calc(50dvw - 4.5rem)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                color: 'violet.500',
              })}
              >
                <SvgSpinnersLoader5 size="9rem" />
              </div>
            )}
            >
              <PdfPreviewModal
                isOpen={isPreviewOpen}
                setIsOpen={setIsPreviewOpen}
                registeredAt={registeredAt}
                orderDateStr={orderDateStr}
              />
            </Suspense>
          )
        : null}
    </div>
  );
}

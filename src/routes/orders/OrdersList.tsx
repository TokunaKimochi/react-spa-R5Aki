import type { CalendarDate } from '@internationalized/date';
import type { ZodType } from 'zod';

import { zodResolver } from '@hookform/resolvers/zod';
import { parseDate, today } from '@internationalized/date';
import { Suspense, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { HiCursorClick } from 'react-icons/hi';
import { TbTrash } from 'react-icons/tb';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

import ComboField from '@/components/ui/ComboField';
import CommonDatePicker from '@/components/ui/CommonDatePicker';
import DatePickerInput from '@/components/ui/DatePickerInput';
import Input from '@/components/ui/elements/Input';
import Select from '@/components/ui/elements/Select';
import SvgSpinnersLoader5 from '@/components/ui/elements/SvgSpinnersLoader5';
import PopoverCalendar from '@/components/ui/PopoverCalendar';
import TooltipWrapper from '@/components/ui/TooltipWrapper';
import { css } from 'styled-system/css';

import type { useFetchOrderHistoryStates } from './components/hooks/useFetchOrderHistory';
import type { UpdateOrderHistory } from './orders.types';

import FloatingSubmitButton from './components/FloatingSubmitButton';
import useFetchOrderHistory from './components/hooks/useFetchOrderHistory';
import { useUpdateOneOrder } from './components/hooks/useUpdateOneOrder';
import PdfPreviewModal from './components/PdfPreviewModal';
import { orderHistorySchema, updateOrderHistorySchema } from './orders.schemas';

export default function OrdersList() {
  const navigate = useNavigate();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingId, setEditingId] = useState('-1');

  // FAX 登録トランザクション開始時間
  const [registeredAt, setRegisteredAt] = useState<string | null>(null);
  const [orderDateStr, setOrderDateStr] = useState<string | null>(null);

  const methods = useForm<UpdateOrderHistory>({
    mode: 'all',
    resolver: zodResolver(updateOrderHistorySchema as ZodType<UpdateOrderHistory>),
  });
  const isValid = methods.formState.isValid;

  const { updateOneOrderHistory } = useUpdateOneOrder();

  const handleFix = async () => {
    await methods.handleSubmit(async (values: UpdateOrderHistory) => {
      const response = await updateOneOrderHistory(values);
      console.log(response);
    })();
    setEditingId('-1');
  };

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

  // 納品指定時間
  const specifiedTimes = [{
    id: 0,
    itemStr: '14:00 まで',
  }, {
    id: 1,
    itemStr: '14:30 まで',
  }, {
    id: 2,
    itemStr: '16:00 まで',
  }];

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
            h: '4rem',
            textAlign: 'center',
            boxShadow: 'inset 0 -1px #d6d3d1',
          },
          '& th, & td': {
            p: '1.125rem',
          },
          '& td [aria-label="date input"] span': { fontSize: 'inherit' },
          '& th:has(svg), td span:has(svg)': { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' },
          '& td:has(> label > input)': { p: 0 },
          '& label': { display: 'flex', alignItems: 'center', justifyContent: 'center', p: '1.125rem', h: '4rem' },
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
                      <th>
                        <TooltipWrapper
                          text="リセット"
                          fillColor="orange.400"
                          className={css({ color: 'orange.950', bgColor: 'orange.400', shadow: '2xl' })}
                        >
                          <button type="reset" onClick={() => setEditingId('-1')}>
                            {
                              editingId === '-1' ? '選択' : '解除'
                            }
                          </button>
                        </TooltipWrapper>
                        <HiCursorClick />
                      </th>
                      <th className={css({ w: '11.375rem' })}>入荷予定日</th>
                      <th>商品名</th>
                      <th className={css({ w: '8.375rem' })}>発注数</th>
                      <th className={css({ w: '11.375rem' })}>納入期限時間</th>
                      <th>発注日</th>
                      {editingId === '-1'
                        ? null
                        : <th>削除</th>}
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
                          if (editingId !== '-1')
                            return;
                          setOrderDateStr(o.order_date);
                          setRegisteredAt(o.registered_at);
                          setIsPreviewOpen(true);
                        }}
                      >
                        <td onClick={e => e.stopPropagation()}>
                          <label aria-label={`${o.order_date}: ${o.sku_name} の注文内容を修正する`}>
                            <input
                              {...methods.register('id')}
                              name="fix_id"
                              checked={editingId === o.id}
                              onClick={() => {
                                setEditingId(o.id);
                                methods.setValue('id', o.id);
                                methods.setValue('delivery_date', parseDate(o.delivery_date!));
                                methods.setValue('order_quantity', o.order_quantity);
                                methods.setValue('delivery_time_slot', o.delivery_time_slot);
                              }}
                              type="radio"
                              value={o.id}
                            />
                          </label>
                        </td>
                        <td>
                          {editingId === o.id
                            ? <CommonDatePicker width="9rem" name="delivery_date" todayDate={todayDate} control={methods.control} />
                            : formattedDate(o.delivery_date)}
                        </td>
                        <td>{o.sku_name}</td>
                        <td>
                          {editingId === o.id
                            ? <Input {...methods.register('order_quantity')} id="order_quantity" type="number" placeholder="発注数" className={css({ w: '6rem' })} />
                            : formattedOrderQuantity(o.order_quantity, o.order_unit)}
                        </td>
                        <td>
                          {editingId === o.id
                            ? (
                                <Controller
                                  control={methods.control}
                                  name="delivery_time_slot"
                                  render={({ field }) => (
                                    <ComboField
                                      {...field}
                                      placeholder="納品指定時間"
                                      allowsCustomValue={true}
                                      inputIdStr="delivery_time_slot"
                                      ariaLabel="delivery time slot"
                                      nextFocusIdStr="order_quantity"
                                      itemsList={specifiedTimes}
                                      width="9rem"
                                      color="#49274a"
                                    />
                                  )}
                                />
                              )
                            : `${o.delivery_time_slot.slice(0, -2)}:${o.delivery_time_slot.slice(-2)}`}
                        </td>
                        <td>
                          <input type="hidden" {...methods.register('order_date')} value={o.order_date!} />
                          {formattedDate(o.order_date)}
                        </td>
                        {editingId === o.id
                          ? (
                              <td>
                                <span className={css({
                                  display: 'inline-block',
                                  p: '0.375rem',
                                  borderRadius: 'full',
                                  _hover: { bgColor: 'rose.300/90' },
                                })}
                                >
                                  <TooltipWrapper
                                    text="削除"
                                    placement="top"
                                    fillColor="rose.500"
                                    className={css({ color: 'rose.50', bgColor: 'rose.500', shadow: '2xl' })}
                                  >
                                    <TbTrash
                                      size="1.3rem"
                                      onClick={() => {
                                        console.log('del');
                                      }}
                                      className={css({ _hover: { cursor: 'pointer' } })}
                                    />
                                  </TooltipWrapper>
                                </span>
                              </td>
                            )
                          : null}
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
      <FloatingSubmitButton
        text={(
          <>
            修正を発注履歴に
            <br />
            反映させる
          </>
        )}
        isDisabled={editingId === '-1' || !isValid}
        clickHandler={() => void handleFix()}
      />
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

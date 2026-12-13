import { Dialog, Modal, ModalOverlay } from 'react-aria-components';
import { RxCross1 } from 'react-icons/rx';

import { css } from 'styled-system/css';

import PurchaseOrderPdfDocument from '../PurchaseOrderPdfDocument';
import useFetchAnOrder from './hooks/useFetchAnOrder';

interface PdfPreviewModalProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  registeredAt: string | null;
  orderDateStr: string | null;
}

export default function PdfPreviewModal({
  isOpen,
  setIsOpen,
  registeredAt,
  orderDateStr,
}: PdfPreviewModalProps) {
  const { anOrder } = useFetchAnOrder({ registeredAt, orderDateStr });

  return (
    <ModalOverlay
      isOpen={isOpen}
      className={css({
        pos: 'fixed',
        inset: 0,
        zIndex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: '1rem',
        bg: 'rgba(0, 0, 0, 0.45)',
      })}
    >
      <Modal>
        <div className={css({ pos: 'relative' })}>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className={css({
              position: 'absolute',
              top: '0.275rem',
              right: '-2.75rem',
              color: 'slate.200',
              bg: 'slate.700',
              fontWeight: 'bold',
              w: '2.5rem',
              h: '2.5rem',
              borderRadius: 'full',
              shadow: 'lg',
              display: 'grid',
              placeItems: 'center',
              transition: 'transform 0.1s',

              _hover: {
                bg: 'slate.600',
                cursor: 'pointer',
              },
            })}
          >
            <RxCross1 strokeWidth=".0625rem" />
          </button>
          <Dialog
            aria-label="an order"
            className={css({
              w: 'clamp(32.5rem, 125svh, 92svw)',
              h: 'clamp(25rem, 96svh, 71svw)',
              boxShadow: 'xl',

              '& iframe': { w: '100%', h: '100%' },
            })}
          >
            <PurchaseOrderPdfDocument ordersProps={anOrder} />
          </Dialog>
        </div>
      </Modal>
    </ModalOverlay>
  );
}

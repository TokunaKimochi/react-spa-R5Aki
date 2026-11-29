import { css } from 'styled-system/css';

export default function OrdersList() {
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
        <main className={css({
          pos: 'fixed',
          top: '4rem',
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
              <tr><th>雛形</th></tr>
            </thead>
            <tbody className={css({
              '& >tr': { _hover: { color: 'teal.950', bgColor: 'teal.50/75', boxShadow: 'inset 0 -1px #d6d3d1' } },
            })}
            >
              <tr><td>雛形</td></tr>
            </tbody>
          </table>
        </main>
      </header>
    </div>
  );
}

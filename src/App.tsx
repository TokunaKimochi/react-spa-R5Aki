import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { css } from 'styled-system/css';

import AxiosErrorHandleProvider from './components/providers/AxiosErrorHandleProvider';
import ErrorBoundaryProvider from './components/providers/ErrorBoundaryProvider';
import SvgSpinnersLoader5 from './components/ui/elements/SvgSpinnersLoader5';
import Home from './Home';
import OrdersRoutes from './routes/orders/OrdersRoutes';

const CustomerRoutes = lazy(() => import('./routes/customers/CustomerRoutes'));
const ShippingInstructionPrintoutsRoutes = lazy(
  () => import('./routes/shipping-instruction-printouts/ShippingInstructionPrintoutsRoutes'),
);
const ProductsRoutes = lazy(() => import('./routes/products/ProductsRoutes'));

const router = createBrowserRouter(
  [
    { path: '/', element: <Home /> },
    { path: 'products/*', element: <ProductsRoutes /> },
    { path: 'customers/*', element: <CustomerRoutes /> },
    { path: 'shipping-instruction-printouts/*', element: <ShippingInstructionPrintoutsRoutes /> },
    { path: 'orders/*', element: <OrdersRoutes /> },
  ],
  {
    basename: '/spa',
  },
);

export default function App() {
  return (
    <ErrorBoundaryProvider>
      <AxiosErrorHandleProvider>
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
          <RouterProvider router={router} />
        </Suspense>
      </AxiosErrorHandleProvider>
    </ErrorBoundaryProvider>
  );
}

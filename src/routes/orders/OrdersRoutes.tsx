import { Route, Routes } from 'react-router';

import OrdersList from './OrdersList';
import PurchaseOrderPdfDocument from './PurchaseOrderPdfDocument';

export default function OrdersRoutes() {
  return (
    <Routes>
      <Route path="/" element={<OrdersList />} />
      <Route path="/fax" element={<PurchaseOrderPdfDocument />} />
    </Routes>
  );
}

'use client';

import React from 'react';
import { useOrders } from '@/hooks/useOrders';
import { useToast } from '@/components/common/ToastContainer';

export default function OrdersPage() {
  const { orders, loading, error } = useOrders();
  const { showError } = useToast();

  // Show error toast if there's an error
  React.useEffect(() => {
    if (error) {
      showError(error);
    }
  }, [error, showError]);

  // Format date function
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    });
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PAID':
      case 'COMPLETED':
        return 'text-green-600';
      case 'PENDING':
        return 'text-yellow-600';
      case 'FAILED':
      case 'CANCELLED':
        return 'text-red-600';
      default:
        return 'text-[#6FA8C4]';
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto max-w-7xl">
        {/* Page Title */}
        <h1 className="text-3xl font-bold text-[#315591] mb-8">Orders</h1>
        
        {/* Glassmorphism Table Container */}
        <div className="bg-white/30 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl overflow-hidden">
          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Table Header */}
              <thead>
                <tr className="bg-white/10 backdrop-blur-md border-b border-white/20">
                  <th className="px-6 py-4 text-left text-[#315591] font-semibold text-sm">
                    Date Created
                  </th>
                  <th className="px-6 py-4 text-left text-[#315591] font-semibold text-sm">
                    Date Paid
                  </th>
                  <th className="px-6 py-4 text-left text-[#315591] font-semibold text-sm">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-[#315591] font-semibold text-sm">
                    Order ID
                  </th>
                  <th className="px-6 py-4 text-left text-[#315591] font-semibold text-sm">
                    Value
                  </th>
                  <th className="px-6 py-4 text-left text-[#315591] font-semibold text-sm">
                    Status
                  </th>
                </tr>
              </thead>
              
              {/* Table Body */}
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center">
                      <div className="flex items-center justify-center">
                        <div className="w-8 h-8 border-4 border-[#315591] border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-3 text-[#6FA8C4]">Loading orders...</span>
                      </div>
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-[#6FA8C4]">
                      No orders found
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    // Use composite key to ensure uniqueness even if _id duplicates or is missing
                    <tr key={`${order._id || order.orderId}-${order.updatedAt || order.createdAt || ''}`} className="border-b border-blue-100/30 hover:bg-blue-50/20 transition-colors">
                      <td className="px-6 py-4 text-[#6FA8C4] text-sm">
                        {formatDate(order.orderDate)}
                      </td>
                      <td className="px-6 py-4 text-[#6FA8C4] text-sm">
                        {formatDate(order.orderDate)}
                      </td>
                      <td className="px-6 py-4 text-[#6FA8C4] text-sm">
                        {order.packageName}
                      </td>
                      <td className="px-6 py-4 text-[#6FA8C4] text-sm">
                        {order.orderId}
                      </td>
                      <td className="px-6 py-4 text-[#6FA8C4] text-sm">
                        {order.amount} {order.currency}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={getStatusColor(order.status)}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

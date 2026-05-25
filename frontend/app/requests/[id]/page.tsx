'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import type { TourRequestDetail } from '@/types';

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [request, setRequest] = useState<TourRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getRequest(id)
      .then(setRequest)
      .catch(err => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3" />
        Đang tải...
      </div>
    );

  if (error)
    return (
      <div className="max-w-xl mx-auto mt-10 bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center">
        <p className="font-semibold mb-2">Không tìm thấy phiếu</p>
        <p className="text-sm mb-4">{error}</p>
        <Link href="/" className="text-blue-600 hover:underline text-sm">← Quay về danh sách</Link>
      </div>
    );

  if (!request) return null;

  const isHighValue = request.totalCost > 100_000_000;
  const statusCls = isHighValue
    ? 'bg-amber-100 text-amber-800 border-amber-300'
    : 'bg-green-100 text-green-800 border-green-300';

  const tourTypeColor = (type: string) => {
    if (type === 'MICE') return 'bg-purple-100 text-purple-700';
    if (type === 'FIT')  return 'bg-blue-100 text-blue-700';
    return 'bg-teal-100 text-teal-700';
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back + Header */}
      <div className="mb-6">
        <Link href="/" className="text-sm text-slate-500 hover:text-slate-700 hover:underline mb-3 inline-block">
          ← Danh sách phiếu
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{request.tourName}</h1>
            <p className="text-slate-400 text-xs mt-1">ID: {request.id} · Tạo lúc {formatDateTime(request.createdAt)}</p>
          </div>
          <span className={`px-3 py-1.5 rounded-lg text-sm font-semibold border whitespace-nowrap ${statusCls}`}>
            {isHighValue ? '⏳' : '✅'} {request.status}
          </span>
        </div>
      </div>

      {/* MICE Warning */}
      {request.miceWarning && (
        <div className="bg-amber-50 border border-amber-300 text-amber-800 rounded-lg p-3 mb-4 text-sm">
          ⚠️ <strong>Cảnh báo MICE:</strong> Tour MICE thường yêu cầu tối thiểu 10 khách. Phiếu này chỉ có {request.guestCount} khách.
        </div>
      )}

      {/* Info Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-4">
        <h2 className="font-semibold text-slate-700 mb-4 text-sm uppercase tracking-wide text-slate-400">
          Thông tin chung
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-slate-400 mb-1">Ngày khởi hành</p>
            <p className="font-semibold text-slate-800">{formatDate(request.departureDate)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Loại tour</p>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${tourTypeColor(request.tourType)}`}>
              {request.tourType}
            </span>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Người phụ trách</p>
            <p className="font-semibold text-slate-800">{request.personInCharge || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Số lượng khách</p>
            <p className="font-semibold text-slate-800">{request.guestCount} khách</p>
          </div>
        </div>
      </div>

      {/* Services Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-4">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700">Danh sách Dịch vụ</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500">#</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500">Loại DV</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500">Tên dịch vụ</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500">Nhà cung cấp</th>
                <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500">SL</th>
                <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500">Đơn giá</th>
                <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500">Thành tiền</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500">Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {request.services.map((s, i) => (
                <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                  <td className="px-4 py-3">
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs">{s.serviceType}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{s.serviceName}</td>
                  <td className="px-4 py-3 text-slate-600">{s.provider}</td>
                  <td className="px-4 py-3 text-right text-slate-700">{s.quantity}</td>
                  <td className="px-4 py-3 text-right text-slate-700">{formatCurrency(s.unitPrice)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800">{formatCurrency(s.lineTotal)}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{s.note || '—'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-blue-50 border-t-2 border-blue-200">
                <td colSpan={6} className="px-4 py-3 text-right font-semibold text-slate-700">Tổng chi phí phiếu:</td>
                <td className="px-4 py-3 text-right font-bold text-xl text-blue-700">{formatCurrency(request.totalCost)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={() => router.push('/')}
          className="text-sm text-slate-500 hover:text-slate-700 border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors"
        >
          ← Quay về danh sách
        </button>
        <Link
          href="/create"
          className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Tạo phiếu mới
        </Link>
      </div>
    </div>
  );
}

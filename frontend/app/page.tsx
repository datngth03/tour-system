'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import type { TourRequestListItem } from '@/types';

export default function ListPage() {
  const [requests, setRequests] = useState<TourRequestListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await api.listRequests();
      setRequests(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const statusColor = (status: string) =>
    status === 'Chờ duyệt quản lý'
      ? 'bg-amber-100 text-amber-800 border-amber-300'
      : 'bg-green-100 text-green-800 border-green-300';

  const tourTypeColor = (type: string) => {
    if (type === 'MICE') return 'bg-purple-100 text-purple-700';
    if (type === 'FIT')  return 'bg-blue-100 text-blue-700';
    return 'bg-teal-100 text-teal-700';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Danh sách Phiếu Đề Nghị</h1>
          <p className="text-slate-500 text-sm mt-1">{loading ? '...' : `${requests.length} phiếu`}</p>
        </div>
        <Link href="/create" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
          + Tạo phiếu mới
        </Link>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3" />
          Đang tải...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-4">
          <strong>Lỗi kết nối API:</strong> {error}
          <p className="text-xs mt-1 text-red-500">Đảm bảo backend đang chạy tại http://localhost:5000</p>
        </div>
      )}

      {!loading && !error && requests.length === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-slate-500">Chưa có phiếu nào. Hãy tạo phiếu đầu tiên!</p>
          <Link href="/create" className="mt-4 inline-block text-blue-600 hover:underline font-medium">
            → Tạo phiếu mới
          </Link>
        </div>
      )}

      {!loading && requests.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Tên Tour</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Ngày KH</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Loại</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Người phụ trách</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600">Khách</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600">DV</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600">Tổng tiền</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Trạng thái</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Tạo lúc</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-600">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r, i) => (
                  <tr key={r.id} className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-50/50'}`}>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {r.tourName}
                      {r.miceWarning && <span className="ml-2 text-xs text-amber-600" title="MICE với ít hơn 10 khách">⚠️</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(r.departureDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${tourTypeColor(r.tourType)}`}>{r.tourType}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{r.personInCharge || '—'}</td>
                    <td className="px-4 py-3 text-right text-slate-700">{r.guestCount}</td>
                    <td className="px-4 py-3 text-right text-slate-700">{r.serviceCount}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-800">{formatCurrency(r.totalCost)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs font-medium border ${statusColor(r.status)}`}>{r.status}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{formatDateTime(r.createdAt)}</td>
                    <td className="px-4 py-3 text-center">
                      <Link href={`/requests/${r.id}`} className="text-blue-600 hover:text-blue-800 hover:underline text-xs font-medium">
                        Xem →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

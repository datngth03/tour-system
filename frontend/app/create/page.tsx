'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { formatCurrency, TOUR_TYPES, SERVICE_TYPES } from '@/lib/utils';
import type { ServiceItemForm, TourType } from '@/types';

const emptyService = (): ServiceItemForm => ({
  serviceType: '',
  serviceName: '',
  provider: '',
  quantity: 1,
  unitPrice: 0,
  note: '',
});

interface FormErrors {
  tourName?: string;
  departureDate?: string;
  tourType?: string;
  guestCount?: string;
  services?: string;
  [key: string]: string | undefined;
}

export default function CreatePage() {
  const router = useRouter();

  // Form state
  const [tourName, setTourName] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [personInCharge, setPersonInCharge] = useState('');
  const [tourType, setTourType] = useState<TourType | ''>('');
  const [guestCount, setGuestCount] = useState<number | ''>('');
  const [services, setServices] = useState<ServiceItemForm[]>([emptyService()]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Computed
  const lineTotal = (s: ServiceItemForm) =>
    (Number(s.quantity) || 0) * (Number(s.unitPrice) || 0);

  const totalCost = services.reduce((sum, s) => sum + lineTotal(s), 0);

  const miceWarning =
    tourType === 'MICE' && Number(guestCount) > 0 && Number(guestCount) < 10;

  const statusLabel =
    totalCost > 100_000_000 ? 'Chờ duyệt quản lý' : 'Đã tiếp nhận';

  // Service CRUD
  const addService = () => setServices(prev => [...prev, emptyService()]);

  const removeService = (idx: number) =>
    setServices(prev => prev.filter((_, i) => i !== idx));

  const updateService = (idx: number, field: keyof ServiceItemForm, value: string | number) =>
    setServices(prev =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );

  // Validation
  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!tourName.trim()) errs.tourName = 'Tên tour là bắt buộc';
    if (!departureDate) errs.departureDate = 'Ngày khởi hành là bắt buộc';
    if (!tourType) errs.tourType = 'Loại tour là bắt buộc';
    if (!guestCount || Number(guestCount) <= 0)
      errs.guestCount = 'Số lượng khách phải > 0';

    if (services.length === 0) {
      errs.services = 'Phải có ít nhất 1 dịch vụ';
    }

    services.forEach((s, i) => {
      if (!s.serviceType) errs[`svc_${i}_type`] = 'Bắt buộc';
      if (!s.serviceName.trim()) errs[`svc_${i}_name`] = 'Bắt buộc';
      if (!s.provider.trim()) errs[`svc_${i}_provider`] = 'Bắt buộc';
      if (!s.quantity || Number(s.quantity) <= 0) errs[`svc_${i}_qty`] = 'Phải > 0';
      if (!s.unitPrice || Number(s.unitPrice) <= 0) errs[`svc_${i}_price`] = 'Phải > 0';
    });

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setApiError(null);
    try {
      const created = await api.createRequest({
        tourName: tourName.trim(),
        departureDate,
        personInCharge: personInCharge.trim(),
        tourType: tourType as TourType,
        guestCount: Number(guestCount),
        services: services.map(s => ({
          ...s,
          quantity: Number(s.quantity),
          unitPrice: Number(s.unitPrice),
        })),
      });
      router.push(`/requests/${created.id}`);
    } catch (err) {
      setApiError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = (err?: string) =>
    `w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-colors ${
      err
        ? 'border-red-400 focus:ring-red-300 bg-red-50'
        : 'border-slate-300 focus:ring-blue-300'
    }`;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Tạo Phiếu Đề Nghị Mới</h1>
        <p className="text-slate-500 text-sm mt-1">Điền thông tin bên dưới để tạo phiếu đặt dịch vụ tour</p>
      </div>

      {/* API Error */}
      {apiError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">
          ❌ {apiError}
        </div>
      )}

      {/* MICE Warning */}
      {miceWarning && (
        <div className="bg-amber-50 border border-amber-300 text-amber-800 rounded-lg p-3 mb-4 text-sm flex items-center gap-2">
          ⚠️ <strong>Cảnh báo:</strong> Tour MICE thường yêu cầu tối thiểu 10 khách. Hiện tại chỉ có {guestCount} khách.
        </div>
      )}

      {/* Status Preview */}
      {totalCost > 0 && (
        <div className={`rounded-lg p-3 mb-4 text-sm border ${totalCost > 100_000_000 ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-green-50 border-green-300 text-green-800'}`}>
          💡 Với tổng chi phí <strong>{formatCurrency(totalCost)}</strong>, phiếu sẽ có trạng thái: <strong>{statusLabel}</strong>
        </div>
      )}

      {/* ── Section 1: Thông tin chung ── */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-4">
        <h2 className="font-semibold text-slate-700 mb-4 text-base flex items-center gap-2">
          <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
          Thông tin chung
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Tên Tour <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="VD: Tour Đà Nẵng – Hội An 4N3Đ"
              value={tourName}
              onChange={e => setTourName(e.target.value)}
              className={inputCls(errors.tourName)}
            />
            {errors.tourName && <p className="text-red-500 text-xs mt-1">{errors.tourName}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Ngày khởi hành <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={departureDate}
              onChange={e => setDepartureDate(e.target.value)}
              className={inputCls(errors.departureDate)}
            />
            {errors.departureDate && <p className="text-red-500 text-xs mt-1">{errors.departureDate}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Người phụ trách</label>
            <input
              type="text"
              placeholder="Họ và tên"
              value={personInCharge}
              onChange={e => setPersonInCharge(e.target.value)}
              className={inputCls()}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Loại tour <span className="text-red-500">*</span>
            </label>
            <select
              value={tourType}
              onChange={e => setTourType(e.target.value as TourType)}
              className={inputCls(errors.tourType)}
            >
              <option value="">-- Chọn loại tour --</option>
              {TOUR_TYPES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errors.tourType && <p className="text-red-500 text-xs mt-1">{errors.tourType}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Số lượng khách <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              placeholder="0"
              value={guestCount}
              onChange={e => setGuestCount(e.target.value === '' ? '' : Number(e.target.value))}
              className={inputCls(errors.guestCount)}
            />
            {errors.guestCount && <p className="text-red-500 text-xs mt-1">{errors.guestCount}</p>}
          </div>
        </div>
      </div>

      {/* ── Section 2: Danh sách dịch vụ ── */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-700 text-base flex items-center gap-2">
            <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
            Danh sách Dịch vụ
          </h2>
          <button
            type="button"
            onClick={addService}
            className="text-sm bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            + Thêm dịch vụ
          </button>
        </div>

        {errors.services && (
          <p className="text-red-500 text-xs mb-3">{errors.services}</p>
        )}

        <div className="space-y-4">
          {services.map((svc, idx) => (
            <div key={idx} className="border border-slate-200 rounded-lg p-4 bg-slate-50 relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Dịch vụ #{idx + 1}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-blue-700">
                    {formatCurrency(lineTotal(svc))}
                  </span>
                  {services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeService(idx)}
                      className="text-red-500 hover:text-red-700 text-xs hover:underline"
                    >
                      ✕ Xóa
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Loại dịch vụ <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={svc.serviceType}
                    onChange={e => updateService(idx, 'serviceType', e.target.value)}
                    className={inputCls(errors[`svc_${idx}_type`])}
                  >
                    <option value="">-- Chọn --</option>
                    {SERVICE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errors[`svc_${idx}_type`] && <p className="text-red-500 text-xs mt-1">{errors[`svc_${idx}_type`]}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tên dịch vụ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="VD: Khách sạn Mường Thanh"
                    value={svc.serviceName}
                    onChange={e => updateService(idx, 'serviceName', e.target.value)}
                    className={inputCls(errors[`svc_${idx}_name`])}
                  />
                  {errors[`svc_${idx}_name`] && <p className="text-red-500 text-xs mt-1">{errors[`svc_${idx}_name`]}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nhà cung cấp <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Tên công ty / cá nhân"
                    value={svc.provider}
                    onChange={e => updateService(idx, 'provider', e.target.value)}
                    className={inputCls(errors[`svc_${idx}_provider`])}
                  />
                  {errors[`svc_${idx}_provider`] && <p className="text-red-500 text-xs mt-1">{errors[`svc_${idx}_provider`]}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Số lượng <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={svc.quantity}
                    onChange={e => updateService(idx, 'quantity', Number(e.target.value))}
                    className={inputCls(errors[`svc_${idx}_qty`])}
                  />
                  {errors[`svc_${idx}_qty`] && <p className="text-red-500 text-xs mt-1">{errors[`svc_${idx}_qty`]}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Đơn giá (VNĐ) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    placeholder="0"
                    value={svc.unitPrice || ''}
                    onChange={e => updateService(idx, 'unitPrice', Number(e.target.value))}
                    className={inputCls(errors[`svc_${idx}_price`])}
                  />
                  {errors[`svc_${idx}_price`] && <p className="text-red-500 text-xs mt-1">{errors[`svc_${idx}_price`]}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Ghi chú</label>
                  <input
                    type="text"
                    placeholder="Tùy chọn"
                    value={svc.note}
                    onChange={e => updateService(idx, 'note', e.target.value)}
                    className={inputCls()}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="mt-4 pt-4 border-t border-slate-200 flex justify-end">
          <div className="text-right">
            <p className="text-sm text-slate-500">Tổng chi phí phiếu</p>
            <p className="text-2xl font-bold text-blue-700">{formatCurrency(totalCost)}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="px-5 py-2.5 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium"
        >
          Hủy
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors text-sm flex items-center gap-2"
        >
          {submitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              Đang lưu...
            </>
          ) : (
            '✓ Tạo phiếu'
          )}
        </button>
      </div>
    </div>
  );
}

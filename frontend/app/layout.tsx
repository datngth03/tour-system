import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Quản lý Phiếu Đề Nghị Tour',
  description: 'Mini system quản lý phiếu đề nghị đặt dịch vụ tour',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-slate-50">
        <nav className="bg-blue-700 text-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">✈️</span>
              <span className="font-bold text-lg tracking-tight">Tour Request Manager</span>
            </div>
            <div className="flex gap-6 text-sm font-medium">
              <a href="/" className="hover:text-blue-200 transition-colors">📋 Danh sách</a>
              <a href="/create" className="bg-white text-blue-700 px-3 py-1 rounded-full hover:bg-blue-50 transition-colors">
                + Tạo phiếu
              </a>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}

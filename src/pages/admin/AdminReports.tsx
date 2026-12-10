import React, { useState } from 'react';
import { DB } from '../../services/db';
import { FileSpreadsheet, Download, Filter } from 'lucide-react';

export const AdminReports: React.FC = () => {
  const [reportType, setReportType] = useState<'sales' | 'orders' | 'inventory' | 'coupons'>('sales');
  const [downloading, setDownloading] = useState(false);

  const handleExportCSV = async () => {
    setDownloading(true);
    try {
      const csvData = await DB.exportReportCSV(reportType);
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `vijayrath_${reportType}_report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert('Failed to generate report export.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Reporting System & Data Exports</h1>
          <p className="text-xs text-slate-500">Generate structured data reports and export authorized records to CSV format</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-6 max-w-2xl">
        <div className="space-y-3">
          <label className="font-extrabold text-slate-900 text-xs uppercase tracking-wider block">Select Report Type</label>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              { type: 'sales', label: 'Sales & Revenue Report' },
              { type: 'orders', label: 'Orders Lifecycle Report' },
              { type: 'inventory', label: 'Inventory & Stock Report' },
              { type: 'coupons', label: 'Coupons & Usage Report' }
            ].map((r) => (
              <button
                key={r.type}
                type="button"
                onClick={() => setReportType(r.type as any)}
                className={`p-4 border rounded-xl font-bold text-left transition ${
                  reportType === r.type
                    ? 'border-slate-900 bg-slate-900 text-white shadow-2xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
          <p className="text-xs text-slate-500 font-medium">CSV files are formatted for Microsoft Excel & Google Sheets.</p>
          <button
            type="button"
            disabled={downloading}
            onClick={handleExportCSV}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-lg text-xs flex items-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Generating CSV...' : 'Download CSV Report'}
          </button>
        </div>
      </div>
    </div>
  );
};

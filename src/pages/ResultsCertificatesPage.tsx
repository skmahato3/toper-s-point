import React, { useState } from 'react';
import { CheckCircle2, Printer, Search } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { CertificateRecord, ResultRecord } from '../types';

export function ResultsPage() {
  const [roll, setRoll] = useState('TP-2026-101');
  const [result, setResult] = useState<ResultRecord | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const search = async (code = roll) => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/results/${encodeURIComponent(code.trim())}`);
      const json = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(json.error || 'Result not found.');
      } else {
        setResult(json.result);
      }
    } catch {
      setError('Network error while checking results.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-8 no-print">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Result System</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2">
          Search Official Exam Results
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Enter your roll number to view, download, or print your verified marksheet.
        </p>

        <form
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            search();
          }}
          className="mt-6 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              placeholder="Enter Roll Number (e.g., TP-2026-101)"
              className="w-full pl-10 pr-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] font-mono uppercase"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-3 rounded-lg text-sm font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Checking...' : 'Check Result'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Try sample roll numbers:</span>
          {['TP-2026-101', 'TP-2026-102', 'TP-2026-104'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setRoll(code);
                search(code);
              }}
              className="font-mono text-[#2563EB] hover:underline cursor-pointer"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50/70 dark:bg-red-950/30 text-sm text-[#EF4444]">
          {error}
        </div>
      )}

      {result && (
        <div className="print-surface rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div>
              <p className="font-display text-2xl font-bold">Topper&apos;s Point</p>
              <p className="text-xs text-slate-500">
                Statement of Marks · {result.examName} ({result.session})
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono text-sm font-semibold">{result.rollNumber}</p>
              <p className="text-xs text-[#10B981] font-semibold mt-0.5">
                {result.status} · Rank #{result.rank}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><span className="text-xs text-slate-500 block">Candidate Name</span><span className="font-semibold">{result.studentName}</span></div>
            <div><span className="text-xs text-slate-500 block">Program</span><span className="font-semibold">{result.courseTitle}</span></div>
            <div><span className="text-xs text-slate-500 block">Published Date</span><span className="tabular-nums">{result.publishedDate}</span></div>
            <div><span className="text-xs text-slate-500 block">Overall Grade</span><span className="font-semibold">{result.grade}</span></div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-t border-slate-200 dark:border-slate-800">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 font-medium">Subject</th>
                  <th className="py-3 text-right font-medium">Max</th>
                  <th className="py-3 text-right font-medium">Obtained</th>
                  <th className="py-3 text-right font-medium">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {result.subjects.map((sub) => (
                  <tr key={sub.name}>
                    <td className="py-3 font-medium">{sub.name}</td>
                    <td className="py-3 text-right tabular-nums text-slate-500">{sub.maxMarks}</td>
                    <td className="py-3 text-right tabular-nums font-semibold">{sub.obtained}</td>
                    <td className="py-3 text-right font-mono text-xs">{sub.grade}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 dark:border-slate-700 font-semibold">
                  <td className="py-3.5">Aggregate Total</td>
                  <td className="py-3.5 text-right tabular-nums">{result.totalMax}</td>
                  <td className="py-3.5 text-right tabular-nums">{result.totalObtained}</td>
                  <td className="py-3.5 text-right tabular-nums text-[#2563EB]">{result.percentage}%</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Download / Print Marksheet
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CertificatesPage() {
  const [certNo, setCertNo] = useState('TP-CERT-2026-8841');
  const [cert, setCert] = useState<CertificateRecord | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const verify = async (code = certNo) => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/certificates/${encodeURIComponent(code.trim())}`);
      const json = await res.json();
      if (!res.ok) {
        setCert(null);
        setError(json.error || 'Certificate not found.');
      } else {
        setCert(json.certificate);
      }
    } catch {
      setError('Unable to verify right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-8 no-print">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Certificate Verification</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2">
          Verify Credential Authenticity
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Validate any Topper&apos;s Point certificate using its unique serial code or scannable QR token.
        </p>

        <form
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            verify();
          }}
          className="mt-6 flex flex-col sm:flex-row gap-3"
        >
          <input
            value={certNo}
            onChange={(e) => setCertNo(e.target.value)}
            placeholder="e.g., TP-CERT-2026-8841"
            className="flex-1 px-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] font-mono uppercase"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-3 rounded-lg text-sm font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Verifying...' : 'Verify Now'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Sample serial codes:</span>
          {['TP-CERT-2026-8841', 'TP-CERT-2026-9012'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setCertNo(code);
                verify(code);
              }}
              className="font-mono text-[#2563EB] hover:underline cursor-pointer"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50/70 dark:bg-red-950/30 text-sm text-[#EF4444]">
          {error}
        </div>
      )}

      {cert && (
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#10B981] no-print">
            <CheckCircle2 className="w-5 h-5" />
            Authentic record verified directly from Topper&apos;s Point Academic Council.
          </div>

          <div className="print-surface rounded-2xl border-2 border-[#0F172A] dark:border-slate-500 bg-white dark:bg-[#0F172A] p-8 sm:p-12 text-center space-y-6">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#F59E0B]">
              Certificate of Completion
            </p>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Topper&apos;s Point
            </p>
            <p className="text-sm text-slate-500">This formally certifies that</p>
            <h2 className="font-display text-3xl font-bold text-[#2563EB] dark:text-blue-400">
              {cert.studentName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
              has successfully completed the program <strong>{cert.courseTitle}</strong> ({cert.duration}) with standing <strong>{cert.grade}</strong>.
            </p>
            <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 text-left">
              <div className="text-xs text-slate-500 space-y-1">
                <p>Certificate ID: <span className="font-mono font-semibold text-[#0F172A] dark:text-white">{cert.certificateNumber}</span></p>
                <p>Issue Date: <span className="tabular-nums">{cert.issueDate}</span></p>
                <p>Issuing Body: {cert.issuer}</p>
              </div>
              <div className="p-2 bg-white rounded-lg border border-slate-200">
                <QRCodeSVG
                  value={`https://topperspoint.edu/certificates?id=${cert.certificateNumber}`}
                  size={78}
                  fgColor="#0F172A"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer no-print"
          >
            <Printer className="w-4 h-4" />
            Download / Print Certificate
          </button>
        </div>
      )}
    </div>
  );
}

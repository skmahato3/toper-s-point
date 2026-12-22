import React, { useMemo, useState } from 'react';
import { Check, Download, Printer, Upload } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';

const STEPS = ['Student', 'Guardian', 'Documents', 'Course & Fee', 'Verify & Pay'];

export function AdmissionPage() {
  const { data, selectedCourseForAdmission, notify } = useApp();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    studentName: '',
    email: '',
    phone: '',
    dob: '2005-04-12',
    gender: 'Female',
    address: '',
    guardianName: '',
    guardianPhone: '',
    courseId: selectedCourseForAdmission || data?.courses[0]?.id || 'c-1',
    couponCode: '',
    paymentMethod: 'UPI / Razorpay',
  });
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [docName, setDocName] = useState<string>('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpPreview, setOtpPreview] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{
    applicationNo: string;
    receiptNo: string;
    studentName: string;
    courseTitle: string;
    amountPaid: number;
    submittedAt: string;
    paymentMethod: string;
  } | null>(null);

  const selectedCourse = useMemo(
    () => (data?.courses ?? []).find((c) => c.id === form.courseId) ?? data?.courses[0],
    [data, form.courseId]
  );

  const finalFee = useMemo(() => {
    const base = selectedCourse?.fees ?? 0;
    return Math.round(base * (1 - discountPercent / 100));
  }, [selectedCourse, discountPercent]);

  const applyCoupon = async () => {
    if (!form.couponCode.trim()) return;
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: form.couponCode }),
    });
    const json = await res.json();
    if (!res.ok) {
      setDiscountPercent(0);
      setCouponMessage(json.error || 'Invalid coupon code.');
      return;
    }
    setDiscountPercent(json.discountPercent);
    setCouponMessage(`${json.label} applied.`);
    notify(json.label, 'success');
  };

  const sendOtp = async () => {
    if (!form.email.includes('@')) {
      notify('Enter a valid email in Step 1 before verifying.', 'error');
      return;
    }
    const res = await fetch('/api/admissions/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact: form.email }),
    });
    const json = await res.json();
    if (res.ok) {
      setOtpSent(true);
      setOtpPreview(json.previewOtp || '');
      notify('Verification OTP sent.', 'success');
    }
  };

  const verifyOtp = async () => {
    const res = await fetch('/api/admissions/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact: form.email, code: otpInput }),
    });
    if (res.ok) {
      setOtpVerified(true);
      notify('Email / OTP verified successfully.', 'success');
    } else {
      notify('Verification code does not match.', 'error');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpVerified) {
      notify('Please verify your OTP before completing payment.', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          amountPaid: finalFee,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Submission failed');
      setReceipt({
        applicationNo: json.admission.applicationNo,
        receiptNo: json.receiptNo,
        studentName: json.admission.studentName,
        courseTitle: json.admission.courseTitle,
        amountPaid: json.admission.amountPaid,
        submittedAt: json.admission.submittedAt,
        paymentMethod: json.admission.paymentMethod,
      });
      notify('Admission confirmed and receipt generated.', 'success');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to submit admission.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const nextStep = () => {
    if (step === 0 && (!form.studentName.trim() || !form.email.includes('@') || !form.phone.trim())) {
      notify('Please enter name, valid email, and phone number.', 'error');
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  if (receipt) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="print-surface rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div>
              <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
                Topper&apos;s Point
              </p>
              <p className="text-xs text-slate-500">Official Admission Confirmation &amp; Fee Receipt</p>
            </div>
            <div className="p-2 bg-white rounded-lg border border-slate-200 w-fit">
              <QRCodeSVG value={`https://topperspoint.edu/admission/${receipt.applicationNo}`} size={72} fgColor="#0F172A" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><span className="text-slate-500 block text-xs">Application No.</span><span className="font-mono font-semibold">{receipt.applicationNo}</span></div>
            <div><span className="text-slate-500 block text-xs">Receipt / Invoice</span><span className="font-mono font-semibold">{receipt.receiptNo}</span></div>
            <div><span className="text-slate-500 block text-xs">Student Name</span><span className="font-semibold">{receipt.studentName}</span></div>
            <div><span className="text-slate-500 block text-xs">Date</span><span className="tabular-nums">{receipt.submittedAt}</span></div>
            <div className="sm:col-span-2"><span className="text-slate-500 block text-xs">Enrolled Program</span><span className="font-semibold">{receipt.courseTitle}</span></div>
            <div><span className="text-slate-500 block text-xs">Payment Method</span><span>{receipt.paymentMethod}</span></div>
            <div><span className="text-slate-500 block text-xs">Amount Paid</span><span className="font-display text-lg font-bold text-[#10B981] tabular-nums">₹{receipt.amountPaid.toLocaleString('en-IN')}</span></div>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Receipt
            </button>
            <button
              type="button"
              onClick={() => {
                const txt = `Topper's Point Fee Receipt\nReceipt: ${receipt.receiptNo}\nApplication: ${receipt.applicationNo}\nStudent: ${receipt.studentName}\nProgram: ${receipt.courseTitle}\nAmount Paid: INR ${receipt.amountPaid}\nDate: ${receipt.submittedAt}`;
                const blob = new Blob([txt], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${receipt.receiptNo}.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Copy
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-10">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">Online Admission</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2">
          Apply for Spring 2027 Cohort
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Complete five quick steps with OTP verification to generate your instant admission receipt.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-2 mb-8">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => idx <= step && setStep(idx)}
            className={`text-left pb-3 border-b-2 transition-colors cursor-pointer ${
              idx === step
                ? 'border-[#2563EB] text-[#0F172A] dark:text-white'
                : idx < step
                ? 'border-[#10B981] text-[#10B981]'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            <span className="font-mono text-[11px] block">
              {idx < step ? <Check className="w-3.5 h-3.5 inline" /> : `0${idx + 1}`}
            </span>
            <span className="text-xs font-medium hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submitAdmission} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 sm:p-8 space-y-6">
        {step === 0 && (
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Full Student Name *</label>
              <input
                required
                value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                placeholder="e.g., Riya Sengupta"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Email Address *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="student@example.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Mobile Number *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98300 00000"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Date of Birth</label>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              >
                <option>Female</option>
                <option>Male</option>
                <option>Non-binary</option>
                <option>Prefer not to say</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Residential Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street, City, PIN"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Parent / Guardian Name</label>
              <input
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                placeholder="Guardian full name"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Guardian Mobile</label>
              <input
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                placeholder="+91 98300 00001"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid sm:grid-cols-2 gap-6">
            <label className="flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:border-[#2563EB]">
              {photoPreview ? (
                <img src={photoPreview} alt="Student portrait preview" className="w-24 h-28 object-cover rounded-lg mb-2" />
              ) : (
                <Upload className="w-6 h-6 text-slate-400 mb-2" />
              )}
              <span className="text-sm font-medium">Upload Passport Photo</span>
              <span className="text-xs text-slate-500 mt-1">JPG or PNG</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>

            <label className="flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:border-[#2563EB]">
              <Upload className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-sm font-medium">{docName || 'Upload ID / Marksheet'}</span>
              <span className="text-xs text-slate-500 mt-1">PDF, JPG, or PNG</span>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setDocName(e.target.files?.[0]?.name || '')}
                className="hidden"
              />
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Select Course</label>
              <select
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900"
              >
                {(data?.courses ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} — ₹{c.fees.toLocaleString('en-IN')} ({c.duration})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <input
                value={form.couponCode}
                onChange={(e) => setForm({ ...form, couponCode: e.target.value })}
                placeholder="Coupon code (try TOPPER15)"
                className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 uppercase"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="px-4 py-2.5 rounded-lg text-sm font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponMessage && (
              <p className={`text-xs font-medium ${discountPercent > 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                {couponMessage}
              </p>
            )}
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm">
              <span>Payable Tuition Fee</span>
              <span className="font-display text-2xl font-bold tabular-nums">
                ₹{finalFee.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="p-5 rounded-xl bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">Email &amp; OTP Verification</p>
                  <p className="text-xs text-slate-500">Verify {form.email || 'your email address'}</p>
                </div>
                {!otpVerified && (
                  <button
                    type="button"
                    onClick={sendOtp}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                )}
              </div>
              {otpPreview && !otpVerified && (
                <p className="text-xs text-slate-500">
                  Preview verification code: <span className="font-mono font-semibold text-[#2563EB]">{otpPreview}</span>
                </p>
              )}
              {otpSent && !otpVerified && (
                <div className="flex gap-2">
                  <input
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                  />
                  <button
                    type="button"
                    onClick={verifyOtp}
                    className="px-4 py-2 rounded-lg text-xs font-medium bg-[#10B981] text-white cursor-pointer"
                  >
                    Verify
                  </button>
                </div>
              )}
              {otpVerified && (
                <p className="text-xs font-semibold text-[#10B981]">Verified ✓ Ready to complete payment.</p>
              )}
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Payment Gateway (Razorpay Checkout)</p>
              <div className="grid grid-cols-3 gap-2">
                {['UPI / Razorpay', 'Card / Razorpay', 'Net Banking'].map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: pm })}
                    className={`px-3 py-2.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      form.paymentMethod === pm
                        ? 'border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/30 text-[#2563EB]'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2 text-sm">
                <span className="text-slate-500">Total Amount</span>
                <span className="font-display text-2xl font-bold tabular-nums">
                  ₹{finalFee.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#0F172A] text-white dark:bg-[#2563EB] cursor-pointer"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-500 cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Processing...' : `Pay ₹${finalFee.toLocaleString('en-IN')} & Submit`}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

import { safeJson } from '../../utils/api';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CreditCard, Calendar, Tag } from 'lucide-react';

const Fees = () => {
  const { token } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/my-profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await safeJson(res);
          setPayments(data.payments || []);
          setUserData(data.user);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
        <CreditCard className="h-6 w-6 text-green-600" /> Fees & Payments
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Monthly Fee</h3>
              <p className="text-slate-500">Your fixed monthly fee</p>
            </div>
            <div className="text-3xl font-bold text-orange-600">৳{userData?.monthly_fee || 0}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Total Paid</h3>
              <p className="text-slate-500">Total amount paid so far</p>
            </div>
            <div className="text-3xl font-bold text-green-600">৳{userData?.paid_amount || 0}</div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-slate-800 text-xl mb-4">Payment History</h3>
        
        <div className="grid grid-cols-1 gap-4">
          {payments.map((payment) => (
            <div key={payment.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(payment.date).toLocaleDateString()}</span>
                </div>
                <h3 className="font-bold text-lg text-slate-800 capitalize">
                  {payment.month || 'N/A'}
                </h3>
                <div className="flex items-center gap-2 text-slate-500 text-sm capitalize">
                  <Tag className="h-4 w-4" />
                  <span>{payment.type}</span>
                </div>
              </div>
              <div className="text-center md:text-right">
                <div className="text-xs text-slate-400 uppercase font-bold">Amount Paid</div>
                <div className="text-2xl font-bold text-green-600">৳{payment.amount}</div>
              </div>
            </div>
          ))}
          {payments.length === 0 && (
            <p className="text-center text-slate-500 font-bold py-8 bg-white rounded-xl border border-slate-200">No payment records found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Fees;

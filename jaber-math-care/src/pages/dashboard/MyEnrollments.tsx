import { safeJson } from '../../utils/api';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FileText, Calendar, CheckCircle, XCircle, Clock, CreditCard, Tag, Info } from 'lucide-react';
import { motion } from 'motion/react';

const MyEnrollments = () => {
  const { token } = useAuth();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const res = await fetch('/api/my-enrollments', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await safeJson(res);
          setEnrollments(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching enrollments:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEnrollments();
  }, [token]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <FileText className="h-6 w-6 text-orange-600" /> My Enrollment Applications
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {enrollments.map((enroll) => (
          <motion.div 
            key={enroll.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
          >
            <div className={`px-6 py-4 border-b flex justify-between items-center ${
              enroll.status === 'approved' ? 'bg-emerald-50 border-emerald-100' : 
              enroll.status === 'rejected' ? 'bg-red-50 border-red-100' : 'bg-orange-50 border-orange-100'
            }`}>
              <div className="flex items-center gap-2">
                {enroll.status === 'approved' ? <CheckCircle className="h-5 w-5 text-emerald-600" /> : 
                 enroll.status === 'rejected' ? <XCircle className="h-5 w-5 text-red-600" /> : 
                 <Clock className="h-5 w-5 text-orange-600" />}
                <span className={`font-bold uppercase tracking-wider text-sm ${
                  enroll.status === 'approved' ? 'text-emerald-700' : 
                  enroll.status === 'rejected' ? 'text-red-700' : 'text-orange-700'
                }`}>
                  {enroll.status}
                </span>
              </div>
              <div className="text-sm text-slate-500 flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {new Date(enroll.created_at).toLocaleDateString()}
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">Program/Course</p>
                <p className="text-lg font-bold text-slate-800">{enroll.program_title || enroll.course_title}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">Fee Paid</p>
                <p className="text-lg font-bold text-orange-600">৳{enroll.fee}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">Payment Method</p>
                <p className="text-lg font-bold text-slate-700">{enroll.payment_method || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">Payment Number</p>
                <p className="text-lg font-medium text-slate-800">{enroll.payment_number || 'N/A'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">Transaction ID / Info</p>
                <p className="text-lg font-mono text-slate-700 break-all bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {enroll.transaction_id || 'N/A'}
                </p>
              </div>
            </div>

            {enroll.status === 'pending' && (
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-600">
                  Your application is currently being reviewed by our team. Once approved, your account will be fully activated and you will receive a confirmation.
                </p>
              </div>
            )}
          </motion.div>
        ))}

        {enrollments.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <FileText className="h-16 w-16 text-slate-200 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-800 mb-2">No Enrollments Found</h3>
            <p className="text-slate-500">You haven't submitted any enrollment applications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEnrollments;

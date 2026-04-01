import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, ExternalLink, PlayCircle, Clock, Shield, Lock, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { safeJson } from '../../utils/api';

const LiveClasses = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const handleJoinClass = async (lc: any, method: 'app' | 'web' = 'app') => {
    try {
      await fetch('/api/attendance/mark-present', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          batch_id: lc.batch_id,
          date: new Date().toLocaleDateString('en-CA'),
          type: 'class'
        })
      });
    } catch (e) {
      console.error('Error marking attendance:', e);
    }
    
    if (method === 'web') {
      navigate(`/dashboard/zoom/${lc.id}`);
    } else {
      window.open(lc.zoom_link, '_blank');
    }
  };

  const fetchData = async () => {
    try {
      const [liveRes, enrollRes, profileRes, coursesRes] = await Promise.all([
        fetch('/api/live-classes', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/my-enrollments', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/my-profile', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/courses', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      let userData: any = null;
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        userData = profileData.user;
      }

      if (liveRes.ok && enrollRes.ok && coursesRes.ok) {
        const liveData = await liveRes.json();
        const enrollData = await enrollRes.json();
        const coursesData = await coursesRes.json();
        
        const activeEnrollments = enrollData.filter((e: any) => e.status === 'contacted' || e.status === 'approved');
        const userEnrolledCourseIds = userData?.enrolled_courses?.map((c: any) => c.id) || [];
        
        // Filter live classes based on enrollment
        const filtered = liveData.filter((lc: any) => {
          // If admin selected a specific course
          if (lc.course_id) {
            const isEnrolledInCourse = activeEnrollments.some((e: any) => e.course_id === lc.course_id) || 
                                     userEnrolledCourseIds.includes(lc.course_id);
            return isEnrolledInCourse;
          }
          // If no course_id, it might be for everyone or specific batch
          if (lc.batch_id) {
            return userData?.batch_id === lc.batch_id || userData?.batch_id_2 === lc.batch_id;
          }
          return true;
        }).map((lc: any) => ({
          ...lc,
          course_name: coursesData.find((c: any) => c.id === lc.course_id)?.title || 'General Class'
        }));

        setLiveClasses(filtered);
      }
    } catch (error) {
      console.error('Error fetching live classes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Poll every 10 seconds for "automatic start"
    return () => clearInterval(interval);
  }, [token]);

  if (loading && liveClasses.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800">Live Zoom Classes</h1>
          <p className="text-slate-500 mt-1">Join your ongoing live sessions directly via the Zoom app.</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-sm font-bold border border-emerald-100">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          System Online
        </div>
      </div>

      <AnimatePresence mode="wait">
        {liveClasses.length > 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {liveClasses.map((lc) => (
              <motion.div 
                key={lc.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-orange-200/30 transition-all duration-500 group relative overflow-hidden"
              >
                {/* Background Glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-orange-500/10 transition-colors" />
                
                <div className="flex flex-col h-full">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="bg-orange-600 p-3 rounded-2xl shadow-lg shadow-orange-200 group-hover:scale-110 transition-transform duration-500">
                        <Video className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-800 group-hover:text-orange-600 transition-colors">{lc.title}</h3>
                        <p className="text-xs text-orange-500 font-bold uppercase tracking-widest mt-0.5">{lc.course_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border border-red-100 animate-pulse">
                      Live Now
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Meeting ID</p>
                      <p className="font-mono text-sm font-bold text-slate-700">{lc.zoom_id || 'N/A'}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Passcode</p>
                      <p className="font-mono text-sm font-bold text-slate-700">{lc.zoom_password || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-col gap-3">
                    <button 
                      onClick={() => navigate(`/dashboard/zoom/${lc.id}`)}
                      className="w-full bg-orange-600 text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-orange-700 transition-all shadow-lg shadow-orange-200"
                    >
                      <Video className="h-5 w-5" />
                      Join Live Class
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-xl text-center max-w-2xl mx-auto"
          >
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8">
              <Video className="h-12 w-12 text-slate-200" />
            </div>
            <h2 className="text-3xl font-black text-slate-800 mb-4">No Active Sessions</h2>
            <p className="text-slate-500 text-lg mb-8 leading-relaxed">
              There are no live classes currently active for your enrolled courses. 
              Once an instructor starts a session, it will automatically appear here.
            </p>
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-2 text-sm font-bold text-orange-600 bg-orange-50 px-6 py-3 rounded-full border border-orange-100">
                <Clock className="h-4 w-4 animate-spin-slow" />
                Waiting for Instructor...
              </div>
              <p className="text-xs text-slate-400">The portal polls for new sessions every 10 seconds.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <Shield className="h-8 w-8 text-emerald-500 mb-4" />
          <h4 className="font-bold text-slate-800 mb-2">Verified Access</h4>
          <p className="text-sm text-slate-500">Only enrolled students can see the Zoom credentials for their specific courses.</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <Lock className="h-8 w-8 text-orange-500 mb-4" />
          <h4 className="font-bold text-slate-800 mb-2">Secure Meetings</h4>
          <p className="text-sm text-slate-500">All sessions are protected with unique meeting IDs and passcodes for your safety.</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <Video className="h-8 w-8 text-blue-500 mb-4" />
          <h4 className="font-bold text-slate-800 mb-2">Zoom Optimized</h4>
          <p className="text-sm text-slate-500">Using the Zoom app directly ensures the best audio/video quality and lowest lag.</p>
        </div>
      </div>
    </div>
  );
};

export default LiveClasses;

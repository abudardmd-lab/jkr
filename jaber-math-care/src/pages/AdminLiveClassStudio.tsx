import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Users, MessageSquare, LogOut, Send, X, ExternalLink, MonitorPlay, PlayCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { safeJson } from '../utils/api';

export default function AdminLiveClassStudio() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeClass, setActiveClass] = useState<any>(null);
  const [allClasses, setAllClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<any[]>([]);
  const [showSidebar, setShowSidebar] = useState(true);
  
  // Generate a unique Jitsi room name for this session
  const [jitsiRoom] = useState('WSPhysics_Live_' + Math.random().toString(36).substring(2, 12));
  
  const [newClassData, setNewClassData] = useState({
    title: 'Live Class - ' + new Date().toLocaleDateString(),
    course_id: '',
  });
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchClassesAndCourses = async () => {
    try {
      const [liveRes, coursesRes] = await Promise.all([
        fetch('/api/live-classes'),
        fetch('/api/courses')
      ]);
      
      if (liveRes.ok && coursesRes.ok) {
        const liveData = await safeJson(liveRes);
        const coursesData = await safeJson(coursesRes);
        
        setCourses(coursesData);

        const enriched = liveData.map((lc: any) => ({
          ...lc,
          course_name: coursesData.find((c: any) => c.id === lc.course_id)?.title || 'General Class'
        }));
        
        setAllClasses(enriched);

        const urlParams = new URLSearchParams(window.location.search);
        const classId = urlParams.get('classId');
        if (classId) {
          const found = enriched.find((c: any) => c.id === classId);
          if (found) setActiveClass(found);
        }
      }
    } catch (error) {
      console.error('Failed to fetch classes', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const isAuth = sessionStorage.getItem('liveClassAdminAuth');
    if (!isAuth) {
      navigate('/admin/live-class-login');
      return;
    }
    fetchClassesAndCourses();
  }, [navigate]);

  useEffect(() => {
    if (!activeClass) return;

    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/live-chat-messages?class_id=${activeClass.id}`);
        if (res.ok) {
          const data = await safeJson(res);
          setMessages(data);
        }
      } catch (error) {
        console.error('Failed to fetch messages', error);
      }
    };

    fetchMessages();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchMessages();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [activeClass]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeClass) return;

    try {
      const res = await fetch('/api/live-chat-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          class_id: activeClass.id,
          user_id: 'admin',
          user_name: 'Instructor',
          content: newMessage,
          role: 'admin'
        }),
      });

      if (res.ok) {
        setNewMessage('');
        const data = await safeJson(res);
        setMessages(prev => [...prev, data]);
      }
    } catch (error) {
      console.error('Failed to send message', error);
    }
  };

  const handleEndClass = async () => {
    if (activeClass) {
      try {
        await fetch(`/api/live-classes/${activeClass.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'completed' })
        });
      } catch (error) {
        console.error('Failed to end class', error);
      }
    }
    setActiveClass(null);
    await fetchClassesAndCourses();
  };

  const handleExitStudio = () => {
    sessionStorage.removeItem('liveClassAdminAuth');
    navigate('/admin');
  };

  const handleCreateInstantClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassData.course_id || !newClassData.title) {
      alert('Please fill in Course and Title.');
      return;
    }

    try {
      const res = await fetch('/api/live-classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newClassData,
          zoom_id: jitsiRoom, // Store Jitsi room name here
          zoom_password: 'None', // No password needed for Jitsi by default
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'active',
          zoom_link: `https://meet.jit.si/${jitsiRoom}`
        }),
      });

      if (res.ok) {
        const createdClass = await safeJson(res);
        await fetchClassesAndCourses();
        setActiveClass({
          ...createdClass,
          course_name: courses.find((c: any) => c.id === createdClass.course_id)?.title || 'General Class'
        });
        setNewClassData({
          title: 'Live Class - ' + new Date().toLocaleDateString(),
          course_id: '',
        });
      }
    } catch (error) {
      console.error('Failed to create instant class', error);
      alert('Failed to start instant class. Please try again.');
    }
  };

  // Use the active class's room if it exists, otherwise use the newly generated one
  const currentRoom = activeClass ? activeClass.zoom_id : jitsiRoom;

  const jitsiPane = useMemo(() => (
    <div className="flex-1 bg-slate-950 flex flex-col relative overflow-hidden border-r border-white/5 min-h-[50vh] md:min-h-0">
      <div className="bg-slate-900 p-2 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 px-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
          <div className="bg-slate-950 rounded-md px-3 py-1.5 text-xs text-slate-400 flex items-center gap-2 border border-white/5 font-mono">
            <MonitorPlay className="h-3 w-3 text-emerald-400" />
            Live Studio Camera
          </div>
        </div>
      </div>
      <iframe 
        src={`https://meet.jit.si/${currentRoom}#config.prejoinPageEnabled=false&userInfo.displayName=%22W-Sir%20(Admin)%22`}
        className="w-full h-full border-0 bg-slate-900"
        allow="camera; microphone; fullscreen; display-capture; autoplay"
        title="Live Class Studio"
      ></iframe>
    </div>
  ), [currentRoom]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="h-12 w-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-white overflow-hidden">
      <header className="h-16 bg-slate-900 border-b border-white/10 flex items-center justify-between px-6 z-30">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center">
            <Video className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-sm md:text-lg font-bold">{activeClass ? `Live: ${activeClass.title}` : 'Live Studio Setup'}</h1>
            <p className="hidden md:block text-xs text-slate-400">{activeClass ? 'Manage your live class and chat' : 'Start your camera, then broadcast to students'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {activeClass && (
            <button 
              onClick={() => setShowSidebar(!showSidebar)}
              className="md:hidden p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white"
              title={showSidebar ? "Hide Sidebar" : "Show Sidebar"}
            >
              <MessageSquare className="h-5 w-5" />
            </button>
          )}
          {activeClass && (
            <button 
              onClick={handleEndClass}
              className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white p-2 sm:px-4 sm:py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">End Class</span>
            </button>
          )}
          <button 
            onClick={handleExitStudio}
            className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white"
            title="Exit Studio"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Jitsi Interface - ALWAYS VISIBLE & EMBEDDABLE */}
        {jitsiPane}

        {/* Right Side - Broadcast Form OR Chat */}
        <div className={`${showSidebar ? 'flex' : 'hidden'} md:flex w-full md:w-80 lg:w-96 bg-slate-900 border-l border-white/10 flex-col shadow-2xl z-20`}>
          {!activeClass ? (
            <div className="p-6 flex flex-col h-full overflow-y-auto">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <PlayCircle className="h-6 w-6 text-orange-500" />
                Broadcast to Students
              </h2>
              
              <form onSubmit={handleCreateInstantClass} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Select Course</label>
                    <select 
                      required
                      value={newClassData.course_id}
                      onChange={(e) => setNewClassData({...newClassData, course_id: e.target.value})}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    >
                      <option value="">Select a course...</option>
                      {courses.map((course: any) => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Class Title</label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g., Physics Batch 2026 - Lecture 04"
                      value={newClassData.title}
                      onChange={(e) => setNewClassData({...newClassData, title: e.target.value})}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                  </div>

                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                    <p className="text-sm text-emerald-400 flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                      <span>Your live video feed is ready on the left. Just select the course and click broadcast to invite students!</span>
                    </p>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 group"
                >
                  <Send className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  Broadcast to Students
                </button>
              </form>

              <div className="mt-8 pt-8 border-t border-white/5">
                <h3 className="text-sm font-bold text-slate-400 mb-4">Recent Classes</h3>
                <div className="space-y-3">
                  {allClasses.slice(0, 3).map((lc: any) => (
                    <button
                      key={lc.id}
                      onClick={() => setActiveClass(lc)}
                      className="w-full p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-left transition-all group"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <div className="text-xs font-bold text-orange-500">{lc.course_name}</div>
                        <div className={`text-[10px] px-1.5 py-0.5 rounded uppercase ${lc.status === 'active' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-slate-500/20 text-slate-500'}`}>
                          {lc.status}
                        </div>
                      </div>
                      <div className="text-sm font-medium line-clamp-1">{lc.title}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-900">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-orange-500" />
                  <h2 className="font-bold">Live Chat</h2>
                </div>
                <div className="text-xs text-emerald-400 flex items-center gap-1 font-bold">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  BROADCASTING
                </div>
              </div>
              
              <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-white/10 bg-slate-950/30">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-8">
                    <MessageSquare className="h-12 w-12 mb-4 opacity-20" />
                    <p className="text-sm italic">No messages yet.</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div key={msg.id || idx} className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          msg.role === 'admin' ? 'bg-red-500/20 text-red-500' : 'bg-orange-500/20 text-orange-500'
                        }`}>
                          {msg.role || 'Student'}
                        </span>
                        <span className="text-xs font-bold text-slate-300">{msg.user_name}</span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className={`text-sm p-3 rounded-2xl rounded-tl-none border ${
                        msg.role === 'admin' ? 'bg-orange-600/10 border-orange-600/20' : 'bg-white/5 border-white/5'
                      }`}>
                        {msg.content}
                      </p>
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>
              
              <div className="p-4 bg-slate-900 border-t border-white/10">
                <form onSubmit={handleSendMessage} className="relative">
                  <input 
                    type="text" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..." 
                    className="w-full bg-slate-950 border border-white/10 rounded-2xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-orange-500 transition-colors"
                  />
                  <button 
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-orange-500 hover:text-orange-400 disabled:opacity-50 transition-colors"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

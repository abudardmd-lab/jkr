import { safeJson } from '../../utils/api';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Video, FileText, ExternalLink, Download, X, Calendar, Users, Trash2, PlayCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { showConfirm } from '../../utils/alert';

const Resources = ({ type }: { type: 'video' | 'pdf' }) => {
  const { token, user } = useAuth();
  const [resources, setResources] = useState<any[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<any | null>(null);

  useEffect(() => {
    fetchResources();
  }, [token, type, user?.id]);

  const fetchResources = async () => {
    if (!token) return;
    try {
      const endpoint = `/api/study-materials/student/${user?.id}`;
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await safeJson(res);
        if (Array.isArray(data)) {
          // Filter based on type: videos for 'video', everything else for 'pdf'
          const filtered = type === 'video' 
            ? data.filter((r: any) => r.type === 'video')
            : data.filter((r: any) => r.type !== 'video');
          setResources(filtered);
        } else {
          setResources([]);
        }
      } else {
        setResources([]);
      }
    } catch (error) {
      console.error('Failed to fetch resources:', error);
      setResources([]);
    }
  };

  const handleDelete = async (id: string) => {
    if (await showConfirm('Are you sure you want to delete this resource?')) {
      const res = await fetch(`/api/study-materials/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchResources();
      }
    }
  };

  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  if (type === 'video') {
    return (
      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
        {/* Main Video Area */}
        <div className="flex-1 flex flex-col bg-black rounded-2xl overflow-hidden shadow-xl relative">
          {selectedVideo ? (
            <div className="w-full h-full relative">
              <iframe 
                src={`https://www.youtube.com/embed/${getYoutubeId(selectedVideo.url)}?autoplay=1&rel=0&modestbranding=1`}
                className="w-full h-full absolute inset-0"
                allowFullScreen
                allow="autoplay"
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-slate-900 text-slate-400 flex-col gap-4">
              <PlayCircle className="h-20 w-20 opacity-50" />
              <p className="text-xl font-medium">Select a class to start watching</p>
            </div>
          )}
          {selectedVideo && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6 pt-20 pointer-events-none">
              <h2 className="text-2xl font-bold text-white mb-2">{selectedVideo.title}</h2>
              <p className="text-slate-300 text-sm line-clamp-2">{selectedVideo.description}</p>
            </div>
          )}
        </div>

        {/* Playlist Sidebar */}
        <div className="w-full lg:w-96 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Video className="h-5 w-5 text-orange-600" />
              Class Recordings
            </h3>
            <p className="text-xs text-slate-500 mt-1">{resources.length} videos available</p>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-hide">
            {resources.map((resource) => {
              const videoId = getYoutubeId(resource.url);
              const isSelected = selectedVideo?.id === resource.id;
              return (
                <button
                  key={resource.id}
                  onClick={() => setSelectedVideo(resource)}
                  className={`w-full text-left flex gap-3 p-2 rounded-xl transition-all ${
                    isSelected ? 'bg-orange-50 border border-orange-100' : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="relative w-32 h-20 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                    {videoId ? (
                      <img 
                        src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`} 
                        alt={resource.title} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Video className="h-6 w-6 text-slate-300" />
                      </div>
                    )}
                    {isSelected && (
                      <div className="absolute inset-0 bg-orange-600/20 flex items-center justify-center">
                        <div className="bg-orange-600 text-white p-1.5 rounded-full">
                          <PlayCircle className="h-4 w-4" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 py-1">
                    <h4 className={`font-bold text-sm line-clamp-2 ${isSelected ? 'text-orange-700' : 'text-slate-800'}`}>
                      {resource.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">{new Date(resource.created_at).toLocaleDateString()}</p>
                  </div>
                </button>
              );
            })}
            {resources.length === 0 && (
              <div className="text-center py-10">
                <p className="text-slate-400 text-sm">No recorded classes available.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-orange-600 tracking-tight">
          Study Materials
        </h1>
        <div className="bg-orange-50 px-4 py-2 rounded-full text-orange-600 font-bold text-sm border border-orange-100">
          {resources.length} Files Available
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources.map((resource) => {
          const isDownloadable = resource.url.startsWith('http'); // Simple heuristic
          
          return (
            <motion.div 
              key={resource.id} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative group flex flex-col ${!isDownloadable ? 'border-l-4 border-l-orange-500' : ''}`}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-lg text-slate-800 line-clamp-2">{resource.title}</h4>
              </div>
              <p className="text-slate-600 text-sm line-clamp-3 mb-4 flex-grow">{resource.description || 'No description provided.'}</p>
              
              <div className="flex justify-between items-center mt-auto pt-4 border-t border-slate-100">
                <span className="text-xs text-slate-500 font-medium">{new Date(resource.created_at).toLocaleDateString()}</span>
                {isDownloadable ? (
                  <a 
                    href={resource.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-orange-600 hover:text-orange-800 font-bold text-sm"
                    download
                  >
                    Download
                  </a>
                ) : (
                  <a 
                    href={resource.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-orange-600 hover:text-orange-800 font-bold text-sm"
                  >
                    View Details
                  </a>
                )}
              </div>
            </motion.div>
          );
        })}
        
        {resources.length === 0 && (
          <div className="text-center py-24 bg-white rounded-[3rem] border border-dashed border-slate-200 shadow-inner">
            <FileText className="h-20 w-20 text-slate-200 mx-auto mb-6" />
            <p className="text-slate-400 text-2xl font-medium">No study materials available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;

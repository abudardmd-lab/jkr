import React from 'react';
import { motion } from 'motion/react';
import { Facebook, Instagram, Globe, Mail, Phone, MapPin, ChevronLeft, Atom, Github, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Developer = () => {
  const socialLinks = [
    { icon: Facebook, url: "https://www.facebook.com/jaber.bin.razzak.2026", label: "Facebook", color: "bg-blue-600" },
    { icon: Instagram, url: "https://www.instagram.com/jaber_bin_razzak/", label: "Instagram", color: "bg-pink-600" },
    { icon: Globe, url: "https://jaber2026.github.io/jaber/", label: "Portfolio", color: "bg-emerald-600" },
    { icon: Github, url: "https://github.com/jaber2026", label: "GitHub", color: "bg-slate-800" },
    { icon: Linkedin, url: "https://www.linkedin.com/in/mohammad-jaber-bin-razzak-4b1b3b2b1/", label: "LinkedIn", color: "bg-blue-700" }
  ];

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-orange-600 font-bold mb-8 hover:gap-3 transition-all">
          <ChevronLeft className="h-5 w-5" /> Back to Home
        </Link>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-200"
        >
          <div className="relative h-48 bg-gradient-to-r from-orange-500 to-orange-600">
            <div className="absolute -bottom-16 left-1/2 -translate-x-1/2">
              <div className="relative">
                <img 
                  src="data:image/jpeg;base64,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" 
                  alt="Mohammad Jaber Bin Razzak" 
                  className="w-32 h-32 rounded-3xl border-4 border-white shadow-xl object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://ui-avatars.com/api/?name=Jaber+Bin+Razzak&background=ea580c&color=fff";
                  }}
                />
                <div className="absolute -bottom-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-4 border-white"></div>
              </div>
            </div>
          </div>

          <div className="pt-20 pb-12 px-8 text-center">
            <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Mohammad Jaber Bin Razzak</h1>
            <p className="text-orange-600 font-bold uppercase tracking-widest text-sm mb-6">Full Stack Developer & W'S Physics Student</p>
            
            <div className="max-w-2xl mx-auto mb-10">
              <p className="text-slate-600 leading-relaxed">
                Assalamu Alaikum! I am Jaber, a passionate developer and a proud student of W'S Physics. 
                I specialize in building modern, high-performance web applications that provide seamless user experiences. 
                This platform was crafted with dedication to help my fellow students excel in their physics journey.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-12">
              {socialLinks.map((social, i) => (
                <motion.a
                  key={i}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -5, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`${social.color} p-4 rounded-2xl text-white shadow-lg flex flex-col items-center gap-2 transition-all`}
                >
                  <social.icon className="h-6 w-6" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">{social.label}</span>
                </motion.a>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left border-t border-slate-100 pt-10">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <Mail className="h-6 w-6 text-orange-600 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email</p>
                  <p className="text-sm font-bold text-slate-700">jaberbinrazzak@gmail.com</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <Phone className="h-6 w-6 text-orange-600 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone</p>
                  <p className="text-sm font-bold text-slate-700">+880 1700 000000</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <MapPin className="h-6 w-6 text-orange-600 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</p>
                  <p className="text-sm font-bold text-slate-700">Dhaka, Bangladesh</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-orange-100 rounded-full text-orange-600 font-bold text-sm">
            <Atom className="h-5 w-5 animate-spin-slow" />
            Crafted with passion for W'S Physics
          </div>
        </div>
      </div>
    </div>
  );
};

export default Developer;

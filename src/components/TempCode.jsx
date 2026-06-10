import React, { useEffect, useRef } from 'react'
import { useState } from 'react';
import useWebSocket from 'react-use-websocket';
import susLogo from '../assets/sus.svg';
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from 'framer-motion';
import Code from './Code';
import { preBootWebContainer } from './webContainerService';
import { BACKEND_URL } from '../config';

export const TempCode = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [page, setpage] = useState("main");
  const [file, Usefile] = useState(null)
  const [query, setQuery] = useState("");
  const [username, Useusername] = useState("")
  const [sending, setSending] = useState(false);
  const [loading, setloading] = useState(true);
  const [limit, setlimit] = useState(0);
  const handleSubmit = (e) => {
    setSending(true);
    setlimit((prev) => (prev > 0 ? prev - 1 : 0));
    setpage("code");
  }
  const GetUser = async () => {
    const token = localStorage.getItem("Authorization");
    if (!token) return { status: "fail" };

    try {
      const res = await fetch(`${BACKEND_URL}/validate`, {
        headers: {
          "Authorization": `${token}`,
          "Content-Type": "application/json"
        }
      });

      const json = await res.json();
      return json;
    } catch (err) {
      console.error("Validation failed", err);
      return { status: "fail" };
    }
  };
  useEffect(() => {
    const fetchUser = async () => {
      setloading(true)
      const data = await GetUser();
      console.log(data.status);
      if (data.status === "done") {
        Useusername(data.username);
        setlimit(data.sitecraftlimit ?? 0);
        setloading(false);
      } else {
        navigate("/login"); // <-- send() isn't defined, I assume you meant navigate
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    if (location.state?.query) {
      console.log("Automatically starting SiteCraft with query:", location.state.query);
      setQuery(location.state.query);
      setpage("code");
    }
  }, [location]);
  const handlequickgen = () => {
    setpage("code");
  }

  const [placeholder, setPlaceholder] = useState("💡 Start building ur dream website...");
  return (
    <>
      {loading && (
            <div className="flex flex-col items-center justify-center min-h-screen bg-[#161616] text-white">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mb-6"></div>
            <h2 className="text-2xl font-semibold">Loading...</h2>
            </div>
      )}
      {page === "code" && (<Code queryHome= {query} />)}
      {page === "main" && (
      <div className='bg-[#161616] min-h-screen flex-col text-white'

      >
        <div className='flex justify-between p-4 '>
          <button onClick={() => navigate("/app")} className='flex gap-2 items-center hover:scale-105 duration-300'>
            <div className='flex gap-2 items-center'>
              <img src={susLogo} alt="sus" height={32} width={32} />
              <h1 className='text-md font-mono'>NotAnyAI</h1>
            </div>
          </button>
          <div className='flex gap-4 items-center'>
            <h1 className='text-lg font-semibold text-slate-400 hover:text-blue-500 hover:scale-105 duration-300'>{username}</h1>
            <div className='text-white bg-orange-600 p-2 rounded-2xl font-black text-xs'>
              Prompt Left - {limit}/5
            </div>
          </div>

        </div>
        <div className='flex flex-col items-center'>
          <motion.h1 className='text-5xl md:text-7xl lg:text-8xl font-instrument font-bold bg-white bg-clip-text text-transparent drop-shadow-lg pt-10'
            initial={{ opacity: 0, filter: "blur(20px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.3 }}
          >SiteCraft AI</motion.h1>
          <motion.p className='text-lg mt-3 max-w-lg text-center'
            initial={{ opacity: 0, filter: "blur(20px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.3 }}
          >Build websites in minutes using <span className='text-2xl text-blue-500 instrument-serif-regular-italic'>Artificial intelligence </span>
            Just describe your idea and watch it come alive.</motion.p>
        </div>
        <motion.div className='flex flex-col items-center mt-16 gap-4 bg-[#111111] px-4 py-4 max-w-2xl mx-auto rounded-3xl'
        >
          <motion.input type="text" name="prompt" id="prompt" className='w-full h-12 p-3 rounded-3xl text-white bg-[#252525] ' 
          autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e)=>{if (e.key=="Enter") handleSubmit()}}
          placeholder={placeholder} />
          <div className='flex justify-between items-center w-full'>
            <div className='flex gap-3 items-center justify-end'>
              <input type="submit" className=' bg-white px-6 py-3 rounded-3xl text-black font-semibold  hover:bg-gray-200 transition-all duration-300'
              onClick={handleSubmit}  value={sending ? "Generating" : "Generate"} disabled={sending}></input>
              <input type="file" id="fileInput"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    Usefile(e.target.files[0]);
                  }
                }}
                className="w-10 h-10 hidden items-center justify-center rounded-full hover:bg-gray-200 cursor-pointer transition-colors" />
              <label
                htmlFor="fileInput"
                className="px-3 py-3 flex items-center bg-white hover:bg-gray-200 justify-center rounded-full cursor-pointer transition-colors"
              >
                {/* Camera Icon */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                  className="w-6 h-6  text-black"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h3l2-3h8l2 3h3v13H3V7z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </label>
            </div>
            {file && (
              <div className="flex items-center gap-2">
                <img
                  src={URL.createObjectURL(file)}
                  alt="preview"
                  className="w-10 h-10 rounded-md object-cover"
                />
                <span className="text-xs text-slate-300 ">{file.name}</span>
              </div>
            )}
          </div>
        </motion.div>
        <div>
          <h1 className='text-lg text-center font-semibold mt-8'>Quick Generations</h1>
          <div className='flex gap-4 justify-center flex-wrap mt-3'>
            <button className="px-3 py-1 rounded-lg border border-slate-600 bg-white/10 backdrop-blur-md text-slate-200 text-sm hover:bg-white/20 transition"
            onClick={() => {setQuery("Make me a YouTube Clone website"); handlequickgen();}}
            >YouTube Clone</button>
            <button className="px-3 py-1 rounded-lg border border-slate-600 bg-white/10 backdrop-blur-md text-slate-200 text-sm hover:bg-white/20 transition"
            onClick={() => {setQuery("Make me a Todo web app"); handlequickgen();}}
            >Todo App</button>
            <button className="px-3 py-1 rounded-lg border border-slate-600 bg-white/10 backdrop-blur-md text-slate-200 text-sm hover:bg-white/20 transition"
            onClick={() => {setQuery("Make me a Tic Tac Toe web Game player vs computer"); handlequickgen();}}
            >Tic Tac Toe Game</button>
            <button className="px-3 py-1 rounded-lg border border-slate-600 bg-white/10 backdrop-blur-md text-slate-200 text-sm hover:bg-white/20 transition"
            onClick={() => {setQuery("Make me a e-comm website"); handlequickgen();}}
            >E-Com Website</button>
          </div>
        </div>
        <div>

        </div>
        <div className='flex gap-8 p-6 mt-10 justify-center flex-wrap'>
          <div className='flex flex-col gap-2 max-w-xs text-center text-white bg-[#252525] p-6 rounded-3xl hover:-translate-y-1 transition-all duration-300 shadow-lg hover:shadow-gray-600'>
            <h1 className='text-xl font-bold'>⚡ Instant Websites</h1>
            <p className='text-sm'>Generate production-ready sites with one click.</p>
          </div>
          <div className='flex flex-col gap-2 max-w-xs text-center text-white bg-[#252525] p-6 rounded-3xl hover:-translate-y-1 transition-all duration-300 shadow-lg hover:shadow-gray-600'>
            <h1 className='text-xl font-bold'>🎨 Custom Designs</h1>
            <p className='text-sm'>Upload images and get tailored layouts & styles.</p>
          </div>
          <div className='flex flex-col gap-2 max-w-xs text-center text-white bg-[#252525] p-6 rounded-3xl hover:-translate-y-1 transition-all duration-300 shadow-lg hover:shadow-gray-600'>
            <h1 className='text-xl font-bold'>🛠 Developer Friendly</h1>
            <p className='text-sm'>Export clean React code to continue building.</p>
          </div>
        </div>

        <div className="bg-[#111111] py-12 px-6 mt-16 rounded-3xl max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-white mb-8">❓ Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="bg-[#252525] rounded-2xl p-4 hover:bg-[#222222] transition">
              <summary className="cursor-pointer text-md font-semibold text-white">
                Do I need coding skills to use SiteCraft AI?
              </summary>
              <p className="mt-2 text-gray-400">
                Nope! Just describe your idea in plain English and SiteCraft AI will generate a complete website for you.
              </p>
            </details>

            <details className="bg-[#252525] rounded-2xl p-4 hover:bg-[#222222] transition">
              <summary className="cursor-pointer text-md font-semibold text-white">
                Can I export the code?
              </summary>
              <p className="mt-2 text-gray-400">
                Yes! You can export clean, developer-friendly React code and continue building your project.
              </p>
            </details>

            <details className="bg-[#252525] rounded-2xl p-4 hover:bg-[#222222] transition">
              <summary className="cursor-pointer text-md font-semibold text-white">
                Is it free to use?
              </summary>
              <p className="mt-2 text-gray-400">
                You get a limited number of free generations. For unlimited access, talk to developer i.e. Dhananjay Mishra.
              </p>
            </details>

            <details className="bg-[#252525] rounded-2xl p-4 hover:bg-[#222222] transition">
              <summary className="cursor-pointer text-md font-semibold text-white">
                What kind of websites can I build?
              </summary>
              <p className="mt-2 text-gray-400">
                From portfolios to landing pages to small business sites — SiteCraft AI can generate flexible layouts for almost anything.
              </p>
            </details>
          </div>
        </div>
        <footer className="text-center text-slate-500 text-xs mt-20 pb-6">
          <div>
            <h1>© 2069 SiteCraft AI A Product of NotAnyAI</h1>
            <h2 className='hover:text-slate-300'>(Experimental)</h2>
          </div>
        </footer>
      </div>)}
    </>
  )
}

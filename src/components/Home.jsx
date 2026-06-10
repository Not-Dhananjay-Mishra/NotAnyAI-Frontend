import React, { useEffect, useRef, useState } from 'react'
import useWebSocket from 'react-use-websocket';
import susLogo from '../assets/sus.svg';
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from 'lucide-react'
import { BACKEND_URL, WSS_URL } from '../config';

function App() {
  const token = localStorage.getItem("Authorization");
  const navigate = useNavigate();
  const [file, Usefile] = useState(null)
  const [inp, Useinp] = useState("")
  const [loading, setloading] = useState(true);
  const messagesEndRef = useRef(null);
  const [username, Useusername] = useState("")
  const [messages, setMessages] = useState([]);
  
  const { sendJsonMessage, lastJsonMessage } = useWebSocket(`${WSS_URL}/wss/chat?token=${token}`);
  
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
      const data = await GetUser();
      if (data.status === "done") {
        Useusername(data.username);
        setloading(false);
      } else {
        navigate("/login");
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (lastJsonMessage?.sitecraft) {
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last && last.sender === "ai") {
          last.sitecraft = true;
          last.query = lastJsonMessage.query || lastJsonMessage.text;
          // Clean/format text if it exists
          let formattedText = lastJsonMessage.text || "";
          formattedText = formattedText
            .replace(/^"|"$/g, "")
            .replace(/\\n/g, "<br/>")
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(/\*(.*?)\*/g, "<strong>$1</strong>")
            .replace(/`([^`]+)`/g, "<code>$1</code>")
            .trim();
          last.text = formattedText;
          last.isThinking = false;
        }
        return next;
      });
    } else if (lastJsonMessage?.text) {
      const cleanedMsg = lastJsonMessage.text
        .replace(/^"|"$/g, "") // remove surrounding quotes
        .replace(/\\n/g, "<br/>") // replace \n with <br/>
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .trim();

      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last && last.sender === "ai") {
          last.text = cleanedMsg;
          last.isThinking = false;
        } else {
          next.push({
            id: Date.now() + "-ai",
            sender: "ai",
            text: cleanedMsg,
            isThinking: false
          });
        }
        return next;
      });
    }
  }, [lastJsonMessage]);

  const handleSend = () => {
    const trimmedInput = inp.trim();
    if (!trimmedInput) return;

    const userMsg = {
      id: Date.now() + "-user",
      sender: "user",
      text: trimmedInput,
      file: file ? URL.createObjectURL(file) : null
    };

    const aiMsgPlaceholder = {
      id: Date.now() + "-ai",
      sender: "ai",
      text: "Thinking...",
      isThinking: true
    };

    setMessages((prev) => [...prev, userMsg, aiMsgPlaceholder]);

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = reader.result.split(",")[1];
        sendJsonMessage({ agent: "img", query: trimmedInput, img: base64Data });
      };
      reader.readAsDataURL(file);
    } else {
      sendJsonMessage({ agent: "normal", query: trimmedInput, img: "" });
    }

    Useinp("");
    Usefile(null);
  };

  return (
    <>
      {loading && (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#161616] text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mb-6"></div>
          <h2 className="text-2xl font-semibold">Loading...</h2>
        </div>
      )}

      {!loading && (
        <div className='flex flex-row h-[100dvh] overflow-hidden relative '>
          {/* Sidebar */}
          <div className='hidden md:block md:w-1/6 bg-[#0c0c0c]'>
            <div className='bg-[#161616] p-6 rounded-b-xl flex items-center gap-3'>
              <img src={susLogo} alt="sus" height={64} width={64} />
              <div className='text-white hidden md:block'>
                <h1 className='text-xl font-bold'>NotAny AI</h1>
                <h2 className='instrument-serif-regular-italic'>Your AI Assistant</h2>
              </div>
            </div>
            <div className='mt-5 mx-4 font-bold'>
              <button
                onClick={() => navigate("/sitecraft")}
                className="w-full hidden md:block bg-white text-black text-xl font-semibold py-3 rounded-3xl shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:shadow-[0_6px_25px_rgba(255,255,255,0.25)] hover:-translate-y-1 transition-all duration-300 ease-out"
              >
                SiteCraft AI
              </button>

              <button
                className="w-full md:hidden bg-gradient-to-r py-3 from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25 rounded-xl transform hover:scale-[1.02] transition-all duration-200"
              >
                +
              </button>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className='flex-1 bg-[#161616] text-white flex flex-col h-full overflow-hidden'>
            {/* Header */}
            <div className='bg-[#161616] px-8 py-5 flex justify-between items-center border-b border-gray-800 flex-shrink-0'>
              <button onClick={() => navigate("/")} className='hover:scale-105 duration-300'>
                <div className='flex gap-2 items-center'>
                  <img src={susLogo} alt="sus" height={32} width={32} />
                  <h1 className='text-lg md:text-xl font-semibold'>NotAnyAI</h1>
                </div>
              </button>
              <div className='flex items-center gap-4'>
                <span className='text-sm text-slate-400 font-medium'>{username}</span>
              </div>
            </div>

            {/* Message History */}
            <div className='flex-1 p-4 overflow-y-auto'>
              <div className='flex flex-col gap-4 max-w-4xl mx-auto pb-4'>
                {messages.length === 0 ? (
                  <div className='flex flex-col justify-center items-center text-center mt-32'>
                    <h1 className='text-4xl md:text-7xl mb-1 font-instrument '>Welcome Back!</h1>
                    <h1 className="text-xl md:text-3xl text-blue-400 mb-2 ">{username} <span className="text-xl text-white">ready to explore AI today?</span></h1>
                    <h2 className="text-lg font-bold text-white mb-1 tracking-tight">
                      Looks like you haven't tried <span className="text-blue-400 instrument-serif-regular-italic"> Sitecraft AI</span> yet
                    </h2>
                    <p className='text-[12px] text-center mb-4'>Use Desktop for better experience</p>
                    <button
                      onClick={() => { navigate("/sitecraft") }}
                      className="bg-white px-5 py-2 rounded-full text-sm font-medium text-black shadow-md hover:scale-105 hover:shadow-lg transition-all duration-300">
                      <div>
                        <h1>Try Sitecraft AI</h1>
                      </div>
                    </button>
                  </div>
                ) : (
                  messages.map((m, idx) => (
                    <div
                      key={m.id || idx}
                      className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'} gap-1`}
                    >
                      {/* Attached image if any */}
                      {m.sender === 'user' && m.file && (
                        <div className="max-w-xs mb-1">
                          <img
                            src={m.file}
                            alt="User upload"
                            className="rounded-xl border border-gray-700 shadow-md object-cover max-h-48"
                          />
                        </div>
                      )}

                      {/* Chat bubble */}
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-md transition-all duration-200 ${
                          m.sender === 'user'
                            ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white font-medium rounded-tr-sm'
                            : 'bg-[#222222] border border-gray-800 text-slate-100 rounded-tl-sm'
                        }`}
                      >
                        {m.sender === 'ai' ? (
                          m.sitecraft ? (
                            <div className="flex flex-col gap-2">
                              <p className="font-semibold text-blue-400">⚡ SiteCraft Suggestion</p>
                              <p dangerouslySetInnerHTML={{ __html: m.text }} style={{ whiteSpace: 'pre-wrap' }}></p>
                              <div className="flex gap-2 mt-2">
                                <button
                                  onClick={() => {
                                    navigate("/sitecraft", { state: { query: m.query } });
                                  }}
                                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold px-4 py-1.5 rounded-full text-xs shadow transition-all duration-300 hover:scale-105"
                                >
                                  Yes, Build it! 🚀
                                </button>
                                <button
                                  onClick={() => {
                                    setMessages((prev) => {
                                      const next = [...prev];
                                      if (next[idx]) {
                                        next[idx].sitecraft = false;
                                        next[idx].text = "SiteCraft suggestion declined.";
                                      }
                                      return next;
                                    });
                                  }}
                                  className="bg-gray-700 hover:bg-gray-600 text-slate-300 px-4 py-1.5 rounded-full text-xs transition-all duration-300"
                                >
                                  No thanks
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p
                              dangerouslySetInnerHTML={{ __html: m.text }}
                              style={{ whiteSpace: 'pre-wrap' }}
                              className={m.isThinking ? "animate-pulse italic text-slate-400" : ""}
                            ></p>
                          )
                        ) : (
                          <p style={{ whiteSpace: 'pre-wrap' }}>{m.text}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Form Footer */}
            <div className="p-4 border-t border-slate-700 flex flex-shrink-0 gap-2 justify-center items-end bg-[#161616]">
              <div className='w-3/4 overflow-hidden flex flex-col bg-[#111111] rounded-2xl'>
                {file && (
                  <div className='p-2 flex items-center justify-between border-b border-gray-800 bg-[#151515]'>
                    <div className="flex items-center gap-2">
                      <img
                        src={URL.createObjectURL(file)}
                        alt="preview"
                        className="w-10 h-10 rounded-md object-cover"
                      />
                      <span className="text-xs text-slate-300 ">{file.name}</span>
                    </div>
                    <button onClick={() => Usefile(null)} className='text-xs text-red-500 hover:underline px-2'>Remove</button>
                  </div>
                )}
                <input
                  onKeyDown={(e) => { if (e.key === "Enter") handleSend() }}
                  value={inp}
                  onChange={(e) => { Useinp(e.target.value) }}
                  type="text"
                  className='border-none bg-[#111111] w-full p-4 outline-none focus:outline-none text-sm'
                  placeholder='Enter your prompt'
                />
              </div>
              
              <div className="flex gap-2 mb-1">
                <div>
                  <input
                    type="file"
                    id="fileInput"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        Usefile(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />
                  <label
                    htmlFor="fileInput"
                    className="p-3 flex items-center bg-white hover:bg-gray-200 justify-center rounded-full cursor-pointer transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      stroke="currentColor"
                      className="w-5 h-5 text-black"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h3l2-3h8l2 3h3v13H3V7z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </label>
                </div>
                <div>
                  <button onClick={handleSend} className='bg-white hover:bg-gray-200 p-3 rounded-full text-black flex items-center justify-center transition-colors'>
                    <ArrowUpRight className="w-5 h-5 text-black" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default App
import { useEffect, useRef, useState } from 'react'
import { Sprout, Mic, MicOff, Volume2, VolumeX, Languages, Leaf, CloudSun, Droplets, Bug, MessageCircle, RotateCcw, Send, ShieldCheck, Menu } from 'lucide-react'
import { getAdvice } from './knowledge'

const LANGUAGES = [
  { code: 'mr', label: 'मराठी', speech: 'mr-IN', greeting: 'नमस्कार! KrishiVoice मध्ये आपले स्वागत आहे. मी तुमची कशी मदत करू?' },
  { code: 'hi', label: 'हिन्दी', speech: 'hi-IN', greeting: 'नमस्ते! KrishiVoice में आपका स्वागत है। मैं आपकी कैसे मदद कर सकता हूँ?' },
  { code: 'en', label: 'English', speech: 'en-IN', greeting: 'Namaste! Welcome to KrishiVoice. How can I help you today?' }
]

export default function App() {
  const [language, setLanguage] = useState('mr')
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [speaking, setSpeaking] = useState(false)
  const [notice, setNotice] = useState('')
  const recognitionRef = useRef(null)
  const inputRef = useRef(null)
  const currentLang = LANGUAGES.find(l => l.code === language)

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
      window.speechSynthesis?.cancel()
    }
  }, [])

  const speak = (text) => {
    if (!('speechSynthesis' in window)) {
      setNotice('Speech playback is not supported in this browser. Please read the text response.')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = currentLang.speech
    utterance.rate = 0.92
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => { setSpeaking(false); setNotice('Audio playback was unavailable. You can read the answer on screen.') }
    window.speechSynthesis.speak(utterance)
  }

  const addQuestion = (raw) => {
    const clean = raw.trim()
    if (!clean) return
    setMessages(prev => [...prev, { role: 'user', text: clean }])
    const advice = getAdvice(clean, language)
    setMessages(prev => [...prev, { role: 'assistant', text: advice.answer, title: advice.title, steps: advice.steps }])
    setQuestion('')
    setTranscript('')
    setNotice('Demo guidance only: confirm crop diagnosis and treatment with a local agriculture expert.')
    speak(advice.answer)
  }

  const startListening = () => {
    setNotice('')
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setNotice('Live speech recognition is not available in this browser. Use the text box below, or open this prototype in Chrome.')
      inputRef.current?.focus()
      return
    }
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = currentLang.speech
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1
    recognition.onstart = () => { setListening(true); setTranscript('') }
    recognition.onresult = (event) => {
      let interim = ''
      let finalText = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript
        if (event.results[i].isFinal) finalText += text
        else interim += text
      }
      setTranscript(finalText || interim)
      if (finalText.trim()) {
        setQuestion(finalText)
        setListening(false)
      }
    }
    recognition.onerror = (event) => {
      setListening(false)
      const message = event.error === 'not-allowed'
        ? 'Microphone permission is blocked. Allow microphone access in your browser settings.'
        : 'I could not hear that clearly. Move closer to the phone, reduce background noise, or type your question.'
      setNotice(message)
    }
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    try { recognition.start() } catch { setListening(false); setNotice('Could not start the microphone. Please try again or type your question.') }
  }

  const quickAsk = (text) => {
    setQuestion(text)
    setTimeout(() => addQuestion(text), 0)
  }

  const changeLanguage = (code) => {
    recognitionRef.current?.stop()
    window.speechSynthesis?.cancel()
    setListening(false)
    setSpeaking(false)
    setLanguage(code)
    setNotice('')
  }

  const clearChat = () => {
    recognitionRef.current?.stop()
    window.speechSynthesis?.cancel()
    setMessages([])
    setQuestion('')
    setTranscript('')
    setNotice('')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="KrishiVoice home">
          <span className="brand-mark"><Sprout size={23} /></span>
          <span><strong>KrishiVoice</strong><small>शेतीचा सोपा साथी</small></span>
        </a>
        <div className="top-actions">
          <span className="status"><i /> Demo mode</span>
          <label className="language-select"><Languages size={16} /><select value={language} onChange={e => changeLanguage(e.target.value)} aria-label="Choose language">
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select></label>
        </div>
      </header>

      <main className="main">
        <section className="welcome">
          <div className="eyebrow"><span /> VOICE-FIRST FARMING ASSISTANT</div>
          <h1>शेतीबद्दल विचारा.<br /><em>उत्तर ऐका.</em></h1>
          <p className="welcome-copy">Ask your farming questions naturally. Get simple guidance in the language you speak.</p>
          <div className="trust-note"><ShieldCheck size={16} /> Simple guidance • Marathi, Hindi & English</div>
        </section>

        <section className="assistant-card">
          <div className="card-heading">
            <div className="assistant-avatar"><Sprout size={21} /></div>
            <div><strong>KrishiVoice Assistant</strong><small>{currentLang.greeting}</small></div>
            <button className="icon-button" onClick={clearChat} title="Clear conversation" aria-label="Clear conversation"><RotateCcw size={17} /></button>
          </div>

          <div className="conversation" aria-live="polite">
            {messages.length === 0 ? (
              <div className="empty-state">
                <div className="hello-icon"><Leaf size={27} /></div>
                <h2>आज पिकात काय समस्या आहे?</h2>
                <p>Tap the microphone and tell me what is happening in your field.</p>
                <div className="suggestion-label">TRY ASKING</div>
                <div className="suggestions">
                  <button onClick={() => quickAsk('टोमॅटोची पाने पिवळी पडत आहेत, काय करू?')}><Leaf size={15} /> टोमॅटोची पाने पिवळी पडत आहेत</button>
                  <button onClick={() => quickAsk('My crop has insects on the leaves. What should I check?')}><Bug size={15} /> किडींबद्दल माहिती हवी आहे</button>
                  <button onClick={() => quickAsk('How should I check when my crop needs water?')}><Droplets size={15} /> पिकाला पाणी कधी द्यावे?</button>
                </div>
              </div>
            ) : messages.map((msg, i) => (
              <div className={`message-row ${msg.role}`} key={i}>
                {msg.role === 'assistant' && <div className="mini-avatar"><Sprout size={15} /></div>}
                <div className="bubble">
                  {msg.title && <strong className="answer-title">{msg.title}</strong>}
                  <p>{msg.text}</p>
                  {msg.steps && <div className="next-steps"><strong>What to check next</strong><ul>{msg.steps.map((s, n) => <li key={n}>{s}</li>)}</ul></div>}
                  {msg.role === 'assistant' && <button className="listen-again" onClick={() => speak(msg.text)}><Volume2 size={15} /> Listen again</button>}
                </div>
              </div>
            ))}
            {transcript && <div className="transcript-preview"><span>HEARING YOU</span><p>{transcript}</p></div>}
          </div>

          <div className="voice-area">
            <button className={`mic-button ${listening ? 'is-listening' : ''}`} onClick={startListening} aria-label={listening ? 'Stop listening' : 'Start voice question'}>
              {listening ? <MicOff size={27} /> : <Mic size={27} />}
              <span className="mic-ripple" />
            </button>
            <strong>{listening ? 'Listening… बोलत राहा' : 'Tap to speak'}</strong>
            <small>{listening ? 'Speak clearly. Tap again to stop.' : `Speaking in ${currentLang.label}`}</small>
          </div>

          <form className="text-fallback" onSubmit={e => { e.preventDefault(); addQuestion(question) }}>
            <input ref={inputRef} value={question} onChange={e => setQuestion(e.target.value)} placeholder="Or type your question here…" aria-label="Type your farming question" />
            <button type="submit" disabled={!question.trim()} aria-label="Send question"><Send size={17} /></button>
          </form>
          {notice && <div className="notice" role="status">{notice}</div>}
          <div className="privacy-line">Your microphone is used only when you tap the button. This demo does not save conversations.</div>
        </section>

        <section className="feature-strip">
          <div><span className="feature-icon"><Leaf size={18} /></span><strong>Crop care</strong><small>Common crop questions</small></div>
          <div><span className="feature-icon"><CloudSun size={18} /></span><strong>Weather-ready</strong><small>Plan with local updates*</small></div>
          <div><span className="feature-icon"><MessageCircle size={18} /></span><strong>Your language</strong><small>Marathi • Hindi • English</small></div>
        </section>
        <p className="footnote">*Weather, live market prices and scheme lookups are not connected in this prototype. Crop responses use a small sample knowledge base for demonstration, not a diagnosis or treatment prescription.</p>
      </main>
      <footer><span>© 2026 KrishiVoice</span><span>Built for accessible farming knowledge in India</span></footer>
    </div>
  )
}
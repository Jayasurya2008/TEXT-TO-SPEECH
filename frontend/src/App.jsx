import { useState, useEffect } from 'react'
import './App.css'

function App() {

  // Text and settings
  const [text, setText] = useState('')
  const [language, setLanguage] = useState('en-US')
  const [selectedVoice, setSelectedVoice] = useState('')
  const [rate, setRate] = useState(1)
  const [speechStatus, setSpeechStatus] = useState('Stopped')

  // Available browser voices
  const [availableVoices, setAvailableVoices] = useState([])

  // Backend response and status
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Word counter
  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0

  // Load available browser voices
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      setAvailableVoices(voices)
    }

    loadVoices()

    window.speechSynthesis.addEventListener(
      'voiceschanged',
      loadVoices
    )

    return () => {
      window.speechSynthesis.removeEventListener(
        'voiceschanged',
        loadVoices
      )
    }
  }, [])

  // Automatically select the first voice for the chosen language
  useEffect(() => {
    const languageVoices = availableVoices.filter(
      (v) => v.lang === language
    )

    if (languageVoices.length > 0) {
      const currentVoiceExists = languageVoices.some(
        (v) => v.name === selectedVoice
      )

      if (!currentVoiceExists) {
        setSelectedVoice(languageVoices[0].name)
      }
    } else {
      setSelectedVoice('')
    }
  }, [language, availableVoices, selectedVoice])

  // Clear text
  const handleClear = () => {
    setText('')
    setResponse(null)
    setError('')
    window.speechSynthesis.cancel()
  }

  // Generate speech using browser Speech Synthesis
  const speakText = () => {
    if (!text.trim()) {
      setError('Please enter some text first!')
      return
    }

    if (!('speechSynthesis' in window)) {
      setError('Speech synthesis is not supported in this browser.')
      return
    }

    const message = new SpeechSynthesisUtterance(text)

    const voice = availableVoices.find(
      (v) => v.name === selectedVoice
    )

    if (voice) {
      message.voice = voice
    }

    message.lang = language
    message.rate = rate
    message.pitch = 1

    message.onerror = () => {
      setError('Speech generation failed. Please try again.')
    }

    window.speechSynthesis.cancel()
    message.onstart = () => {
  setSpeechStatus('Playing')
}

message.onend = () => {
  setSpeechStatus('Stopped')
}

message.onpause = () => {
  setSpeechStatus('Paused')
}

message.onresume = () => {
  setSpeechStatus('Playing')
}
    window.speechSynthesis.speak(message)
    setSpeechStatus('Playing')
  }

  // Send request to Java backend and generate speech
  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Please enter some text first!')
      return
    }

    setLoading(true)
    setError('')
    setResponse(null)

    try {
      const result = await fetch(
           'https://text-to-speech-backend-0p4n.onrender.com/api/tts',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: text,
            language: language,
            voice: selectedVoice,
          }),
        }
      )

     if (!result.ok) {
  const errorData = await result.json()

  throw new Error(
    errorData.message || 'Backend request failed!'
  )
}

      const data = await result.json()

      setResponse(data)

      speakText()

    }  catch (err) {
  setError(err.message)
}
    finally {
      setLoading(false)
    }
  }
// Pause speech
const pauseSpeech = () => {
  window.speechSynthesis.pause()
  setSpeechStatus('Paused')
}

// Resume speech
const resumeSpeech = () => {
  window.speechSynthesis.resume()
  setSpeechStatus('Playing')
}

// Stop speech
const stopSpeech = () => {
  window.speechSynthesis.cancel()
  setSpeechStatus('Stopped')
}

  return (
    <div className="app-container">

      <header>
        <h1>Text to Speech</h1>
        <p>Convert your text into natural-sounding speech</p>
      </header>

      <main className="tts-container">

        {/* Text Input */}
        <section className="input-section">

          <h2>Enter Your Text</h2>

          <textarea
            placeholder="Type or paste your text here..."
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setResponse(null)
              setError('')
            }}
            maxLength={5000}
          />

          <div className="text-info">
            <span>{wordCount} words</span>
            <span>{text.length} / 5000 characters</span>
          </div>

          <button
            className="clear-button"
            onClick={handleClear}
            disabled={!text}
          >
            Clear Text
          </button>

        </section>

        {/* Language and Voice Settings */}
        <section className="settings-section">

          <div>
            <label htmlFor="language">
              Select Language
            </label>

            <select
              id="language"
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value)
                setResponse(null)
              }}
            >
              <option value="en-US">English (US)</option>
              <option value="en-IN">English (India)</option>
              <option value="ta-IN">Tamil</option>
              <option value="hi-IN">Hindi</option>
            </select>
          </div>

          <div>
            <label htmlFor="voice">
              Select Voice
            </label>

            <select
              id="voice"
              value={selectedVoice}
              onChange={(e) => {
                setSelectedVoice(e.target.value)
                setResponse(null)
              }}
            >
              <option value="">Select a voice</option>

              {availableVoices
                .filter((v) => v.lang === language)
                .map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
            </select>
          </div>

        </section>

        <p>
          Available voices: {availableVoices.length}
        </p>

        {/* Speaking Speed */}
        <div className="speed-section">

          <label htmlFor="speed">
            Speaking Speed: {rate.toFixed(1)}x
          </label>

          <input
            type="range"
            id="speed"
            min="0.5"
            max="2"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          />

        </div>

        {/* Generate Speech */}
        <button
          className="generate-button"
          disabled={!text.trim() || loading}
          onClick={handleGenerate}
        >
          {loading ? 'Generating...' : 'Generate Speech'}
        </button>
              <div className="speech-status">
  Speech Status: <strong>{speechStatus}</strong>
</div>
        {/* Speech Controls */}
        <div className="speech-controls">

          <button onClick={speakText}>
            ▶ Play
          </button>

          <button onClick={pauseSpeech}>
            ⏸ Pause
          </button>

          <button onClick={resumeSpeech}>
            ⏯ Resume
          </button>

          <button onClick={stopSpeech}>
            ⏹ Stop
          </button>

        </div>

        {/* Error Message */}
        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {/* Backend Response */}
        {response && (
          <div className="response-box">

            <h3>Backend Response</h3>

            <p>{response.message}</p>

            <p>
              <strong>Status:</strong> {response.status}
            </p>

            <p>
              <strong>Language:</strong> {response.language}
            </p>

            <p>
              <strong>Voice:</strong> {response.voice}
            </p>

          </div>
        )}

      </main>

      <footer>
        <p>Text-to-Speech Application | Java + React</p>
      </footer>

    </div>
  )
}

export default App
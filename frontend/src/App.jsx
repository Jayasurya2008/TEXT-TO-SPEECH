import { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'https://text-to-speech-backend-0p4n.onrender.com';

const getVoicesForLanguage = (voices, language) => {
  const languageCode = language.toLowerCase().split('-')[0];

  return voices.filter((voice) => {
    const voiceLanguage = voice.lang.toLowerCase().replace('_', '-');
    return voiceLanguage.startsWith(languageCode);
  });
};

const detectLanguage = (input) => {
  const tamilCount = (input.match(/[\u0B80-\u0BFF]/g) || []).length;
  const hindiCount = (input.match(/[\u0900-\u097F]/g) || []).length;
  const englishCount = (input.match(/[a-zA-Z]/g) || []).length;

  if (tamilCount > 0 && tamilCount >= hindiCount) {
    return 'ta-IN';
  }

  if (hindiCount > 0) {
    return 'hi-IN';
  }

  if (englishCount > 0) {
    return 'en-US';
  }

  return null;
};

function App() {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [selectedVoice, setSelectedVoice] = useState('');
  const [rate, setRate] = useState(1);
  const [speechStatus, setSpeechStatus] = useState('Stopped');

  const [detectedLanguage, setDetectedLanguage] = useState('');
  const [availableVoices, setAvailableVoices] = useState([]);

  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  const languageVoices = getVoicesForLanguage(
    availableVoices,
    language
  );

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setError('Speech synthesis is not supported in this browser.');
      return;
    }

    const loadVoices = () => {
      setAvailableVoices(window.speechSynthesis.getVoices());
    };

    loadVoices();

    window.speechSynthesis.addEventListener(
      'voiceschanged',
      loadVoices
    );

    return () => {
      window.speechSynthesis.removeEventListener(
        'voiceschanged',
        loadVoices
      );
    };
  }, []);

  useEffect(() => {
    if (!text.trim()) {
      setDetectedLanguage('');
      return;
    }

    const timer = setTimeout(() => {
      const detected = detectLanguage(text);

      if (detected) {
        setLanguage(detected);

        const languageNames = {
          'en-US': 'English',
          'ta-IN': 'Tamil',
          'hi-IN': 'Hindi',
        };

        setDetectedLanguage(languageNames[detected]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    if (languageVoices.length > 0) {
      const currentVoiceExists = languageVoices.some(
        (voice) => voice.name === selectedVoice
      );

      if (!currentVoiceExists) {
        setSelectedVoice(languageVoices[0].name);
      }
    } else {
      setSelectedVoice('');
    }
  }, [language, availableVoices, selectedVoice]);

  const handleClear = () => {
    setText('');
    setResponse(null);
    setError('');
    setDetectedLanguage('');

    window.speechSynthesis.cancel();
    setSpeechStatus('Stopped');
  };

  const speakText = () => {
    if (!text.trim()) {
      setError('Please enter some text first!');
      return;
    }

    if (!('speechSynthesis' in window)) {
      setError('Speech synthesis is not supported in this browser.');
      return;
    }

    const message = new SpeechSynthesisUtterance(text);

    const voice = availableVoices.find(
      (voice) => voice.name === selectedVoice
    );

    if (voice) {
      message.voice = voice;
    }

    message.lang = language;
    message.rate = rate;
    message.pitch = 1;

    message.onstart = () => {
      setSpeechStatus('Playing');
    };

    message.onend = () => {
      setSpeechStatus('Stopped');
    };

    message.onpause = () => {
      setSpeechStatus('Paused');
    };

    message.onresume = () => {
      setSpeechStatus('Playing');
    };

    message.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      setSpeechStatus('Stopped');
      setError(`Speech generation failed: ${event.error}`);
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(message);

    setSpeechStatus('Playing');
    setError('');
  };

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Please enter some text first!');
      return;
    }

    setLoading(true);
    setError('');
    setResponse(null);

    try {
      const result = await fetch(`${API_BASE_URL}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          language: language,
          voice: selectedVoice,
        }),
      });

      const data = await result.json();

      if (!result.ok) {
        throw new Error(
          data.message || 'Backend request failed!'
        );
      }

      setResponse(data);
      speakText();

    } catch (err) {
      console.error('Backend connection error:', err);

      setError(
        err.message || 'Unable to connect to the backend. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const pauseSpeech = () => {
    window.speechSynthesis.pause();
    setSpeechStatus('Paused');
  };

  const resumeSpeech = () => {
    window.speechSynthesis.resume();
    setSpeechStatus('Playing');
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setSpeechStatus('Stopped');
  };

  return (
    <div className="app-container">

      <header>
        <h1>Text to Speech</h1>
        <p>Convert your text into natural-sounding speech</p>
      </header>

      <main className="tts-container">

        <section className="input-section">
          <h2>Enter Your Text</h2>

          <textarea
            placeholder="Type or paste your text here..."
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setResponse(null);
              setError('');
            }}
            maxLength={5000}
          />

          <div className="text-info">
            <span>{wordCount} words</span>
            <span>{text.length} / 5000 characters</span>
          </div>

          {detectedLanguage && (
            <p className="detected-language">
              Detected Language: <strong>{detectedLanguage}</strong>
            </p>
          )}

          <button
            className="clear-button"
            onClick={handleClear}
            disabled={!text}
          >
            Clear Text
          </button>
        </section>

        <section className="settings-section">

          <div>
            <label htmlFor="language">
              Select Language
            </label>

            <select
              id="language"
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setResponse(null);
                setError('');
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
                setSelectedVoice(e.target.value);
                setResponse(null);
              }}
            >
              <option value="">
                {languageVoices.length > 0
                  ? 'Select a voice'
                  : 'No voices available for this language'}
              </option>

              {languageVoices.map((voice) => (
                <option
                  key={`${voice.name}-${voice.lang}`}
                  value={voice.name}
                >
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
          </div>

        </section>

        <p className="available-voices">
          Available voices: {availableVoices.length}
        </p>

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

        <div className="speech-controls">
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

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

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



      {/* CONTACT SECTION */}
      <section className="contact-section">
        <h2>Have Any Questions?</h2>

        <p>
          For queries, feedback or suggestions, feel free to contact me.
        </p>

        <a
          href="mailto:jayasurya5737@gmail.com?subject=Text%20to%20Speech%20Enquiry"
          className="contact-button"
        >
          ✉ Contact Me
        </a>

        <p className="contact-email">
          Email: jayasurya5737@gmail.com
        </p>
      </section>

      <footer>
        <p>Text-to-Speech Application | Java + React</p>
        <p>© {new Date().getFullYear()} All Rights Reserved.</p>
      </footer>

    </div>
  );
}

export default App;

import React, { useState } from "react";
import axios from "axios";
import "./App.css";

export default function App() {
  const [word, setWord] = useState("");
  const [results, setResults] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function search(event) {
    event.preventDefault();

    const keyword = word.trim();
    if (!keyword) return;

    setLoading(true);
    setError("");
    setResults(null);
    setPhotos([]);

    try {
      const response = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(keyword)}`
      );

      setResults(response.data);
    } catch {
      setError("Word not found. Please try another word.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        "https://commons.wikimedia.org/w/api.php",
        {
          params: {
            action: "query",
            generator: "search",
            gsrsearch: `${keyword} filetype:bitmap`,
            gsrnamespace: 6,
            gsrlimit: 9,
            prop: "imageinfo",
            iiprop: "url",
            iiurlwidth: 500,
            format: "json",
            origin: "*",
          },
        }
      );

      const pages = Object.values(
        response.data.query?.pages || {}
      );

      setPhotos(
        pages.filter((page) => page.imageinfo?.[0]?.thumburl)
      );
    } catch {
      setPhotos([]);
    }

    setLoading(false);
  }

  function pronounce() {
    if ("speechSynthesis" in window && results) {
      const speech = new SpeechSynthesisUtterance(
        results[0].word
      );
      speech.lang = "en-GB";
      speech.rate = 0.85;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(speech);
    }
  }

  const phonetic = results
    ? results.find((entry) => entry.phonetic)?.phonetic ||
      results
        .flatMap((entry) => entry.phonetics || [])
        .find((item) => item.text)?.text
    : "";

  return (
    <div className="App">
      <header>
        <span className="brand">THE ENGLISH EDITION</span>
        <h1>Dictionary.</h1>
        <p>Discover the meaning behind every word.</p>
      </header>

      <main>
        <form onSubmit={search}>
          <input
            type="search"
            placeholder="Search for a word..."
            value={word}
            onChange={(event) => setWord(event.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            Search
          </button>
        </form>

        <p className="suggestions">
          Try: sunset, ocean, blossom, serendipity
        </p>

        {loading && <p>Searching...</p>}
        {error && <p className="error">{error}</p>}

        {results && (
          <section className="Results">
            <h2>{results[0].word}</h2>

            <div className="pronunciation">
              <button
                className="listen-button"
                onClick={pronounce}
              >
                ♫ Listen
              </button>
              <span className="phonetic">
                {phonetic}
              </span>
            </div>

            {results.flatMap((entry) => entry.meanings)
              .map((meaning, index) => {
                const synonyms = [
                  ...new Set([
                    ...(meaning.synonyms || []),
                    ...meaning.definitions.flatMap(
                      (item) => item.synonyms || []
                    ),
                  ]),
                ].slice(0, 15);

                return (
                  <div className="Meaning" key={index}>
                    <h3>{meaning.partOfSpeech}</h3>

                    {meaning.definitions.map((item, i) => (
                      <div className="Definition" key={i}>
                        <p>{i + 1}. {item.definition}</p>

                        {item.example && (
                          <em>"{item.example}"</em>
                        )}
                      </div>
                    ))}

                    {synonyms.length > 0 && (
                      <div className="Synonyms">
                        <h4>Synonyms</h4>

                        <div className="synonym-list">
                          {synonyms.map((synonym) => (
                            <span
                              className="synonym"
                              key={synonym}
                            >
                              {synonym}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

            {photos.length > 0 && (
              <section className="Photos">
                <h3>Visual inspiration</h3>

                <div className="photo-grid">
                  {photos.map((photo) => (
                    <a
                      key={photo.pageid}
                      href={photo.imageinfo[0].descriptionurl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={photo.imageinfo[0].thumburl}
                        alt={photo.title.replace("File:", "")}
                        loading="lazy"
                      />
                    </a>
                  ))}
                </div>

                <small>
                  Images from Wikimedia Commons.
                  Click for source and licensing details.
                </small>
              </section>
            )}
          </section>
        )}
      </main>

      <footer>
        Coded by Alexandra Kudinova ·{" "}
        <a
          href="https://github.com/alxskdnv-cyber/react-dictionary-app"
          target="_blank"
          rel="noreferrer"
        >
          Open source on GitHub
        </a>
      </footer>
    </div>
  );
}


import React, { useState } from "react";
import axios from "axios";
import "./App.css";

export default function App() {
  const [word, setWord] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function search(event) {
    event.preventDefault();

    if (!word.trim()) return;

    setLoading(true);
    setError("");
    setResults(null);

    let apiUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`;

    axios
      .get(apiUrl)
      .then((response) => {
        setResults(response.data[0]);
        setLoading(false);
      })
      .catch(() => {
        setError("Word not found. Please try another word.");
        setLoading(false);
      });
  }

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
          <button type="submit">Search</button>
        </form>

        <p className="suggestions">
          Try: serendipity, resilience, ambition
        </p>

        {loading && <p>Searching...</p>}
        {error && <p className="error">{error}</p>}

        {results && (
          <section className="Results">
            <h2>{results.word}</h2>

            <div className="phonetic">
              {results.phonetic}
            </div>

            {results.meanings.map((meaning, index) => (
              <div className="Meaning" key={index}>
                <h3>{meaning.partOfSpeech}</h3>

                {meaning.definitions.map((item, index) => (
                  <div className="Definition" key={index}>
                    <p>{index + 1}. {item.definition}</p>

                    {item.example && (
                      <em>"{item.example}"</em>
                    )}
                  </div>
                ))}
              </div>
            ))}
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

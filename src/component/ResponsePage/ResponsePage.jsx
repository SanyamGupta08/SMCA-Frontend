import React, { useState, useEffect } from "react";
import "./ResponsePage.css";

export default function ResponsePage({ file, type }) {
  const [response, setResponse] = useState(null);
  const [selectedKey, setSelectedKey] = useState("");
  const [loading, setLoading] = useState(false);

  console.log("file uploaded ", file);

  // Utility: Convert file → base64
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(",")[1]); // remove "data:...base64,"
      reader.onerror = (error) => reject(error);
    });

  useEffect(() => {
    if (!file) {
      setResponse(null);
      return;
    }

    const fetchAnalysis = async () => {
      setLoading(true);
      setResponse(null);

      try {
        const base64 = await fileToBase64(file);

        const url =
          type === "pdf"
            ? "https://smca-backend-lwey.onrender.com/api/v1/analyze-pdf"
            : "https://smca-backend-lwey.onrender.com/api/v1/analyze-image";

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            base64,
            mimeType: file.type,
          }),
        });

        const data = await res.json();

        setResponse(data);

        const keys = Object.keys(data);
        if (keys.length > 0) setSelectedKey(keys[0]);
      } catch (err) {
        console.error("Error fetching analysis:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [file, type]);

  // Capitalize all words in a string
  const capitalizeWords = (str) => {
    return str
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")
      .trim();
  };

  // Render
  if (!file) return <p>No file uploaded yet</p>;
  if (loading) return <p>Analyzing file...</p>;
  if (!response) return <p>No analysis available</p>;

  const keys = Object.keys(response);
  const value = response[selectedKey];

  return (
    <div className='response-page'>
      <div className='dropdowns'>
        <select
          value={selectedKey}
          onChange={(e) => setSelectedKey(e.target.value)}
        >
          {keys.map((key) => (
            <option key={key} value={key}>
              {capitalizeWords(key)}
            </option>
          ))}
        </select>
      </div>

      <div className='response-content'>
        <h3>{capitalizeWords(selectedKey)}</h3>
        <p>{Array.isArray(value) ? value.join(", ") : value.toString()}</p>
      </div>
    </div>
  );
}

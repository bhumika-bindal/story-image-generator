import React from "react";

// Options that match your Django backend
const genreOptions = [
  { value: "fantasy", label: "Fantasy" },
  { value: "sci-fi", label: "Science Fiction" },
  { value: "mystery", label: "Mystery" },
  { value: "adventure", label: "Adventure" },
  { value: "comedy", label: "Comedy" },
  { value: "drama", label: "Drama" }
];

const toneOptions = [
  { value: "lighthearted", label: "Lighthearted" },
  { value: "dark", label: "Dark" },
  { value: "epic", label: "Epic" },
  { value: "romantic", label: "Romantic" },
  { value: "suspenseful", label: "Suspenseful" }
];

const audienceOptions = [
  { value: "kids", label: "Kids (5-12)" },
  { value: "teens", label: "Teens (13-17)" },
  { value: "adults", label: "Adults (18+)" }
];

export default function SettingsPanel({ settings, onChange, onClose }) {
  const handleChange = (key, value) => {
    onChange({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="settings-panel">
      <div className="settings-header">
        <h3>Story Settings</h3>
        <button className="settings-close" onClick={onClose}>×</button>
      </div>
      
      <div className="settings-group">
        <label>Genre</label>
        <select 
          value={settings.genre} 
          onChange={(e) => handleChange("genre", e.target.value)}
        >
          {genreOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="settings-group">
        <label>Tone</label>
        <select 
          value={settings.tone} 
          onChange={(e) => handleChange("tone", e.target.value)}
        >
          {toneOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="settings-group">
        <label>Audience</label>
        <select 
          value={settings.audience} 
          onChange={(e) => handleChange("audience", e.target.value)}
        >
          {audienceOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="settings-footer">
        <button className="settings-apply" onClick={onClose}>
          Apply Settings
        </button>
      </div>
    </div>
  );
}

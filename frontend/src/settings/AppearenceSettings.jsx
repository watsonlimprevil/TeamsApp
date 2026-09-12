import { useState, useEffect } from "react";

export default function AppearanceSettings() {
  // Theme
  const [theme, setTheme] = useState("light");

  // Accent color
  const presetColors = ["#4f46e5", "#3b82f6", "#10b981", "#f97316", "#ec4899"];
  const [accentColor, setAccentColor] = useState("#4f46e5");

  // Background style
  const [backgroundStyle, setBackgroundStyle] = useState("solid");

  // UI density
  const [density, setDensity] = useState("comfortable");

  // Load saved settings
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const savedAccent = localStorage.getItem("accentColor");
    const savedBg = localStorage.getItem("backgroundStyle");
    const savedDensity = localStorage.getItem("density");

    if (savedTheme) setTheme(savedTheme);
    if (savedAccent) setAccentColor(savedAccent);
    if (savedBg) setBackgroundStyle(savedBg);
    if (savedDensity) setDensity(savedDensity);
  }, []);

  // Save settings
  function saveSettings() {
    localStorage.setItem("theme", theme);
    localStorage.setItem("accentColor", accentColor);
    localStorage.setItem("backgroundStyle", backgroundStyle);
    localStorage.setItem("density", density);

    console.log("Appearance settings saved");
  }

  return (
    <div className="settings-panel">
      <h2>Appearance Settings</h2>

      {/* Theme */}
      <section>
        <h3>Theme</h3>
        <select value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="system">System</option>
        </select>
      </section>

      {/* Accent Color */}
      <section>
        <h3>Accent Color</h3>

        <div className="accent-presets">
          {presetColors.map((color) => (
            <button
              key={color}
              style={{
                backgroundColor: color,
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                border: accentColor === color ? "3px solid black" : "none",
              }}
              onClick={() => setAccentColor(color)}
            />
          ))}
        </div>

        <label>
          Custom Color
          <input
            type="color"
            value={accentColor}
            onChange={(e) => setAccentColor(e.target.value)}
          />
        </label>
      </section>

      {/* Background Style */}
      <section>
        <h3>Background Style</h3>

        <select
          value={backgroundStyle}
          onChange={(e) => setBackgroundStyle(e.target.value)}
        >
          <option value="solid">Solid</option>
          <option value="gradient">Gradient</option>
          <option value="image">Image</option>
        </select>

        {backgroundStyle === "image" && (
          <input
            type="text"
            placeholder="Image URL"
            onChange={(e) =>
              localStorage.setItem("backgroundImage", e.target.value)
            }
          />
        )}
      </section>

      {/* UI Density */}
      <section>
        <h3>UI Density</h3>
        <select value={density} onChange={(e) => setDensity(e.target.value)}>
          <option value="comfortable">Comfortable</option>
          <option value="compact">Compact</option>
        </select>
      </section>

      {/* Save Button */}
      <button onClick={saveSettings}>Save Appearance</button>
    </div>
  );
}

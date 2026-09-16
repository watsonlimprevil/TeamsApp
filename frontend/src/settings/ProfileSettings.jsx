import { useState, useEffect } from "react";
import api from "../api/axios.js"; // adjust path if needed

export default function ProfileSettings() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  // Fetch user profile on mount
  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await api.get("/api/user/me");
        const data = res.data;

        setDisplayName(data.name || "");
        setEmail(data.email || "");
        setAvatarUrl(data.avatarUrl || "");
      } catch (err) {
        console.error("Failed to load profile:", err);
        alert("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  async function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);
    setUploading(true);
    try {
      const res = await api.post("/api/user/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAvatarUrl(res.data.url);
      alert("Avatar updated");
    } catch (err) {
      console.error(err);
      alert("Failed to upload avatar");
    } finally {
      setUploading(false);
    }
  }
  // Save profile changes
  async function handleSave() {
    setSaving(true);
    try {
      await api.put("/api/user/update", {
        name: displayName,
        email,
        avatarUrl,
      });

      alert("Profile updated successfully.");
    } catch (err) {
      console.error("Failed to update profile:", err);
      alert("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading profile...</p>;

  return (
    <div className="settings-panel">
      <div>
        <button onClick={() => window.history.back()}>❌</button>
      </div>
      <div>
        <h2>Profile</h2>
        <section>
          <h3>Profile Photo</h3>
          <img
            src={avatarUrl || "/default-avatar.png"}
            alt="Avatar"
            className="avatar-preview"
          />

          <input type="file" accept="image/*" onChange={handleAvatarUpload} />
          {uploading && <p>Uploading...</p>}
        </section>
      </div>
      <h2>Profile Settings</h2>

      {/* Avatar */}
      <div className="profile-avatar">
        <img src={avatarUrl} alt="Avatar" className="avatar-preview" />
        <input
          type="text"
          placeholder="Avatar URL"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
        />
      </div>

      {/* Display Name */}
      <label>
        Display Name
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
      </label>

      {/* Email */}
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      {/* Save Button */}
      <button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}

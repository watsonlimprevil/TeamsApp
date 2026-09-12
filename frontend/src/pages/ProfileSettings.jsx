import { useState, useEffect } from "react";

export default function ProfileSettings() {
  // Local state for editable fields
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch user profile on mount (placeholder)
  useEffect(() => {
    async function fetchProfile() {
      try {
        // TODO: Replace with your backend call
        // const res = await fetch("/api/user/profile");
        // const data = await res.json();

        // Mock data for now
        const data = {
          displayName: "Watson",
          email: "watson@example.com",
          avatarUrl: "https://i.pravatar.cc/150?img=3",
        };

        setDisplayName(data.displayName);
        setEmail(data.email);
        setAvatarUrl(data.avatarUrl);
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  // Save profile changes
  async function handleSave() {
    setSaving(true);
    try {
      // TODO: Replace with backend call
      // await fetch("/api/user/profile", {
      //   method: "PUT",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ displayName, email, avatarUrl }),
      // });

      console.log("Saved:", { displayName, email, avatarUrl });
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading profile...</p>;

  return (
    <div className="settings-panel">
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

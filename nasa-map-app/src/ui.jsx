import React, { useState } from 'react';

export default function EarthdataLanding({ onSuccess }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [date, setDate] = useState("");
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/nasa_download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, date })
            });
            const data = await res.json();
            setLoading(false);
            if (data.error) {
                alert("Error: " + data.error);
                return;
            }
            window.open(data.overlayUrl);
            window.open(data.ncUrl);
            if (onSuccess) onSuccess();
        } catch (e) {
            setLoading(false);
            alert("Network or server error.");
        }
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center"
        }}>
            <div style={{
                background: "rgba(255,255,255,0.95)",
                borderRadius: 18,
                boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
                padding: "40px 36px",
                maxWidth: 400,
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center"
            }}>
                <div style={{ marginBottom: 24, textAlign: "center" }}>
                    <span style={{
                        fontSize: 48,
                        display: "block",
                        marginBottom: 8
                    }}>👁️‍🗨️</span>
                    <h2 style={{
                        fontWeight: 800,
                        fontSize: 28,
                        margin: 0,
                        color: "#2d3a4a",
                        letterSpacing: 1
                    }}>Embiggen Your Eyes</h2>
                    <div style={{
                        color: "#5a6b7b",
                        fontSize: 15,
                        marginTop: 8
                    }}>
                        Visualize NASA Earthdata Aerosol Maps
                    </div>
                </div>
                <a
                    href="https://urs.earthdata.nasa.gov/users/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ width: "100%", marginBottom: 18, textDecoration: "none" }}
                >
                    <button style={{
                        width: "100%",
                        padding: "10px 0",
                        borderRadius: 8,
                        border: "none",
                        background: "linear-gradient(90deg, #4f8cff 0%, #38e8ff 100%)",
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: 16,
                        cursor: "pointer",
                        boxShadow: "0 2px 8px rgba(79,140,255,0.10)"
                    }}>
                        <span role="img" aria-label="user" style={{ marginRight: 8 }}>🆕</span>
                        Create Earthdata Account
                    </button>
                </a>
                <div style={{ width: "100%", marginBottom: 18 }}>
                    <label style={{
                        display: "block",
                        marginBottom: 8,
                        color: "#2d3a4a",
                        fontWeight: 600,
                        fontSize: 15
                    }}>
                        <span role="img" aria-label="user" style={{ marginRight: 6 }}>👤</span>
                        Username
                    </label>
                    <input
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        placeholder="Earthdata Username"
                        style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: 7,
                            border: "1px solid #bcd0ee",
                            fontSize: 15,
                            marginBottom: 14
                        }}
                        autoFocus
                    />
                    <label style={{
                        display: "block",
                        marginBottom: 8,
                        color: "#2d3a4a",
                        fontWeight: 600,
                        fontSize: 15
                    }}>
                        <span role="img" aria-label="lock" style={{ marginRight: 6 }}>🔒</span>
                        Password
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Earthdata Password"
                        style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: 7,
                            border: "1px solid #bcd0ee",
                            fontSize: 15,
                            marginBottom: 14
                        }}
                    />
                    <label style={{
                        display: "block",
                        marginBottom: 8,
                        color: "#2d3a4a",
                        fontWeight: 600,
                        fontSize: 15
                    }}>
                        <span role="img" aria-label="calendar" style={{ marginRight: 6 }}>📅</span>
                        Date
                    </label>
                    <input
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        placeholder="Date"
                        style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: 7,
                            border: "1px solid #bcd0ee",
                            fontSize: 15,
                            marginBottom: 18
                        }}
                    />
                </div>
                <button
                    onClick={handleDownload}
                    disabled={!username || !password || !date || loading}
                    style={{
                        width: "100%",
                        padding: "12px 0",
                        borderRadius: 8,
                        border: "none",
                        background: (!username || !password || !date || loading)
                            ? "linear-gradient(90deg, #bcd0ee 0%, #d6f0ff 100%)"
                            : "linear-gradient(90deg, #4f8cff 0%, #38e8ff 100%)",
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: 17,
                        cursor: (!username || !password || !date || loading) ? "not-allowed" : "pointer",
                        boxShadow: "0 2px 8px rgba(79,140,255,0.10)",
                        transition: "background 0.2s"
                    }}
                >
                    {loading ? "Downloading..." : "Download and Visualize"}
                </button>
            </div>
            <div style={{
                marginTop: 32,
                color: "#7a8ca3",
                fontSize: 14,
                textAlign: "center",
                maxWidth: 400
            }}>
                <span role="img" aria-label="info">ℹ️</span> 
                Your credentials are used only to access NASA Earthdata and are never stored.
            </div>
        </div>
    );
}

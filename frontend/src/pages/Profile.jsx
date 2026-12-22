
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Profile.css";

function Profile() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please login first.");
                }

                const response = await fetch("http://localhost:5000/profile", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch profile");
                }

                setUser(data.user);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return <h2>Loading Profile...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    return (
        <div className="profile-container">

            <header className="profile-header">
                <div>
                    <h1>My Profile</h1>
                    <p>Manage and view your account information.</p>
                </div>

                <Link to="/dashboard" className="profile-back">
                    ← Dashboard
                </Link>
            </header>

            <div className="profile-card">

                <div className="profile-avatar">
                    {user.name.charAt(0).toUpperCase()}
                </div>

                <h2>{user.name}</h2>
                <p className="profile-email">{user.email}</p>

                <div className="profile-details">

                    <div className="profile-detail">
                        <span>Full Name</span>
                        <strong>{user.name}</strong>
                    </div>

                    <div className="profile-detail">
                        <span>Email Address</span>
                        <strong>{user.email}</strong>
                    </div>

                    <div className="profile-detail">
                        <span>Account Created</span>
                        <strong>
                            {new Date(user.createdAt).toLocaleDateString()}
                        </strong>
                    </div>

                </div>

            </div>

        </div>
    );
}

export default Profile;

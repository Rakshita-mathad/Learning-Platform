import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Profile() {
    const [stats, setStats] = useState({});
    const [coursesInProgress, setCoursesInProgress] = useState([]);
    const [completedCourses, setCompletedCourses] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('learning');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch stats
                const statsData = await api.get('/stats');

                setStats(statsData.stats || {});
                setCoursesInProgress(statsData.coursesInProgress || []);
                setCompletedCourses(statsData.completedCourses || []);

                // Fetch bookmarks separately
                try {
                    const bookmarksData = await api.get('/bookmarks');
                    console.log('Bookmarks raw:', bookmarksData);
                    setBookmarks(Array.isArray(bookmarksData) ? bookmarksData : []);
                } catch (e) {
                    console.log('No bookmarks found:', e.message);
                    setBookmarks([]);
                }
            } catch (err) {
                setError(err.message);
                if (err.message.includes('Session expired') || err.message.includes('No token')) {
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [navigate]);

    const handleLogout = () => {
        api.logout();
        navigate('/login');
    };

    const removeBookmark = async (courseId) => {
        try {
            await api.delete(`/bookmarks/${courseId}`);
            setBookmarks(bookmarks.filter(b => b._id !== courseId));
            if (stats) {
                setStats({
                    ...stats,
                    bookmarksCount: (stats.bookmarksCount || 1) - 1
                });
            }
        } catch (err) {
            console.error('Error removing bookmark:', err);
        }
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        for (let i = 0; i < 5; i++) {
            stars.push(
                <span key={i} style={{ opacity: i < fullStars ? 1 : 0.3 }}>⭐</span>
            );
        }
        return stars;
    };

    const formatTime = (minutes) => {
        if (!minutes || minutes < 60) return `${minutes || 0}m`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    };

    const parseDuration = (durationStr) => {
        if (!durationStr) return 90;
        const match = durationStr.match(/(\d+)h\s*(\d+)?m?/);
        if (match) {
            const hours = parseInt(match[1]) || 0;
            const mins = parseInt(match[2]) || 0;
            return hours * 60 + mins;
        }
        return 90;
    };

    if (loading) {
        return (
            <>
                <nav className="navbar">
                    <Link to="/dashboard" className="navbar-brand">✨ Learning Platform</Link>
                </nav>
                <div className="loading">
                    <div className="spinner"></div>
                </div>
            </>
        );
    }

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    return (
        <>
            <nav className="navbar">
                <Link to="/dashboard" className="navbar-brand">✨ Learning Platform</Link>
                <div className="navbar-links">
                    <Link to="/dashboard">📚 Courses</Link>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            <div className="dashboard-container">
                {/* Profile Header */}
                <div className="profile-header">
                    <div className="profile-avatar">
                        {user.name?.charAt(0) || 'U'}
                    </div>
                    <div className="profile-info">
                        <h1>👋 {user.name || 'Learner'}</h1>
                        <p>{user.email}</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">📚</div>
                        <div className="stat-value">{stats.totalCourses || 0}</div>
                        <div className="stat-label">Total Courses</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">✅</div>
                        <div className="stat-value">{stats.completedCourses || 0}</div>
                        <div className="stat-label">Completed</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📺</div>
                        <div className="stat-value">{stats.inProgressCourses || 0}</div>
                        <div className="stat-label">In Progress</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">❤️</div>
                        <div className="stat-value">{stats.bookmarksCount || 0}</div>
                        <div className="stat-label">Bookmarks</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">⏱️</div>
                        <div className="stat-value">{formatTime(stats.totalWatchTime)}</div>
                        <div className="stat-label">Watch Time</div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="tabs-container">
                    <button
                        className={`tab-btn ${activeTab === 'learning' ? 'active' : ''}`}
                        onClick={() => setActiveTab('learning')}
                    >
                        📖 My Learning ({coursesInProgress.length})
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
                        onClick={() => setActiveTab('completed')}
                    >
                        🏆 Completed ({completedCourses.length})
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'bookmarks' ? 'active' : ''}`}
                        onClick={() => setActiveTab('bookmarks')}
                    >
                        ❤️ Bookmarks ({bookmarks.length})
                    </button>
                </div>

                {/* Tab Content */}
                {error && <div className="error-message">{error}</div>}

                {activeTab === 'learning' && (
                    <div className="courses-grid">
                        {coursesInProgress.length > 0 ? (
                            coursesInProgress.map((course) => {
                                const progressPercent = course.progress?.watchedTime && course.duration
                                    ? Math.round((course.progress.watchedTime / parseDuration(course.duration)) * 100)
                                    : 0;

                                return (
                                    <div key={course._id} className="course-card">
                                        <div className="thumbnail-wrapper">
                                            <img src={course.thumbnail} alt={course.title} className="course-thumbnail" />
                                        </div>
                                        <div className="course-info">
                                            <span className="course-category">{course.category}</span>
                                            <h3>{course.title}</h3>
                                            <div className="progress-bar" style={{ marginTop: '10px' }}>
                                                <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
                                            </div>
                                            <p style={{ marginTop: '5px', fontSize: '0.85rem' }}>{progressPercent}% complete</p>
                                            <Link to={`/course/${course._id}`} className="course-link">Continue →</Link>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="no-courses">
                                <div className="no-courses-icon">📖</div>
                                <p>No courses in progress. Start learning today!</p>
                                <Link to="/dashboard" className="btn" style={{ marginTop: '20px', display: 'inline-block', width: 'auto', padding: '12px 30px' }}>
                                    Browse Courses
                                </Link>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'completed' && (
                    <div className="courses-grid">
                        {completedCourses.length > 0 ? (
                            completedCourses.map((course) => (
                                <div key={course._id} className="course-card">
                                    <div className="thumbnail-wrapper">
                                        <span className="featured-badge" style={{ background: 'linear-gradient(135deg, #00d9a5 0%, #00b894 100%)' }}>🏆 Completed</span>
                                        <img src={course.thumbnail} alt={course.title} className="course-thumbnail" />
                                    </div>
                                    <div className="course-info">
                                        <span className="course-category">{course.category}</span>
                                        <h3>{course.title}</h3>
                                        <div className="course-stats">
                                            <div className="rating">{renderStars(course.rating)}</div>
                                        </div>
                                        <Link to={`/course/${course._id}`} className="course-link">View Certificate →</Link>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-courses">
                                <div className="no-courses-icon">🏆</div>
                                <p>No completed courses yet. Keep learning!</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'bookmarks' && (
                    <div className="courses-grid">
                        {bookmarks.length > 0 ? (
                            bookmarks.map((course) => (
                                <div key={course._id} className="course-card">
                                    <div className="thumbnail-wrapper">
                                        <span className="featured-badge">❤️ Saved</span>
                                        <img src={course.thumbnail} alt={course.title} className="course-thumbnail" />
                                    </div>
                                    <div className="course-info">
                                        <span className="course-category">{course.category}</span>
                                        <h3>{course.title}</h3>
                                        <p>{course.description}</p>
                                        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                            <Link to={`/course/${course._id}`} className="course-link">Start →</Link>
                                            <button
                                                onClick={() => removeBookmark(course._id)}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    color: '#ff6b6b',
                                                    cursor: 'pointer',
                                                    fontSize: '0.9rem'
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-courses">
                                <div className="no-courses-icon">❤️</div>
                                <p>No bookmarked courses yet!</p>
                                <Link to="/dashboard" className="btn" style={{ marginTop: '20px', display: 'inline-block', width: 'auto', padding: '12px 30px' }}>
                                    Browse Courses
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

export default Profile;

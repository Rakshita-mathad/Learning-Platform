import { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

function CourseDetails() {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const videoRef = useRef(null);
    const saveIntervalRef = useRef(null);
    const navigate = useNavigate();

    // Fetch course and progress data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const courseData = await api.get(`/courses/${id}`);
                setCourse(courseData);

                const progressData = await api.get(`/progress/${id}`);
                setProgress(progressData.watchedTime || 0);
                setIsCompleted(progressData.completed || false);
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
    }, [id, navigate]);

    useEffect(() => {
        if (videoRef.current && course && progress > 0) {
            videoRef.current.currentTime = progress;
        }
    }, [course, progress]);

    useEffect(() => {
        if (isPlaying && course) {
            saveIntervalRef.current = setInterval(() => {
                if (videoRef.current) {
                    saveProgress(videoRef.current.currentTime);
                }
            }, 10000);
        }

        return () => {
            if (saveIntervalRef.current) {
                clearInterval(saveIntervalRef.current);
            }
        };
    }, [isPlaying, course]);

    const saveProgress = async (watchedTime) => {
        if (!course) return;

        try {
            const completed = duration > 0 && watchedTime >= duration * 0.9;

            const data = await api.post('/progress/save', {
                courseId: course._id,
                watchedTime,
                completed
            });

            setIsCompleted(data.completed || false);
        } catch (err) {
            console.error('Error saving progress:', err);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
            if (progress > 0) {
                videoRef.current.currentTime = progress;
            }
        }
    };

    const handlePlay = () => setIsPlaying(true);

    const handlePause = () => {
        setIsPlaying(false);
        if (videoRef.current) {
            saveProgress(videoRef.current.currentTime);
        }
    };

    const handleEnded = () => {
        setIsPlaying(false);
        if (videoRef.current) {
            saveProgress(videoRef.current.duration, true);
            setIsCompleted(true);
        }
    };

    const handleLogout = () => {
        if (videoRef.current) {
            saveProgress(videoRef.current.currentTime);
        }
        api.logout();
        navigate('/login');
    };

    const downloadCertificate = async () => {
        if (!course) return;

        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/certificate/${course._id}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const data = await response.json();
                alert(data.message || 'Failed to download certificate');
                return;
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `certificate-${course.title.replace(/\s+/g, '-')}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (err) {
            console.error('Error downloading certificate:', err);
            alert('Failed to download certificate');
        }
    };

    const getProgressPercentage = () => {
        if (!duration || duration === 0) return 0;
        const currentTime = videoRef.current ? videoRef.current.currentTime : progress;
        return (currentTime / duration) * 100;
    };

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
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

    if (error) {
        return (
            <>
                <nav className="navbar">
                    <Link to="/dashboard" className="navbar-brand">✨ Learning Platform</Link>
                    <div className="navbar-links">
                        <Link to="/dashboard">← Back to Courses</Link>
                        <button onClick={handleLogout}>Logout</button>
                    </div>
                </nav>
                <div className="dashboard-container">
                    <div className="error-message">{error}</div>
                    <Link to="/dashboard" className="btn">Back to Courses</Link>
                </div>
            </>
        );
    }

    return (
        <>
            <nav className="navbar">
                <Link to="/dashboard" className="navbar-brand">✨ Learning Platform</Link>
                <div className="navbar-links">
                    <Link to="/dashboard">← Back to Courses</Link>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            <div className="course-details-container">
                <div className="video-player-wrapper">
                    <video
                        ref={videoRef}
                        controls
                        className="video-player"
                        poster={course.thumbnail}
                        onLoadedMetadata={handleLoadedMetadata}
                        onPlay={handlePlay}
                        onPause={handlePause}
                        onEnded={handleEnded}
                    >
                        <source src={course.videoUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                </div>

                <div className="progress-bar-container">
                    <div className="progress-label">
                        <span>📺 Your Progress</span>
                        <span>
                            {formatTime(videoRef.current?.currentTime || progress)} / {formatTime(duration)}
                        </span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${getProgressPercentage()}%` }}
                        ></div>
                    </div>
                    <div className="progress-percentage">
                        🎯 {Math.round(getProgressPercentage())}% complete
                        {isCompleted && <span className="completed-badge">🏆 Completed!</span>}
                    </div>
                </div>

                <div className="course-details-content">
                    <span className="course-category">{course.category}</span>

                    <h1>{course.title}</h1>

                    <div className="course-stats" style={{ marginBottom: '20px' }}>
                        <div className="rating" style={{ marginRight: '20px' }}>
                            {renderStars(course.rating || 0)}
                            <span className="rating-count"> ({course.totalRatings || 0} ratings)</span>
                        </div>
                        <div className="stat-item" style={{ marginRight: '20px' }}>
                            <span>⏱️</span>
                            <span>{course.duration || '1h 30m'}</span>
                        </div>
                        <div className="stat-item" style={{ marginRight: '20px' }}>
                            <span>📖</span>
                            <span>{course.lessonsCount || 10} lessons</span>
                        </div>
                        <span className={`level-badge ${course.level?.toLowerCase()}`}>
                            {course.level || 'Beginner'}
                        </span>
                    </div>

                    <div className="course-instructor" style={{ marginBottom: '20px' }}>
                        <span className="instructor-avatar" style={{ width: '45px', height: '45px', fontSize: '1.2rem' }}>
                            {course.instructor?.charAt(0) || 'I'}
                        </span>
                        <div>
                            <div style={{ fontWeight: '600', color: '#fff' }}>👨‍🏫 {course.instructor || 'Expert Instructor'}</div>
                            <div style={{ fontSize: '0.85rem', color: '#6c6c8a' }}>Instructor</div>
                        </div>
                    </div>

                    <p className="course-description">{course.description}</p>

                    {isCompleted && (
                        <div style={{ marginTop: '20px' }}>
                            <button onClick={downloadCertificate} className="btn certificate-btn">
                                🎓 Download Certificate
                            </button>
                        </div>
                    )}

                    <Link to="/dashboard" className="btn back-btn">
                        ← Back to Courses
                    </Link>
                </div>
            </div>
        </>
    );
}

export default CourseDetails;

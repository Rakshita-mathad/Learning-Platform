import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Dashboard() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedLevel, setSelectedLevel] = useState('All');
    const [bookmarks, setBookmarks] = useState([]);
    const navigate = useNavigate();

    const categories = ['All', 'Programming', 'Design', 'Business', 'Marketing', 'Data Science', 'Mobile Dev', 'DevOps', 'Language'];
    const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                setLoading(true);
                let url = '/courses';
                const params = new URLSearchParams();

                if (searchQuery) params.append('q', searchQuery);
                if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);
                if (selectedLevel && selectedLevel !== 'All') params.append('level', selectedLevel);

                if (params.toString()) url += `?${params.toString()}`;

                const coursesData = await api.get(url);
                setCourses(coursesData || []);

                // Fetch bookmarks
                try {
                    const bookmarksData = await api.get('/bookmarks');
                    console.log('Bookmarks:', bookmarksData);
                    setBookmarks(Array.isArray(bookmarksData) ? bookmarksData.map(b => b._id) : []);
                } catch (e) {
                    console.log('No bookmarks:', e.message);
                    setBookmarks([]);
                }
            } catch (err) {
                setError(err.message);
                setCourses([]);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(() => {
            fetchCourses();
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [searchQuery, selectedCategory, selectedLevel]);

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const handleCategoryChange = (category) => {
        setSelectedCategory(category);
    };

    const handleLevelChange = (level) => {
        setSelectedLevel(level);
    };

    const handleLogout = () => {
        api.logout();
        navigate('/login');
    };

    const toggleBookmark = async (courseId, e) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            if (bookmarks.includes(courseId)) {
                await api.delete(`/bookmarks/${courseId}`);
                setBookmarks(bookmarks.filter(id => id !== courseId));
            } else {
                await api.post('/bookmarks', { courseId });
                setBookmarks([...bookmarks, courseId]);
            }
        } catch (err) {
            console.error('Bookmark error:', err);
        }
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        for (let i = 0; i < 5; i++) {
            stars.push(<span key={i} style={{ opacity: i < fullStars ? 1 : 0.3 }}>⭐</span>);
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

    return (
        <>
            <nav className="navbar">
                <Link to="/dashboard" className="navbar-brand">✨ Learning Platform</Link>
                <div className="navbar-links">
                    <Link to="/profile">👤 Profile</Link>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            <div className="dashboard-container">
                <div className="dashboard-header">
                    <h1>🚀 Explore Courses</h1>
                    <p>Start your learning journey with our amazing courses</p>

                    <div className="search-container">
                        <input
                            type="text"
                            placeholder="Search courses..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                            className="search-input"
                        />
                    </div>
                </div>

                {/* Category Pills */}
                <div className="categories-container">
                    {categories.map((category) => (
                        <button
                            key={category}
                            className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
                            onClick={() => handleCategoryChange(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Level Filter */}
                <div className="level-filter-container" style={{ marginBottom: '20px' }}>
                    <span style={{ marginRight: '10px', color: '#fff' }}>🎯 Level:</span>
                    {levels.map((level) => (
                        <button
                            key={level}
                            className={`category-pill ${selectedLevel === level ? 'active' : ''}`}
                            onClick={() => handleLevelChange(level)}
                            style={{ marginRight: '8px' }}
                        >
                            {level}
                        </button>
                    ))}
                </div>

                {error && <div className="error-message">{error}</div>}

                {courses.length === 0 ? (
                    <div className="no-courses">
                        <div className="no-courses-icon">📚</div>
                        <p>{searchQuery || selectedCategory !== 'All'
                            ? 'No courses found matching your criteria.'
                            : 'No courses available yet. Check back later!'}</p>
                    </div>
                ) : (
                    <div className="courses-grid">
                        {courses.map((course, index) => (
                            <div key={course._id} className="course-card" style={{ animationDelay: `${index * 0.05}s` }}>
                                <div className="thumbnail-wrapper">
                                    {course.isFeatured && (
                                        <span className="featured-badge">⭐ Featured</span>
                                    )}
                                    <button
                                        className="bookmark-btn"
                                        onClick={(e) => toggleBookmark(course._id, e)}
                                        title={bookmarks.includes(course._id) ? 'Remove bookmark' : 'Add bookmark'}
                                    >
                                        {bookmarks.includes(course._id) ? '❤️' : '🤍'}
                                    </button>
                                    <img
                                        src={course.thumbnail}
                                        alt={course.title}
                                        className="course-thumbnail"
                                    />
                                    <div className="thumbnail-overlay">
                                        <div className="play-icon">▶</div>
                                    </div>
                                </div>

                                <div className="course-info">
                                    <span className="course-category">{course.category}</span>

                                    <h3>{course.title}</h3>
                                    <p>{course.description}</p>

                                    <div className="course-meta">
                                        <div className="course-instructor">
                                            <span className="instructor-avatar">
                                                {course.instructor?.charAt(0) || 'I'}
                                            </span>
                                            <span>{course.instructor || 'Instructor'}</span>
                                        </div>

                                        <span className={`level-badge ${course.level?.toLowerCase()}`}>
                                            {course.level || 'Beginner'}
                                        </span>
                                    </div>

                                    <div className="course-stats">
                                        <div className="rating">
                                            {renderStars(course.rating || 0)}
                                            <span className="rating-count">({course.totalRatings || 0})</span>
                                        </div>
                                        <div className="stat-item">
                                            <span>⏱️</span>
                                            <span>{course.duration || '1h 30m'}</span>
                                        </div>
                                        <div className="stat-item">
                                            <span>📖</span>
                                            <span>{course.lessonsCount || 10} lessons</span>
                                        </div>
                                    </div>

                                    <Link to={`/course/${course._id}`} className="course-link">
                                        Start Learning →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

export default Dashboard;

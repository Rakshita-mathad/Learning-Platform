require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('./models/Course');

const sampleCourses = [
    // Programming
    {
        title: "Complete Python Mastery",
        description: "Master Python programming from basics to advanced. Learn OOP, databases, web scraping, and build real projects.",
        thumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Programming",
        instructor: "Dr. Sarah Johnson",
        duration: "12h 30m",
        level: "Beginner",
        rating: 4.8,
        totalRatings: 1250,
        lessonsCount: 85,
        isFeatured: true
    },
    {
        title: "JavaScript ES6+ Modern Development",
        description: "Learn modern JavaScript with ES6+ features, async/await, modules, and best practices.",
        thumbnail: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Programming",
        instructor: "Alex Chen",
        duration: "8h 45m",
        level: "Intermediate",
        rating: 4.7,
        totalRatings: 890,
        lessonsCount: 62,
        isFeatured: true
    },
    {
        title: "Java Spring Boot Full Stack",
        description: "Build enterprise applications with Spring Boot, REST APIs, JPA, and MySQL database.",
        thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Programming",
        instructor: "Michael Brown",
        duration: "15h 20m",
        level: "Advanced",
        rating: 4.9,
        totalRatings: 560,
        lessonsCount: 120,
        isFeatured: false
    },
    {
        title: "C# .NET Core Development",
        description: "Learn .NET Core, build web APIs, and create cross-platform applications with C#.",
        thumbnail: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Programming",
        instructor: "Emily Davis",
        duration: "10h 15m",
        level: "Intermediate",
        rating: 4.6,
        totalRatings: 420,
        lessonsCount: 78,
        isFeatured: false
    },
    // Design
    {
        title: "UI/UX Design Fundamentals",
        description: "Master the principles of UI/UX design. Learn Figma, wireframing, prototyping, and user research.",
        thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Design",
        instructor: "Lisa Martinez",
        duration: "6h 30m",
        level: "Beginner",
        rating: 4.9,
        totalRatings: 2100,
        lessonsCount: 45,
        isFeatured: true
    },
    {
        title: "Adobe Photoshop Masterclass",
        description: "Learn professional photo editing, graphic design, and digital art with Photoshop.",
        thumbnail: "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Design",
        instructor: "James Wilson",
        duration: "9h 45m",
        level: "Beginner",
        rating: 4.7,
        totalRatings: 1800,
        lessonsCount: 72,
        isFeatured: false
    },
    {
        title: "Figma Pro: Complete UI Design",
        description: "Build beautiful user interfaces with Figma. From basics to advanced components and auto-layout.",
        thumbnail: "https://images.unsplash.com/photo-1609921212029-bb5a28e60960?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Design",
        instructor: "Anna Kim",
        duration: "7h 20m",
        level: "Intermediate",
        rating: 4.8,
        totalRatings: 950,
        lessonsCount: 55,
        isFeatured: true
    },
    // Business
    {
        title: "Business Strategy Essentials",
        description: "Learn fundamental business strategies, market analysis, and competitive positioning.",
        thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Business",
        instructor: "Robert Taylor",
        duration: "5h 15m",
        level: "Beginner",
        rating: 4.5,
        totalRatings: 670,
        lessonsCount: 38,
        isFeatured: false
    },
    {
        title: "Project Management Professional",
        description: "Master Agile, Scrum, and traditional project management methodologies.",
        thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Business",
        instructor: "Jennifer White",
        duration: "11h 30m",
        level: "Intermediate",
        rating: 4.8,
        totalRatings: 890,
        lessonsCount: 82,
        isFeatured: true
    },
    // Marketing
    {
        title: "Digital Marketing Bootcamp",
        description: "Complete guide to digital marketing: SEO, SEM, social media, email marketing, and analytics.",
        thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Marketing",
        instructor: "Chris Anderson",
        duration: "8h 20m",
        level: "Beginner",
        rating: 4.6,
        totalRatings: 1500,
        lessonsCount: 60,
        isFeatured: true
    },
    {
        title: "Social Media Marketing Mastery",
        description: "Build your brand on Instagram, TikTok, LinkedIn, and YouTube. Learn content strategy.",
        thumbnail: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Marketing",
        instructor: "Sophia Lee",
        duration: "6h 45m",
        level: "Beginner",
        rating: 4.7,
        totalRatings: 1100,
        lessonsCount: 48,
        isFeatured: false
    },
    // Data Science
    {
        title: "Data Science with Python",
        description: "Learn data analysis, visualization, machine learning with pandas, numpy, and scikit-learn.",
        thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Data Science",
        instructor: "Dr. David Park",
        duration: "14h 10m",
        level: "Intermediate",
        rating: 4.9,
        totalRatings: 1800,
        lessonsCount: 105,
        isFeatured: true
    },
    {
        title: "Machine Learning A-Z",
        description: "Complete machine learning course covering supervised, unsupervised, and deep learning.",
        thumbnail: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Data Science",
        instructor: "Prof. Maria Garcia",
        duration: "18h 25m",
        level: "Advanced",
        rating: 4.8,
        totalRatings: 2200,
        lessonsCount: 140,
        isFeatured: true
    },
    {
        title: "SQL Database Mastery",
        description: "Master SQL from basics to advanced queries, window functions, and database optimization.",
        thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Data Science",
        instructor: "Kevin Thompson",
        duration: "7h 50m",
        level: "Beginner",
        rating: 4.7,
        totalRatings: 750,
        lessonsCount: 58,
        isFeatured: false
    },
    // Mobile Dev
    {
        title: "Flutter Complete Guide",
        description: "Build iOS and Android apps with Flutter and Dart. Create beautiful, natively compiled applications.",
        thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Mobile Dev",
        instructor: "Nathan Scott",
        duration: "13h 40m",
        level: "Intermediate",
        rating: 4.8,
        totalRatings: 980,
        lessonsCount: 95,
        isFeatured: true
    },
    {
        title: "iOS App Development with Swift",
        description: "Create iOS apps from scratch using Swift and SwiftUI. Build your first App Store app.",
        thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Mobile Dev",
        instructor: "Rachel Green",
        duration: "11h 15m",
        level: "Beginner",
        rating: 4.7,
        totalRatings: 650,
        lessonsCount: 82,
        isFeatured: false
    },
    {
        title: "React Native: Build Mobile Apps",
        description: "Build cross-platform mobile apps with React Native. Share code between iOS and Android.",
        thumbnail: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Mobile Dev",
        instructor: "Tom Harris",
        duration: "9h 30m",
        level: "Intermediate",
        rating: 4.6,
        totalRatings: 520,
        lessonsCount: 70,
        isFeatured: false
    },
    // DevOps
    {
        title: "Docker & Kubernetes Mastery",
        description: "Master containerization with Docker and orchestration with Kubernetes. Deploy at scale.",
        thumbnail: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "DevOps",
        instructor: "Mark Wilson",
        duration: "10h 45m",
        level: "Advanced",
        rating: 4.9,
        totalRatings: 780,
        lessonsCount: 78,
        isFeatured: true
    },
    {
        title: "AWS Cloud Practitioner",
        description: "Learn cloud computing fundamentals with Amazon Web Services. Prepare for AWS certification.",
        thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "DevOps",
        instructor: "Sarah Clark",
        duration: "8h 20m",
        level: "Beginner",
        rating: 4.7,
        totalRatings: 920,
        lessonsCount: 62,
        isFeatured: false
    },
    {
        title: "CI/CD with Jenkins & GitHub Actions",
        description: "Automate your development workflow with continuous integration and deployment.",
        thumbnail: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "DevOps",
        instructor: "Daniel Moore",
        duration: "6h 15m",
        level: "Intermediate",
        rating: 4.6,
        totalRatings: 410,
        lessonsCount: 45,
        isFeatured: false
    },
    // Language
    {
        title: "Spanish for Beginners",
        description: "Learn Spanish from scratch. Master basic conversation, grammar, and vocabulary.",
        thumbnail: "https://images.unsplash.com/photo-1551818255-e6e10975bc17?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Language",
        instructor: "Maria Rodriguez",
        duration: "10h 30m",
        level: "Beginner",
        rating: 4.8,
        totalRatings: 1450,
        lessonsCount: 80,
        isFeatured: false
    },
    {
        title: "Japanese Complete Course",
        description: "Learn Japanese from N5 to N3 level. Kanji, grammar, and conversational skills.",
        thumbnail: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Language",
        instructor: "Yuki Tanaka",
        duration: "20h 45m",
        level: "Beginner",
        rating: 4.9,
        totalRatings: 890,
        lessonsCount: 150,
        isFeatured: true
    },
    {
        title: "English Business Communication",
        description: "Master professional English for business. Emails, presentations, negotiations, and meetings.",
        thumbnail: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=400&h=225&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        category: "Language",
        instructor: "John Smith",
        duration: "7h 25m",
        level: "Intermediate",
        rating: 4.7,
        totalRatings: 680,
        lessonsCount: 55,
        isFeatured: false
    }
];

const seedCourses = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing courses
        await Course.deleteMany({});
        console.log('Cleared existing courses');

        // Insert sample courses
        const courses = await Course.insertMany(sampleCourses);
        console.log(`Added ${courses.length} sample courses`);

        // Print categories
        const categories = [...new Set(courses.map(c => c.category))];
        console.log('\nCategories:', categories.join(', '));
        console.log('\nFeatured courses:', courses.filter(c => c.isFeatured).length);

        console.log('\n✅ Sample courses added successfully!');
        console.log('Refresh your browser to see the new courses!');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding courses:', error);
        process.exit(1);
    }
};

seedCourses();

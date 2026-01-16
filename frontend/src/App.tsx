import { useState } from 'react';
import axios from 'axios';
import { Search, GraduationCap, School, IDCard, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

interface Student {
    matric_number: string;
    full_name: string;
    department: string;
}

function App() {
    const [query, setQuery] = useState('');
    const [student, setStudent] = useState<Student | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async () => {
        if (!query.trim()) return;

        setLoading(true);
        setError('');
        setStudent(null);

        try {
            const response = await axios.get<Student>(`http://localhost:3000/api/search?q=${query}`);
            setStudent(response.data);
        } catch (err: any) {
            if (err.response && err.response.status === 404) {
                setError('Student not found. Please check the Matric Number.');
            } else {
                setError('An error occurred. Please try again later.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div className="container">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="header"
            >
                <h1 className="title">Student Lookup</h1>
            </motion.div>

            <div className="search-box">
                <div className="input-wrapper">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Enter Matric Number"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyPress}
                    />
                </div>
                <button
                    className="search-button"
                    onClick={handleSearch}
                    disabled={loading || !query}
                >
                    {loading ? <div className="loading-spinner" /> : 'Search'}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="error-message"
                    >
                        {error}
                    </motion.div>
                )}

                {student && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="result-card"
                    >
                        <div className="card-header">
                            <div className="avatar">
                                {student.full_name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h2 className="student-name">{student.full_name}</h2>
                                <p className="student-dept">{student.department}</p>
                            </div>
                        </div>

                        <div className="info-grid">
                            <div className="info-item">
                                <span className="label"><IDCard size={16} style={{ display: 'inline', marginRight: '8px' }} />Matric Number</span>
                                <span className="value">{student.matric_number}</span>
                            </div>
                            <div className="info-item">
                                <span className="label"><School size={16} style={{ display: 'inline', marginRight: '8px' }} />Department</span>
                                <span className="value">{student.department}</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default App;

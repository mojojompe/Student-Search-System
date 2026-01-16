const express = require('express');
const cors = require('cors');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// File paths - Adjust relative to where the server runs or use absolute paths for safety given the context
// The user has the excel files in the root folder: c:\Users\HP\Desktop\Work\React\Student-Search-System\
// We are running this from: c:\Users\HP\Desktop\Work\React\Student-Search-System\backend
const FILES = [
    { name: 'Software Engineering', path: '../Software Engineering.xlsx' },
    { name: 'Information Technology', path: '../Information Technology.xlsx' },
    { name: 'Cybersecurity', path: '../Cybersecurity.xlsx' }
];

let allStudents = [];

// Helper function to read and parse Excel
const loadData = () => {
    let students = [];
    console.log("Loading student data...");

    FILES.forEach(fileDef => {
        try {
            const absolutePath = path.resolve(__dirname, fileDef.path);
            if (!fs.existsSync(absolutePath)) {
                console.warn(`File not found: ${absolutePath}`);
                return;
            }

            const workbook = xlsx.readFile(absolutePath);
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            
            // Convert to JSON
            const data = xlsx.utils.sheet_to_json(sheet);

            // Normalize and add department
            const processedData = data.map(row => {
                // Handle different casing or key names if they exist (assuming standardization based on prompt)
                // "Each Excel file contains the following columns: matric_number, full_name"
                // We'll normalize keys to lowercase just in case
                const normalized = {};
                Object.keys(row).forEach(key => {
                    const cleanKey = key.trim().toLowerCase().replace(' ', '_');
                    normalized[cleanKey] = row[key];
                });

                return {
                    matric_number: normalized.matric_number ? String(normalized.matric_number).trim() : null, // Ensure string
                    full_name: normalized.full_name,
                    department: fileDef.name
                };
            }).filter(s => s.matric_number && s.full_name); // Filter invalid rows

            students = [...students, ...processedData];
            console.log(`Loaded ${processedData.length} students from ${fileDef.name}`);

        } catch (err) {
            console.error(`Error processing ${fileDef.name}:`, err.message);
        }
    });

    allStudents = students;
    console.log(`Total merged students: ${allStudents.length}`);
};

// Initial load
loadData();

// Search Endpoint
app.get('/api/search', (req, res) => {
    const query = req.query.q;

    if (!query) {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
    }

    const matricToSearch = String(query).trim().toLowerCase();

    const student = allStudents.find(s => 
        String(s.matric_number).toLowerCase() === matricToSearch
    );

    if (student) {
        return res.json(student);
    } else {
        return res.status(404).json({ message: "Student not found" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

const express = require('express');
const cors = require('cors');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const FILES = [
    { name: 'Software Engineering', path: './Software Engineering.xlsx' },
    { name: 'Information Technology', path: './Information Technology.xlsx' },
    { name: 'Cybersecurity', path: './Cybersecurity.xlsx' }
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

            // Get raw rows
            const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });

            if (rows.length === 0) return;

            // Determine column indices
            let headerRow = rows[0];
            let matricIdx = -1;
            let nameIdx = -1;
            let surnameIdx = -1;
            let startRow = 1; // Default to skipping header

            // Helper to check if a value looks like a matric number
            const isMatric = (val) => val && String(val).toUpperCase().includes('LCU');

            // Check if first row is actually data
            if (isMatric(headerRow[0]) || isMatric(headerRow[1])) {
                // Formatting for Cybersecurity or files with no header
                // Based on inspection: [Matric, Name1, Name2, ...]
                matricIdx = 0;
                nameIdx = 1;
                surnameIdx = 2; // Combine both
                startRow = 0; // Don't skip first row
            } else {
                // Find indices in header row
                headerRow.forEach((cell, idx) => {
                    if (!cell) return;
                    const text = String(cell).toUpperCase();
                    if (text.includes('MATRIC')) matricIdx = idx;
                    else if (text.includes('FULL') && text.includes('NAME')) nameIdx = idx;
                    else if (text.includes('FIRST-NAME') || text.includes('FIRST NAME')) nameIdx = idx;
                    else if (text.includes('SURNAME')) surnameIdx = idx;
                });
            }

            // Fallback for cases where headers might be slightly different or missing but standard layout
            if (matricIdx === -1) {

                headerRow.forEach((cell, idx) => {
                    if (String(cell).toUpperCase().includes('MATRIC')) matricIdx = idx;
                });
            }

            const fileStudents = rows.slice(startRow).map(row => {
                let matric = matricIdx !== -1 ? row[matricIdx] : null;

                if (!matric) {
                    matric = row.find(cell => isMatric(cell));
                }

                if (!matric) return null;

                let fullName = "";
                if (nameIdx !== -1) fullName += row[nameIdx] || "";
                if (surnameIdx !== -1) fullName += " " + (row[surnameIdx] || "");

                // Cleanup name
                fullName = fullName.trim();

                // If we didn't find name columns properly but have a row, maybe take the longest string that isn't the matric?
                if (!fullName) {
                    // Heuristic: Name is usually the longest string field that isn't the matric
                    const fields = row.filter(c => c !== matric && typeof c === 'string');
                    if (fields.length > 0) {
                        fullName = fields.sort((a, b) => b.length - a.length)[0];
                    }
                }

                return {
                    matric_number: String(matric).trim(),
                    full_name: fullName,
                    department: fileDef.name,
                    Level: "300"
                };
            }).filter(s => s && s.matric_number);

            students = [...students, ...fileStudents];
            console.log(`Loaded ${fileStudents.length} students from ${fileDef.name}`);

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

    const searchTerm = String(query).trim().toUpperCase(); // Case insensitive

    // Search logic:
    // 1. Exact match full matric number
    // 2. Exact match last 5 digits

    const results = allStudents.filter(s => {
        const matric = String(s.matric_number).toUpperCase();

        // Exact match
        if (matric === searchTerm) return true;

        // Last 5 digits match
        // Extract last 5 chars of matric (usually /12345 or just 12345 at end)
        // Adjust logic if matric isn't standard, but taking last 5 is safe enough
        if (matric.length >= 5 && searchTerm.length === 5) {
            return matric.endsWith(searchTerm);
        }

        return false;
    });

    if (results.length > 0) {
        return res.json(results);
    } else {
        return res.status(404).json({ message: "Student not found" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

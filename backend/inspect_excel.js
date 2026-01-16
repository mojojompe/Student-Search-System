const xlsx = require('xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, '../Cybersecurity.xlsx');
try {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 }); //to Get raw array of arrays
    if (data.length > 0) {
        console.log('Row 0:', data[0]);
        console.log('Row 1:', data[1]);
        console.log('Row 2:', data[2]);
        console.log('Row 3:', data[3]);
        console.log('Row 4:', data[4]);
    } else {
        console.log('Sheet is empty');
    }
} catch (err) {
    console.error('Error reading file:', err.message);
}

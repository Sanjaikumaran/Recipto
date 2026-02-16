import XLSX from "xlsx";

// Define the path to your CSV file
const filePath = "./src/assets/Offlinedump-new(Sheet1).csv";
const readCsvData = () => {
  try {
    // Read the file (works for both .csv and .xlsx)
    const workbook = XLSX.readFile(filePath);

    // Get the name of the first sheet
    const sheetName = workbook.SheetNames[0];

    // Get the worksheet
    const worksheet = workbook.Sheets[sheetName];

    // Convert the worksheet data to a JSON array of objects
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    // Log the results
    //console.log(jsonData);
    return jsonData;
  } catch (error) {
    console.log("Error reading file:", error);
  }
};

export default readCsvData;

import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';

function CsvReader() {
    const [data, setData] = useState([]);
    const [searchName, setSearchName] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const arrayBuffer = event.target.result;
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];

            const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });
            setData(jsonData);
        };
        reader.readAsArrayBuffer(file);
    };


    const filteredData = useMemo(() => {
        if (data.length === 0) return [];

        return data.filter((row) => {

            const firstName = String(row['First Name'] || '').toLowerCase().trim();
            const lastName = String(row['Last Name'] || '').toLowerCase().trim();
            const status = String(row['Stay Status'] || '').toLowerCase().trim();

            const searchLower = searchName.toLowerCase().trim();

            const matchesName = searchLower === '' || firstName.includes(searchLower) || lastName.includes(searchLower);

            const matchesStatus = statusFilter === 'All' || status === statusFilter.toLowerCase();

            return matchesName && matchesStatus;
        });
    }, [data, searchName, statusFilter]);

    const handleClear = () => {
        setSearchName('');
        setStatusFilter('All');
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h2>Patient Data Viewer</h2>

            <input
                type="file"
                accept=".csv, .xlsx, .xls"
                onChange={handleFileUpload}
                style={{ marginBottom: '20px', padding: '8px' }}
            />

            {data.length > 0 && (
                <>
                    <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>

                        <input
                            type="text"
                            placeholder="Search by First or Last Name..."
                            value={searchName}
                            onChange={(e) => setSearchName(e.target.value)}
                            style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', width: '250px' }}
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>


                        <button
                            onClick={handleClear}
                            style={{
                                padding: '8px 16px',
                                cursor: 'pointer',
                                backgroundColor: '#f44336',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                fontWeight: 'bold'
                            }}
                        >
                            Clear Filters
                        </button>
                    </div>

                    <table border="1" style={{ borderCollapse: 'collapse', width: '100%' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f2f2f2' }}>
                                {Object.keys(data[0]).map((header) => (
                                    <th key={header} style={{ padding: '10px', textAlign: 'left' }}>
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.length > 0 ? (
                                filteredData.map((row, rowIndex) => (
                                    <tr key={rowIndex}>
                                        {Object.values(row).map((cellValue, cellIndex) => (
                                            <td key={cellIndex} style={{ padding: '8px' }}>
                                                {cellValue}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={Object.keys(data[0]).length} style={{ padding: '15px', textAlign: 'center', color: '#666' }}>
                                        No matching records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    <p style={{ marginTop: '10px', color: '#666', fontSize: '14px' }}>
                        Showing {filteredData.length} of {data.length} records
                    </p>
                </>
            )}
        </div>
    );
}

export default CsvReader;
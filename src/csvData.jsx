 import React, { useState, useMemo } from 'react';
 import * as XLSX from 'xlsx';
 
 function CsvReader() {
     const [data, setData] = useState([]);
 
     // 1. Search matrum Filter-kana State variables
     const [searchName, setSearchName] = useState('');       // First Name & Last Name search
     const [statusFilter, setStatusFilter] = useState('All'); // Status filter (All, Active, Inactive)
 
     const handleFileUpload = (e) => {
         const file = e.target.files[0];
         if (!file) return;
 
         const reader = new FileReader();
         reader.onload = (event) => {
             const arrayBuffer = event.target.result;
             const workbook = XLSX.read(arrayBuffer, { type: 'array' });
             const firstSheetName = workbook.SheetNames[0];
             const worksheet = workbook.Sheets[firstSheetName];
 
             // raw: false antha data ellam string ah varum, search panna easy ah irukum
             const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });
             setData(jsonData);
         };
         reader.readAsArrayBuffer(file);
     };
     const filteredData = useMemo(() => {
             if (data.length === 0) return [];
     
             return data.filter((row) => {
                 // CSV header la space irundha polama nu safe ah trim() use panrom
                 const firstName = String(row['First Name'] || '').toLowerCase().trim();
                 const lastName = String(row['Last Name'] || '').toLowerCase().trim();
                 const status = String(row['Stay Status'] || '').toLowerCase().trim();
     
                 const searchLower = searchName.toLowerCase().trim();
                 const matchesName = searchLower === '' || firstName.includes(searchLower) || lastName.includes(searchLower);
                  const matchesStatus = statusFilter === 'All' || status === statusFilter.toLowerCase();

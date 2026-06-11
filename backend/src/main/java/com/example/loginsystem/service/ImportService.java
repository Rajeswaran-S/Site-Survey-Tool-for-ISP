package com.example.loginsystem.service;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.*;
import java.util.*;

@Service
public class ImportService {

    /**
     * Normalize header keys so the frontend can reliably map columns to fields.
     * Example: "Space Name" -> "space_name" -> "name" (if mapped)
     */
    private String normalizeHeader(String header) {
        if (header == null) return "";
        String normalized = header.trim().toLowerCase();
        // Replace any non-alphanumeric characters with underscore
        normalized = normalized.replaceAll("[^a-z0-9]+", "_");
        // Trim leading/trailing underscores
        normalized = normalized.replaceAll("^_+|_+$", "");
        return normalized;
    }

    public List<Map<String, String>> parseCsv(MultipartFile file) throws Exception {
        try (Reader reader = new BufferedReader(new InputStreamReader(file.getInputStream()));
                com.opencsv.CSVReader csvReader = new com.opencsv.CSVReader(reader)) {
            List<Map<String, String>> list = new ArrayList<>();
            String[] headers = csvReader.readNext();
            if (headers == null) {
                return list;
            }

            // normalize headers so the frontend can use consistent keys (e.g., name, type, area)
            String[] normalizedHeaders = Arrays.stream(headers)
                    .map(this::normalizeHeader)
                    .toArray(String[]::new);

            String[] line;
            while ((line = csvReader.readNext()) != null) {
                Map<String, String> row = new HashMap<>();
                for (int i = 0; i < normalizedHeaders.length && i < line.length; i++) {
                    row.put(normalizedHeaders[i], line[i]);
                }
                list.add(row);
            }
            return list;
        }
    }

    public List<Map<String, String>> parseExcel(MultipartFile file) throws Exception {
        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            Row headerRow = sheet.getRow(0);
            if (headerRow == null) {
                return Collections.emptyList();
            }

            List<String> headers = new ArrayList<>();
            for (Cell cell : headerRow) {
                headers.add(normalizeHeader(cell.getStringCellValue()));
            }

            List<Map<String, String>> list = new ArrayList<>();
            DataFormatter formatter = new DataFormatter();
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null)
                    continue;
                Map<String, String> data = new HashMap<>();
                for (int j = 0; j < headers.size(); j++) {
                    Cell cell = row.getCell(j);
                    String value = cell == null ? "" : formatter.formatCellValue(cell);
                    data.put(headers.get(j), value);
                }
                list.add(data);
            }
            return list;
        }
    }
}

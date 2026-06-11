package com.example.loginsystem.controller;

import com.example.loginsystem.service.ImportService;
import com.example.loginsystem.service.SiteManagementService;
import com.example.loginsystem.model.Space;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.*;

@RestController
@RequestMapping("/api/import")
@CrossOrigin(origins = "http://localhost:5173")
public class ImportController {
    @Autowired
    private ImportService importService;
    @Autowired
    private SiteManagementService siteManagementService;

    @PostMapping("/preview")
    public ResponseEntity<?> previewData(@RequestParam("file") MultipartFile file) {
        try {
            String originalFilename = file.getOriginalFilename();
            List<Map<String, String>> data;
            if (originalFilename != null && originalFilename.endsWith(".xlsx")) {
                data = importService.parseExcel(file);
            } else {
                data = importService.parseCsv(file);
            }
            return ResponseEntity.ok(data);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Parsing failed: " + e.getMessage());
        }
    }

    @PostMapping("/confirm/{floorId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<?> confirmImport(@PathVariable Long floorId, @RequestBody List<Space> spaces) {
        try {
            List<Space> savedSpaces = new ArrayList<>();
            for (Space space : spaces) {
                savedSpaces.add(siteManagementService.addSpace(floorId, space));
            }
            return ResponseEntity.ok(savedSpaces);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Import failed: " + e.getMessage());
        }
    }
}

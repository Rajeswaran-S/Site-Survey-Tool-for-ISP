package com.example.loginsystem.controller;

import com.example.loginsystem.model.ChecklistResponse;
import com.example.loginsystem.repository.ChecklistResponseRepository;
import com.example.loginsystem.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @Autowired
    private ChecklistResponseRepository responseRepository;

    @GetMapping("/checklists/{id}/pdf")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public ResponseEntity<byte[]> downloadChecklistPdf(@PathVariable Long id) {
        ChecklistResponse response = responseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Response not found with id: " + id));

        byte[] pdfBytes = reportService.generateChecklistReport(response);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("filename", "checklist-" + id + ".pdf");

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}

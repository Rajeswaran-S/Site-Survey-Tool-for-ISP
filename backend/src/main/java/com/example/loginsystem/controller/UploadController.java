package com.example.loginsystem.controller;

import com.example.loginsystem.service.FileStorageService;
import com.example.loginsystem.repository.FloorRepository;
import com.example.loginsystem.model.Floor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

@RestController
@RequestMapping("/api/upload")
@CrossOrigin(origins = "http://localhost:5173")
public class UploadController {
    @Autowired
    private FileStorageService fileStorageService;
    @Autowired
    private FloorRepository floorRepository;

    @PostMapping("/floor-plan/{floorId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public ResponseEntity<?> uploadFloorPlan(@PathVariable Long floorId, @RequestParam("file") MultipartFile file) {
        try {
            Floor floor = floorRepository.findById(floorId).orElseThrow();
            floor.setFloorPlanData(file.getBytes());
            floor.setFloorPlanContentType(file.getContentType());
            floor.setFloorPlanUrl(file.getOriginalFilename()); // Keep name for reference
            floorRepository.save(floor);
            return ResponseEntity.ok(java.util.Map.of("message", "Uploaded successfully to database"));
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/floor-plan/view/{floorId}")
    public ResponseEntity<byte[]> viewFloorPlan(@PathVariable Long floorId) {
        Floor floor = floorRepository.findById(floorId).orElseThrow();
        if (floor.getFloorPlanData() == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.parseMediaType(floor.getFloorPlanContentType()))
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + floor.getFloorPlanUrl() + "\"")
                .body(floor.getFloorPlanData());
    }
}

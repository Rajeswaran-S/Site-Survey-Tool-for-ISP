package com.example.loginsystem.controller;

import com.example.loginsystem.model.ChecklistTemplate;
import com.example.loginsystem.model.ChecklistResponse;
import com.example.loginsystem.model.User;
import com.example.loginsystem.service.ChecklistService;
import com.example.loginsystem.service.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/checklists")
@CrossOrigin(origins = "http://localhost:5173")
public class ChecklistController {

    @Autowired
    private ChecklistService checklistService;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        User user = new User();
        user.setId(userDetails.getId());
        user.setRole(userDetails.getRole());
        user.setUsername(userDetails.getUsername());
        return user;
    }

    // --- TEMPLATES ---

    @GetMapping("/templates")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public List<ChecklistTemplate> getAllTemplates() {
        return checklistService.getAllTemplates();
    }

    @PostMapping("/templates")
    @PreAuthorize("hasRole('ADMIN')")
    public ChecklistTemplate createTemplate(@RequestBody ChecklistTemplate template) {
        User user = getCurrentUser();
        return checklistService.createTemplate(template, user);
    }

    @GetMapping("/templates/{id}")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public ChecklistTemplate getTemplateById(@PathVariable Long id) {
        return checklistService.getTemplateById(id);
    }

    // --- RESPONSES ---

    @PostMapping("/responses")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public ChecklistResponse saveResponse(
            @RequestParam(required = false) Long campusId,
            @RequestBody ChecklistResponse response) {
        User user = getCurrentUser();
        return checklistService.saveResponse(response, user, campusId);
    }

    @GetMapping("/responses")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public List<ChecklistResponse> getResponses(@RequestParam(required = false) Long campusId) {
        if (campusId != null) {
            return checklistService.getResponsesByCampus(campusId);
        }
        return checklistService.getResponses();
    }

    @DeleteMapping("/templates/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteTemplate(@PathVariable Long id) {
        checklistService.deleteTemplate(id);
        return ResponseEntity.ok("Template deleted successfully");
    }

    @DeleteMapping("/responses/{id}")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<?> deleteResponse(@PathVariable Long id) {
        checklistService.deleteResponse(id);
        return ResponseEntity.ok("Response deleted successfully");
    }

    // --- DASHBOARD STATS ---

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public Map<String, Object> getChecklistStats() {
        return checklistService.getChecklistStats();
    }
}

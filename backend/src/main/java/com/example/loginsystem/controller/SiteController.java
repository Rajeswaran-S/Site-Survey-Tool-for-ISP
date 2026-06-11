package com.example.loginsystem.controller;

import com.example.loginsystem.model.*;
import com.example.loginsystem.service.SiteManagementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import com.example.loginsystem.service.AuditLogService;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/site")
public class SiteController {
    @Autowired
    private SiteManagementService siteManagementService;

    @Autowired
    private com.example.loginsystem.service.FileStorageService fileManagementService;

    @Autowired
    private AuditLogService auditLogService;

    @GetMapping("/campuses")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public List<Campus> getAllCampuses() {
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        com.example.loginsystem.service.UserDetailsImpl userDetails = (com.example.loginsystem.service.UserDetailsImpl) authentication
                .getPrincipal();

        User user = new User();
        user.setId(userDetails.getId());
        user.setRole(userDetails.getRole());

        return siteManagementService.getAllCampuses(user);
    }

    @PostMapping("/campuses")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public Campus createCampus(@RequestBody Campus campus) {
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        com.example.loginsystem.service.UserDetailsImpl userDetails = (com.example.loginsystem.service.UserDetailsImpl) authentication
                .getPrincipal();

        User user = new User();
        user.setId(userDetails.getId());

        return siteManagementService.createCampus(campus, user);
    }

    @PostMapping("/campuses/{id}/buildings")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public Building addBuilding(@PathVariable Long id, @RequestBody Building building) {
        return siteManagementService.addBuilding(id, building);
    }

    @PostMapping("/buildings/{id}/floors")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public Floor addFloor(@PathVariable Long id, @RequestBody Floor floor) {
        return siteManagementService.addFloor(id, floor);
    }

    @GetMapping("/floors/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public Floor getFloor(@PathVariable Long id) {
        return siteManagementService.getFloorById(id);
    }

    @PostMapping("/unified-submit")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('MANAGER', 'ADMIN', 'USER')")
    public Campus unifiedSubmit(
            @RequestParam("campusName") String campusName,
            @RequestParam("campusDescription") String campusDescription,
            @RequestParam("buildingName") String buildingName,
            @RequestParam("buildingAddress") String buildingAddress,
            @RequestParam("floorNumber") String floorNumber,
            @RequestParam(value = "file", required = false) org.springframework.web.multipart.MultipartFile file)
            throws java.io.IOException {

        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        com.example.loginsystem.service.UserDetailsImpl userDetails = (com.example.loginsystem.service.UserDetailsImpl) authentication
                .getPrincipal();

        User owner = new User();
        owner.setId(userDetails.getId());

        // Create Campus
        Campus campus = new Campus();
        campus.setName(campusName);
        campus.setDescription(campusDescription);
        campus = siteManagementService.createCampus(campus, owner);

        // Create Building
        Building building = new Building();
        building.setName(buildingName);
        building.setAddress(buildingAddress);
        building = siteManagementService.addBuilding(campus.getId(), building);

        // Create Floor
        Floor floor = new Floor();
        floor.setNumber(floorNumber);

        if (file != null && !file.isEmpty()) {
            floor.setFloorPlanData(file.getBytes());
            floor.setFloorPlanContentType(file.getContentType());
            floor.setFloorPlanUrl(file.getOriginalFilename());
        }

        siteManagementService.addFloor(building.getId(), floor);

        return campus;
    }

    @DeleteMapping("/campuses/{id}")
    public org.springframework.http.ResponseEntity<?> deleteCampus(@PathVariable Long id, HttpServletRequest request) {
        try {
            org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String username = authentication != null ? authentication.getName() : "anonymous";
            
            siteManagementService.deleteCampus(id);
            auditLogService.log("DELETE_CAMPUS", username, "Campus ID: " + id, request.getRemoteAddr());
            return org.springframework.http.ResponseEntity.ok(Map.of("message", "Campus deleted successfully"));
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.status(500).body("Error deleting campus: " + e.getMessage());
        }
    }

    @GetMapping("/users")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public org.springframework.http.ResponseEntity<?> getAllUsers() {
        try {
            return org.springframework.http.ResponseEntity.ok(siteManagementService.getAllUsers());
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.status(500).body("Error fetching users: " + e.getMessage());
        }
    }

    @PutMapping("/users/{id}/toggle")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public org.springframework.http.ResponseEntity<?> toggleUserStatus(@PathVariable Long id, HttpServletRequest request) {
        try {
            org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String adminName = authentication != null ? authentication.getName() : "admin";

            siteManagementService.toggleUserStatus(id);
            auditLogService.log("TOGGLE_USER_STATUS", adminName, "Target User ID: " + id, request.getRemoteAddr());
            return org.springframework.http.ResponseEntity.ok(Map.of("message", "User status updated successfully"));
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.status(500)
                    .body("Error updating user status: " + e.getMessage());
        }
    }

    @DeleteMapping("/users/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public org.springframework.http.ResponseEntity<?> deleteUser(@PathVariable Long id, HttpServletRequest request) {
        try {
            org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String adminName = authentication != null ? authentication.getName() : "admin";

            siteManagementService.deleteUser(id);
            auditLogService.log("DELETE_USER", adminName, "Target User ID: " + id, request.getRemoteAddr());
            return org.springframework.http.ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.status(500).body("Error deleting user: " + e.getMessage());
        }
    }

    @PostMapping("/users/{userId}/campuses/{campusId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public org.springframework.http.ResponseEntity<?> assignCampus(@PathVariable Long userId, @PathVariable Long campusId, HttpServletRequest request) {
        try {
            org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String adminName = authentication != null ? authentication.getName() : "admin";

            siteManagementService.assignCampusToUser(userId, campusId);
            auditLogService.log("ASSIGN_CAMPUS", adminName, "User ID: " + userId + ", Campus ID: " + campusId, request.getRemoteAddr());
            return org.springframework.http.ResponseEntity.ok(Map.of("message", "Campus assigned successfuly"));
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.status(500).body("Error assigning campus: " + e.getMessage());
        }
    }

    @DeleteMapping("/users/{userId}/campuses/{campusId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public org.springframework.http.ResponseEntity<?> revokeCampus(@PathVariable Long userId, @PathVariable Long campusId, HttpServletRequest request) {
        try {
            org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String adminName = authentication != null ? authentication.getName() : "admin";

            siteManagementService.revokeCampusFromUser(userId, campusId);
            auditLogService.log("REVOKE_CAMPUS", adminName, "User ID: " + userId + ", Campus ID: " + campusId, request.getRemoteAddr());
            return org.springframework.http.ResponseEntity.ok(Map.of("message", "Campus access revoked"));
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.status(500).body("Error revoking campus: " + e.getMessage());
        }
    }

    @GetMapping("/stats")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public org.springframework.http.ResponseEntity<?> getStats() {
        try {
            return org.springframework.http.ResponseEntity.ok(siteManagementService.getStats());
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.status(500).body("Error fetching stats: " + e.getMessage());
        }
    }
}

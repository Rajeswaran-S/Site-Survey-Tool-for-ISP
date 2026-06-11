package com.example.loginsystem.controller;

import com.example.loginsystem.model.AuditLog;
import com.example.loginsystem.service.AuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/audit")
@CrossOrigin(origins = "http://localhost:5173")
public class AuditLogController {

    @Autowired
    private AuditLogService auditLogService;

    @GetMapping("/logs")
    @PreAuthorize("hasRole('ADMIN')")
    public List<AuditLog> getAllLogs() {
        return auditLogService.getAllLogs();
    }

    @GetMapping("/logs/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public List<AuditLog> getLogsByUser(@PathVariable String username) {
        return auditLogService.getLogsByUser(username);
    }
}

package com.example.loginsystem.controller;

import com.example.loginsystem.model.RfSignal;
import com.example.loginsystem.model.Floor;
import com.example.loginsystem.model.Campus;
import com.example.loginsystem.service.RfService;
import com.example.loginsystem.repository.FloorRepository;
import com.example.loginsystem.repository.CampusRepository;
import com.example.loginsystem.repository.RfSignalRepository;
import com.example.loginsystem.service.AuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/rf")
@CrossOrigin(origins = "http://localhost:5173")
public class RfController {

    @Autowired
    private RfService rfService;

    @Autowired
    private FloorRepository floorRepository;

    @Autowired
    private CampusRepository campusRepository;

    @Autowired
    private RfSignalRepository rfSignalRepository;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private HttpServletRequest request;

    @PostMapping("/import/vistumbler")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public List<RfSignal> importVistumbler(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) Long floorId,
            @RequestParam(required = false) Long campusId) throws Exception {
        
        Floor floor = floorId != null ? floorRepository.findById(floorId).orElse(null) : null;
        Campus campus = campusId != null ? campusRepository.findById(campusId).orElse(null) : null;

        List<RfSignal> signals = rfService.parseVistumbler(file, floor, campus);
        
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : "anonymous";
        auditLogService.log("IMPORT_RF_DATA", username, "Imported " + signals.size() + " signals from " + file.getOriginalFilename(), request.getRemoteAddr());
        
        return signals;
    }

    @GetMapping("/signals/floor/{floorId}")
    public List<RfSignal> getSignalsByFloor(@PathVariable Long floorId) {
        Floor floor = floorRepository.findById(floorId)
                .orElseThrow(() -> new RuntimeException("Floor not found"));
        return rfService.getSignalsByFloor(floor);
    }

    @GetMapping("/signals/campus/{campusId}")
    public List<RfSignal> getSignalsByCampus(@PathVariable Long campusId) {
        Campus campus = campusRepository.findById(campusId)
                .orElseThrow(() -> new RuntimeException("Campus not found"));
        return rfService.getSignalsByCampus(campus);
    }

    @GetMapping("/stats")
    public Map<String, Object> getRfStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalSignals", rfSignalRepository.count());
        stats.put("signalsWithXY", rfSignalRepository.countByXIsNotNullAndYIsNotNull());
        return stats;
    }
}

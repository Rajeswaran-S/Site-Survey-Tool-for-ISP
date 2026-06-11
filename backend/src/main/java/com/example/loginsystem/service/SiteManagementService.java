package com.example.loginsystem.service;

import com.example.loginsystem.model.*;
import com.example.loginsystem.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SiteManagementService {
    @Autowired
    private CampusRepository campusRepository;
    @Autowired
    private BuildingRepository buildingRepository;
    @Autowired
    private FloorRepository floorRepository;
    @Autowired
    private SpaceRepository spaceRepository;
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    public List<Campus> getAllCampuses(User anonymousUser) {
        if ("ROLE_ADMIN".equals(anonymousUser.getRole())) {
            return campusRepository.findAll();
        }
        
        // Fetch the full user object to get relationships
        User currentUser = userRepository.findById(anonymousUser.getId()).orElse(anonymousUser);
        
        // Managers and Users see campuses they own OR have been granted access to
        List<Campus> owned = campusRepository.findByOwner(currentUser);
        java.util.Set<Campus> shared = currentUser.getAccessibleCampuses();
        
        java.util.Set<Campus> all = new java.util.HashSet<>(owned);
        all.addAll(shared);
        return new java.util.ArrayList<>(all);
    }

    public Campus createCampus(Campus campus, User owner) {
        campus.setOwner(owner);
        return campusRepository.save(campus);
    }

    public Campus getCampusById(Long id) {
        return campusRepository.findById(id).orElse(null);
    }

    public Building addBuilding(Long campusId, Building building) {
        Campus campus = campusRepository.findById(campusId).orElseThrow();
        building.setCampus(campus);
        return buildingRepository.save(building);
    }

    public Floor addFloor(Long buildingId, Floor floor) {
        Building building = buildingRepository.findById(buildingId).orElseThrow();
        floor.setBuilding(building);
        return floorRepository.save(floor);
    }

    public Floor getFloorById(Long id) {
        return floorRepository.findById(id).orElse(null);
    }

    public Space addSpace(Long floorId, Space space) {
        Floor floor = floorRepository.findById(floorId).orElseThrow();
        space.setFloor(floor);
        return spaceRepository.save(space);
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteCampus(Long campusId) {
        Campus campus = campusRepository.findById(campusId).orElseThrow();

        if (campus.getBuildings() != null) {
            for (Building building : campus.getBuildings()) {
                if (building.getFloors() != null) {
                    for (Floor floor : building.getFloors()) {
                        String fileUrl = floor.getFloorPlanUrl();
                        if (fileUrl != null && !fileUrl.isEmpty()) {
                            try {
                                fileStorageService.deleteFile(fileUrl);
                            } catch (Exception e) {
                                System.err.println("Failed to delete file: " + fileUrl);
                            }
                        }
                    }
                }
            }
        }
        campusRepository.delete(campus);
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        System.out.println("Finding all users. Count: " + users.size());
        return users;
    }

    @org.springframework.transaction.annotation.Transactional
    public void toggleUserStatus(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        user.setEnabled(!user.isEnabled());
        userRepository.save(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();

        // Check if user owns any campuses before deleting
        List<Campus> ownedCampuses = campusRepository.findByOwner(user);
        if (!ownedCampuses.isEmpty()) {
            throw new RuntimeException(
                    "Cannot delete user who owns active campus submissions. Delete submissions first.");
        }

        userRepository.delete(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public void assignCampusToUser(Long userId, Long campusId) {
        User user = userRepository.findById(userId).orElseThrow();
        Campus campus = campusRepository.findById(campusId).orElseThrow();
        user.getAccessibleCampuses().add(campus);
        userRepository.save(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public void revokeCampusFromUser(Long userId, Long campusId) {
        User user = userRepository.findById(userId).orElseThrow();
        user.getAccessibleCampuses().removeIf(c -> c.getId().equals(campusId));
        userRepository.save(user);
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public java.util.Map<String, Object> getStats() {
        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalCampuses", campusRepository.count());
        stats.put("totalBuildings", buildingRepository.count());
        stats.put("totalFloors", floorRepository.count());
        return stats;
    }
}

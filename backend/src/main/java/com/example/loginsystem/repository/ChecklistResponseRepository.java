package com.example.loginsystem.repository;

import com.example.loginsystem.model.ChecklistResponse;
import com.example.loginsystem.model.Campus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChecklistResponseRepository extends JpaRepository<ChecklistResponse, Long> {
    List<ChecklistResponse> findByCampus(Campus campus);
    List<ChecklistResponse> findByTemplateId(Long templateId);
    long countByStatus(String status);
}

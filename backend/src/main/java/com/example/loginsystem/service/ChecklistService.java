package com.example.loginsystem.service;

import com.example.loginsystem.model.*;
import com.example.loginsystem.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class ChecklistService {

    @Autowired
    private ChecklistTemplateRepository templateRepository;

    @Autowired
    private ChecklistResponseRepository responseRepository;

    @Autowired
    private CampusRepository campusRepository;

    @Transactional
    public ChecklistTemplate createTemplate(ChecklistTemplate template, User createdBy) {
        template.setCreatedBy(createdBy);
        if (template.getItems() != null) {
            for (int i = 0; i < template.getItems().size(); i++) {
                ChecklistItem item = template.getItems().get(i);
                item.setTemplate(template);
                if (item.getOrderIndex() == null) {
                    item.setOrderIndex(i);
                }
            }
        }
        return templateRepository.save(template);
    }

    public List<ChecklistTemplate> getAllTemplates() {
        return templateRepository.findAll();
    }

    public ChecklistTemplate getTemplateById(Long id) {
        return templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found with id: " + id));
    }

    @Transactional
    public ChecklistResponse saveResponse(ChecklistResponse responseRequest, User user, Long campusId) {
        ChecklistTemplate template = getTemplateById(responseRequest.getTemplate().getId());
        
        Campus campus = null;
        if (campusId != null) {
            campus = campusRepository.findById(campusId)
                    .orElseThrow(() -> new RuntimeException("Campus not found"));
        }

        ChecklistResponse response;
        if (responseRequest.getId() != null) {
            // Update existing response
            response = responseRepository.findById(responseRequest.getId())
                    .orElseThrow(() -> new RuntimeException("Response not found"));
            response.getAnswers().clear(); // Clear old answers to replace
        } else {
            // New response
            response = new ChecklistResponse();
            response.setTemplate(template);
            response.setCampus(campus);
            response.setSubmittedBy(user);
        }

        response.setStatus(responseRequest.getStatus()); // e.g. "DRAFT" or "COMPLETED"

        if (responseRequest.getAnswers() != null) {
            for (ChecklistAnswer answer : responseRequest.getAnswers()) {
                answer.setResponse(response);
                response.getAnswers().add(answer);
            }
        }

        return responseRepository.save(response);
    }

    public List<ChecklistResponse> getResponsesByCampus(Long campusId) {
        Campus campus = campusRepository.findById(campusId)
                .orElseThrow(() -> new RuntimeException("Campus not found"));
        return responseRepository.findByCampus(campus);
    }

    public List<ChecklistResponse> getResponses() {
        return responseRepository.findAll();
    }

    @Transactional
    public void deleteTemplate(Long id) {
        if (!templateRepository.existsById(id)) {
            throw new RuntimeException("Template not found");
        }
        templateRepository.deleteById(id);
    }

    @Transactional
    public void deleteResponse(Long id) {
        if (!responseRepository.existsById(id)) {
            throw new RuntimeException("Response not found");
        }
        responseRepository.deleteById(id);
    }

    public Map<String, Object> getChecklistStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalTemplates", templateRepository.count());
        stats.put("totalResponses", responseRepository.count());
        stats.put("completed", responseRepository.countByStatus("COMPLETED"));
        stats.put("draft", responseRepository.countByStatus("DRAFT"));
        return stats;
    }
}

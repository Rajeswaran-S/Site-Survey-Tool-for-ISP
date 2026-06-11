package com.example.loginsystem.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;

@Entity
@Data
@Table(name = "checklist_items")
public class ChecklistItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id")
    @JsonIgnore
    @ToString.Exclude
    private ChecklistTemplate template;

    @Column(nullable = false, length = 1000)
    private String question;

    @Column(nullable = false)
    private String type; // e.g., TEXT, BOOLEAN, MULTIPLE_CHOICE, PHOTO

    @Column(columnDefinition = "TEXT")
    private String options; // JSON or comma separated string for multiple choice options

    private Boolean isRequired = false;

    private Integer orderIndex;
}

package com.example.loginsystem.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;

@Entity
@Data
@Table(name = "checklist_answers")
public class ChecklistAnswer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "response_id", nullable = false)
    @JsonIgnore
    @ToString.Exclude
    private ChecklistResponse response;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "item_id", nullable = false)
    private ChecklistItem item;

    @Column(columnDefinition = "TEXT")
    private String textValue;

    private Boolean booleanValue;

    @Column(length = 2000)
    private String attachmentUrl; // For uploaded photo/file paths
}

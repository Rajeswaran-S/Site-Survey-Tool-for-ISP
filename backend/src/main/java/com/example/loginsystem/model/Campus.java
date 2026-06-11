package com.example.loginsystem.model;

import jakarta.persistence.*;
import lombok.Data;
import java.util.List;

@Entity
@Data
@Table(name = "campuses")
public class Campus {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    @ManyToOne
    @JoinColumn(name = "owner_id")
    private User owner;

    @OneToMany(mappedBy = "campus", cascade = CascadeType.ALL)
    private List<Building> buildings;

    @ManyToMany(mappedBy = "accessibleCampuses")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private java.util.Set<User> sharedUsers = new java.util.HashSet<>();
}

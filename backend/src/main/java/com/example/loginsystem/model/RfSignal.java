package com.example.loginsystem.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Data
@Table(name = "rf_signals")
public class RfSignal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String ssid;
    private String bssid;
    private Double signalStrength; // dBm
    private String channel;
    private Double frequency;

    // Spatial coordinates
    private Double latitude;
    private Double longitude;
    private Double x; // Local X coordinate for floor plan
    private Double y; // Local Y coordinate for floor plan

    private String source; // e.g., Vistumbler, Kismet, SPLAT!

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "floor_id")
    @JsonIgnore
    private Floor floor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campus_id")
    @JsonIgnore
    private Campus campus;

    private LocalDateTime recordedAt;

    @PrePersist
    protected void onCreate() {
        if (recordedAt == null) {
            recordedAt = LocalDateTime.now();
        }
    }
}

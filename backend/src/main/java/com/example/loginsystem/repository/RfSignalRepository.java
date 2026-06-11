package com.example.loginsystem.repository;

import com.example.loginsystem.model.RfSignal;
import com.example.loginsystem.model.Floor;
import com.example.loginsystem.model.Campus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RfSignalRepository extends JpaRepository<RfSignal, Long> {
    List<RfSignal> findByFloor(Floor floor);
    List<RfSignal> findByCampus(Campus campus);
    long countByXIsNotNullAndYIsNotNull();
}

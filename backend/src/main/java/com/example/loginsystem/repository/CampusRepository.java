package com.example.loginsystem.repository;

import com.example.loginsystem.model.Campus;
import com.example.loginsystem.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CampusRepository extends JpaRepository<Campus, Long> {
    java.util.List<Campus> findByOwner(User owner);
}

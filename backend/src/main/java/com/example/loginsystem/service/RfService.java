package com.example.loginsystem.service;

import com.example.loginsystem.model.RfSignal;
import com.example.loginsystem.model.Floor;
import com.example.loginsystem.model.Campus;
import com.example.loginsystem.repository.RfSignalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

@Service
public class RfService {

    @Autowired
    private RfSignalRepository rfSignalRepository;

    public List<RfSignal> parseVistumbler(MultipartFile file, Floor floor, Campus campus) throws Exception {
        List<RfSignal> signals = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String line;
            boolean headerSkipped = false;
            while ((line = reader.readLine()) != null) {
                if (!headerSkipped) {
                    headerSkipped = true;
                    continue;
                }
                String[] parts = line.split(",");
                if (parts.length < 5) continue;

                RfSignal signal = new RfSignal();
                signal.setSsid(parts[0].replace("\"", ""));
                signal.setBssid(parts[1].replace("\"", ""));
                signal.setSignalStrength(Double.parseDouble(parts[2].replace("\"", "")));
                signal.setChannel(parts[3].replace("\"", ""));
                
                // Detect if it's GPS (Lat/Long) or Local (X/Y)
                if (parts.length >= 6) {
                    try {
                        String sVal1 = parts[4].replace("\"", "").trim();
                        String sVal2 = parts[5].replace("\"", "").trim();
                        
                        if (!sVal1.isEmpty() && !sVal2.isEmpty()) {
                            double val1 = Double.parseDouble(sVal1);
                            double val2 = Double.parseDouble(sVal2);
                            
                            // Simple heuristic: if values are between 0 and 1, they are likely local X/Y
                            if (val1 >= 0 && val1 <= 1 && val2 >= 0 && val2 <= 1) {
                                signal.setX(val1);
                                signal.setY(val2);
                            } else {
                                signal.setLatitude(val1);
                                signal.setLongitude(val2);
                            }
                        }
                    } catch (NumberFormatException e) {
                        System.err.println("Invalid coordinate values: " + line);
                    }
                }

                signal.setSource("Vistumbler");
                signal.setFloor(floor);
                signal.setCampus(campus);
                signals.add(signal);
            }
        }
        System.out.println("Imported " + signals.size() + " signals from Vistumbler file.");
        return rfSignalRepository.saveAll(signals);
    }

    public List<RfSignal> parseKismet(MultipartFile file, Floor floor, Campus campus) throws Exception {
        // Placeholder for Kismet XML/JSON parsing
        // For simplicity, we'll assume a JSON-like structure or similar CSV for now
        // Advanced XML parsing with Jackson/DOM could be added here
        return new ArrayList<>();
    }

    public List<RfSignal> parseSplat(MultipartFile file, Floor floor, Campus campus) throws Exception {
        // SPLAT! often exports path loss data or visual overlays
        // This would parse the propagation results
        return new ArrayList<>();
    }

    public List<RfSignal> getSignalsByFloor(Floor floor) {
        return rfSignalRepository.findByFloor(floor);
    }

    public List<RfSignal> getSignalsByCampus(Campus campus) {
        return rfSignalRepository.findByCampus(campus);
    }
}

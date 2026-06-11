package com.example.loginsystem;

import com.example.loginsystem.model.RfSignal;
import com.example.loginsystem.service.RfService;
import com.example.loginsystem.repository.RfSignalRepository;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;

@SpringBootTest
public class RfServiceTests {

    @Mock
    private RfSignalRepository rfSignalRepository;

    @InjectMocks
    private RfService rfService;

    @Test
    public void testParseVistumbler() throws Exception {
        String csvContent = "SSID,BSSID,Signal,Channel,Latitude,Longitude\n" +
                            "\"TestWiFi\",\"00:11:22:33:44:55\",\"-45\",\"6\",\"40.7128\",\"-74.0060\"";
        MockMultipartFile file = new MockMultipartFile("file", "test.csv", "text/csv", csvContent.getBytes());

        when(rfSignalRepository.saveAll(anyList())).thenAnswer(i -> i.getArguments()[0]);

        List<RfSignal> result = rfService.parseVistumbler(file, null, null);

        assertEquals(1, result.size());
        assertEquals("TestWiFi", result.get(0).getSsid());
        assertEquals(-45.0, result.get(0).getSignalStrength());
        assertEquals("6", result.get(0).getChannel());
        assertEquals(40.7128, result.get(0).getLatitude());
    }
}

package com.example.loginsystem.service;

import com.example.loginsystem.model.ChecklistAnswer;
import com.example.loginsystem.model.ChecklistResponse;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Service
public class ReportService {

    public byte[] generateChecklistReport(ChecklistResponse response) {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();

        try {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            // Title
            Paragraph title = new Paragraph("Checklist Report: " + response.getTemplate().getTitle())
                    .setBold()
                    .setFontSize(18)
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(title);

            // Meta Info
            document.add(new Paragraph("Status: " + response.getStatus()));
            String submittedBy = response.getSubmittedBy() != null ? response.getSubmittedBy().getUsername() : "Unknown";
            document.add(new Paragraph("Submitted By: " + submittedBy));
            
            if (response.getCampus() != null) {
                document.add(new Paragraph("Campus: " + response.getCampus().getName()));
            }

            if (response.getUpdatedAt() != null) {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
                document.add(new Paragraph("Date: " + response.getUpdatedAt().format(formatter)));
            }

            document.add(new Paragraph("\n"));

            // Table for Answers
            float[] columnWidths = {5, 5};
            Table table = new Table(UnitValue.createPercentArray(columnWidths)).useAllAvailableWidth();

            Cell header1 = new Cell().add(new Paragraph("Question").setBold());
            Cell header2 = new Cell().add(new Paragraph("Answer").setBold());
            table.addHeaderCell(header1);
            table.addHeaderCell(header2);

            if (response.getAnswers() != null) {
                for (ChecklistAnswer answer : response.getAnswers()) {
                    table.addCell(new Cell().add(new Paragraph(answer.getItem().getQuestion())));
                    
                    String answerText = answer.getTextValue();
                    if (answerText == null) {
                        if (answer.getBooleanValue() != null) {
                            answerText = answer.getBooleanValue() ? "Yes / True" : "No / False";
                        } else {
                            answerText = "";
                        }
                    }
                    table.addCell(new Cell().add(new Paragraph(answerText)));
                }
            }

            document.add(table);
            document.close();

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Error generating PDF report", e);
        }

        return baos.toByteArray();
    }
}

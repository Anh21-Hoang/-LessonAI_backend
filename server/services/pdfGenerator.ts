import jsPDF from 'jspdf';
import { GeneratedLessonPlan, Worksheet } from './openai';

export class PDFGeneratorService {
  generateLessonPlanPDF(lessonPlan: GeneratedLessonPlan, metadata: any): Buffer {
    const pdf = new jsPDF();
    let yPosition = 20;

    // Header
    pdf.setFontSize(20);
    pdf.text('GIÁO ÁN STEAM - LYDINC', 20, yPosition);
    yPosition += 15;

    pdf.setFontSize(12);
    pdf.text(`Tiêu đề: ${metadata.title}`, 20, yPosition);
    yPosition += 8;
    pdf.text(`Môn học: ${metadata.subject}`, 20, yPosition);
    yPosition += 8;
    pdf.text(`Độ tuổi: ${metadata.ageGroup}`, 20, yPosition);
    yPosition += 15;

    // Overview
    pdf.setFontSize(14);
    pdf.text('TỔNG QUAN CHƯƠNG TRÌNH', 20, yPosition);
    yPosition += 10;
    
    pdf.setFontSize(10);
    const overviewLines = pdf.splitTextToSize(lessonPlan.overview, 170);
    pdf.text(overviewLines, 20, yPosition);
    yPosition += overviewLines.length * 5 + 10;

    // Objectives
    pdf.setFontSize(14);
    pdf.text('MỤC TIÊU HỌC TẬP', 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    lessonPlan.objectives.forEach((objective, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(`${index + 1}. ${objective}`, 25, yPosition);
      yPosition += 8;
    });

    // Weekly breakdown
    yPosition += 10;
    lessonPlan.weeklyBreakdown.forEach((week, index) => {
      if (yPosition > 200) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(12);
      pdf.text(`TUẦN ${week.week}: ${week.topic}`, 20, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      week.activities.forEach((activity) => {
        if (yPosition > 250) {
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(`• ${activity.name} (${activity.duration} phút)`, 25, yPosition);
        yPosition += 6;
        const descLines = pdf.splitTextToSize(activity.description, 150);
        pdf.text(descLines, 30, yPosition);
        yPosition += descLines.length * 5 + 5;
      });
      yPosition += 10;
    });

    // Materials
    if (yPosition > 200) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(14);
    pdf.text('VẬT LIỆU CẦN THIẾT', 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    lessonPlan.materials.forEach((material) => {
      pdf.text(`• ${material}`, 25, yPosition);
      yPosition += 6;
    });

    return Buffer.from(pdf.output('arraybuffer'));
  }

  generateWorksheetPDF(worksheets: Worksheet[], metadata: any): Buffer {
    const pdf = new jsPDF();
    let yPosition = 20;

    worksheets.forEach((worksheet, worksheetIndex) => {
      if (worksheetIndex > 0) {
        pdf.addPage();
        yPosition = 20;
      }

      // Header
      pdf.setFontSize(16);
      pdf.text(worksheet.title, 20, yPosition);
      yPosition += 10;

      pdf.setFontSize(12);
      pdf.text(`Phần: ${worksheet.section}`, 20, yPosition);
      yPosition += 15;

      // Instructions
      pdf.setFontSize(10);
      const instructionLines = pdf.splitTextToSize(worksheet.instructions, 170);
      pdf.text(instructionLines, 20, yPosition);
      yPosition += instructionLines.length * 5 + 15;

      // Activities
      worksheet.activities.forEach((activity, activityIndex) => {
        if (yPosition > 250) {
          pdf.addPage();
          yPosition = 20;
        }

        pdf.setFontSize(12);
        pdf.text(`Câu ${activityIndex + 1}: (${activity.points} điểm)`, 20, yPosition);
        yPosition += 8;

        pdf.setFontSize(10);
        const questionLines = pdf.splitTextToSize(activity.question, 170);
        pdf.text(questionLines, 20, yPosition);
        yPosition += questionLines.length * 5 + 5;

        if (activity.options) {
          activity.options.forEach((option, optionIndex) => {
            pdf.text(`${String.fromCharCode(65 + optionIndex)}. ${option}`, 25, yPosition);
            yPosition += 6;
          });
        }

        yPosition += 10;
      });
    });

    return Buffer.from(pdf.output('arraybuffer'));
  }

  generatePreparationGuidePDF(lessonPlan: GeneratedLessonPlan, metadata: any): Buffer {
    const pdf = new jsPDF();
    let yPosition = 20;

    // Header
    pdf.setFontSize(20);
    pdf.text('HƯỚNG DẪN CHUẨN BỊ CHO GIÁO VIÊN', 20, yPosition);
    yPosition += 20;

    pdf.setFontSize(14);
    pdf.text('CÁC BƯỚC CHUẨN BỊ', 20, yPosition);
    yPosition += 15;

    pdf.setFontSize(10);
    lessonPlan.preparationSteps.forEach((step, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }
      
      const stepLines = pdf.splitTextToSize(`${index + 1}. ${step}`, 170);
      pdf.text(stepLines, 20, yPosition);
      yPosition += stepLines.length * 5 + 8;
    });

    // Materials checklist
    yPosition += 15;
    if (yPosition > 200) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(14);
    pdf.text('DANH SÁCH KIỂM TRA VẬT LIỆU', 20, yPosition);
    yPosition += 15;

    pdf.setFontSize(10);
    lessonPlan.materials.forEach((material) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(`☐ ${material}`, 20, yPosition);
      yPosition += 8;
    });

    return Buffer.from(pdf.output('arraybuffer'));
  }
}

export const pdfGeneratorService = new PDFGeneratorService();


import { GoogleGenAI, Type } from "@google/genai";
import { Student, LearningStyle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getStudentInsights = async (student: Student): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Act as a professional educational psychologist. Analyze ${student.name}'s performance:
        - Math: ${student.marks.mathematics}, Science: ${student.marks.science}
        - English: ${student.marks.english}, History: ${student.marks.history}, Art: ${student.marks.art}
        - Average: ${student.average.toFixed(1)}%, Grade: ${student.grade}
        
        Provide:
        1. A 2-sentence summary of their learning profile.
        2. One specific "Superpower" identified from the marks.
        3. Two actionable, non-generic study tips for their weakest subjects.
        Keep it encouraging and professional.
      `,
    });
    return response.text || "No insights available.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to fetch AI insights.";
  }
};

export const getClassAnalytics = async (students: Student[]): Promise<string> => {
  if (students.length === 0) return "Add students to generate class-wide analytics.";
  
  const classAvg = students.reduce((acc, s) => acc + s.average, 0) / students.length;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Analyze this class data for ${students.length} students. Class Average: ${classAvg.toFixed(1)}%.
        Student Summary: ${JSON.stringify(students.map(s => ({ n: s.name, m: s.marks, avg: s.average })))}
        
        Provide a "Teacher's Strategy Brief":
        - Identify the most concerning subject across the whole class.
        - List 3 students who are "Hidden Gems" (high potential but inconsistent).
        - Give 2 pedagogical recommendations for the next month.
      `,
    });
    return response.text || "No insights available.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to fetch class analytics.";
  }
};

export const getStudyGroupSuggestions = async (students: Student[]): Promise<string> => {
  if (students.length < 3) return "Need at least 3 students to suggest study groups.";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Create collaborative 3-4 person study groups for these students:
        ${JSON.stringify(students.map(s => ({ name: s.name, strengths: Object.entries(s.marks).sort((a,b) => b[1]-a[1])[0][0], weaknesses: Object.entries(s.marks).sort((a,b) => a[1]-b[1])[0][0] })))}
        
        Rules:
        - Pair students strong in one area with students weak in that area.
        - Group them based on complementary skills.
        - Provide a short "Group Objective" for each suggested group.
        Keep the format clean and professional.
      `,
    });
    return response.text || "Unable to generate groups.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate group insights.";
  }
};

export const generateStudyPlan = async (
  student: Student, 
  hoursPerWeek: number, 
  intensity: string,
  learningStyle: LearningStyle
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `
        Act as an Elite Academic Performance Architect. Design a high-impact, personalized Study Plan for ${student.name}.
        
        Data Context:
        Scores: ${JSON.stringify(student.marks)}
        Average: ${student.average.toFixed(1)}% | Grade: ${student.grade}
        Time Budget: ${hoursPerWeek} hours/week
        Intensity Profile: ${intensity}
        Learning Style: ${learningStyle}

        Task: Generate a JSON structured recovery roadmap.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weaknessAnalysis: { type: Type.STRING, description: "Detailed analysis of scores below 60%" },
            recoveryObjectives: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 specific goals" },
            dailySchedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                  duration: { type: Type.NUMBER, description: "Hours for this day" }
                },
                required: ["day", "topics", "duration"]
              }
            },
            activeRecallTechniques: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: `Techniques specifically for ${learningStyle} learners`
            },
            monthlyMilestones: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["weaknessAnalysis", "recoveryObjectives", "dailySchedule", "activeRecallTechniques", "monthlyMilestones"]
        }
      }
    });
    return response.text || "";
  } catch (error) {
    console.error("Study Plan Error:", error);
    return "";
  }
};

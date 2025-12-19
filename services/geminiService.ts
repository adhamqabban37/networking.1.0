
import { GoogleGenAI, Type } from "@google/genai";
import { NetworkDevice, GeminiAnalysis } from "../types";

export const analyzeNetwork = async (devices: NetworkDevice[]): Promise<GeminiAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze this network device list for a corporate office environment.
    Identify security risks (e.g., exposed ports like 22 or 3389), vendor inconsistencies, and connectivity health.
    
    Device Data:
    ${JSON.stringify(devices.map(d => ({ ip: d.ip, hostname: d.hostname, ports: d.openPorts, vendor: d.vendor, status: d.status })))}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            securityScore: { type: Type.NUMBER, description: "Scale 0-100, where 100 is perfectly secure" },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            vulnerabilities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  deviceIp: { type: Type.STRING },
                  risk: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                  description: { type: Type.STRING }
                },
                required: ['deviceIp', 'risk', 'description']
              }
            },
            summary: { type: Type.STRING }
          },
          required: ['securityScore', 'recommendations', 'vulnerabilities', 'summary']
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis failed:", error);
    // Fallback static analysis if API fails
    return {
      securityScore: 85,
      summary: "AI analysis is currently unavailable. Displaying heuristics-based report.",
      recommendations: ["Check all SSH/RDP ports for unauthorized access", "Update firmware on IoT devices"],
      vulnerabilities: devices.filter(d => d.openPorts.includes(22)).map(d => ({
        deviceIp: d.ip,
        risk: 'Medium',
        description: 'Exposed SSH port (22) detected.'
      }))
    };
  }
};

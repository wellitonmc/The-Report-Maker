import { GoogleGenAI, Type } from "@google/genai";
import { ReportData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMedia = async (
  base64Data: string,
  mimeType: string
): Promise<ReportData> => {
  
  // Define the expected schema for the output
  // We want a strict structure for the dashboard
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "Um título curto e profissional para o relatório.",
      },
      transcriptionSummary: {
        type: Type.STRING,
        description: "Um resumo conciso do que foi falado (transcrição resumida).",
      },
      executiveSummary: {
        type: Type.STRING,
        description: "Um relatório executivo completo, formatado em Markdown. Deve ser estruturado, analítico e focado em tomada de decisão.",
      },
      keyPoints: {
        type: Type.ARRAY,
        description: "Lista de pontos chave para a tabela analítica.",
        items: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING, description: "O tópico ou área." },
            details: { type: Type.STRING, description: "O que foi dito ou encontrado." },
            impact: { type: Type.STRING, description: "A implicação de negócio ou próximo passo." },
          },
          required: ["topic", "details", "impact"],
        },
      },
      mindMap: {
        type: Type.OBJECT,
        description: "Estrutura hierárquica para o mapa mental. O nó raiz é o tema central.",
        properties: {
          name: { type: Type.STRING },
          children: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                children: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                    }
                  }
                }
              }
            }
          }
        },
        required: ["name", "children"],
      },
    },
    required: ["title", "transcriptionSummary", "executiveSummary", "keyPoints", "mindMap"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          {
            text: `Você é um 'Report Maker' de classe mundial. Analise este arquivo de áudio/vídeo. 
            1. Realize uma análise profunda do conteúdo.
            2. Crie um resumo executivo estruturado usando Markdown (use negrito, listas, subtítulos).
            3. Extraia os dados principais para uma tabela analítica.
            4. Crie uma estrutura hierárquica de conceitos para um Mapa Mental.
            
            O tom deve ser profissional, corporativo e direto. Responda em Português.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "Você é um consultor sênior especializado em transformar reuniões e dados brutos em inteligência de negócios acionável.",
      },
    });

    if (!response.text) {
      throw new Error("Nenhuma resposta gerada pela IA.");
    }

    const data: ReportData = JSON.parse(response.text);
    return data;

  } catch (error) {
    console.error("Erro na análise Gemini:", error);
    throw error;
  }
};
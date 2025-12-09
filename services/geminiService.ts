import { GoogleGenAI, Type } from "@google/genai";
import { FinancialItem, AiInsight } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeFinances = async (items: FinancialItem[], totalIncome: number, totalExpense: number): Promise<AiInsight> => {
  try {
    const summary = items.map(i => 
      `${i.type.toUpperCase()}: ${i.name} - R$${i.amount} (${i.frequency} ${i.installments ? `[${i.installments.current}/${i.installments.total}]` : ''})`
    ).join('\n');

    const savingsRate = ((totalIncome - totalExpense) / totalIncome) * 100;

    const prompt = `
      Você é o Obsidian Finance, uma IA futurista de finanças pessoais.
      Analise este resumo financeiro:
      Receita Total: R$${totalIncome}
      Despesa Total: R$${totalExpense}
      Taxa de Poupança: ${savingsRate.toFixed(1)}%
      
      Itens:
      ${summary}

      Forneça um conselho financeiro breve e técnico. Foque em fluxo de caixa, duração de dívidas ou otimização de economia.
      Use porcentagens e lógica de projeção onde possível. Responda em Português do Brasil.
      
      Saída estritamente em JSON:
      {
        "title": "Manchete curta estilo tech-noir (ex: 'LIQUIDEZ OTIMIZADA', 'VETOR DE DÍVIDA DETECTADO')",
        "content": "2-3 frases de conselho estratégico usando jargão técnico/financeiro.",
        "sentiment": "positive" | "negative" | "neutral"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                sentiment: { type: Type.STRING, enum: ['positive', 'negative', 'neutral'] }
            },
            required: ['title', 'content', 'sentiment']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const result = JSON.parse(text);
    
    return {
      title: result.title,
      content: result.content,
      sentiment: result.sentiment,
      timestamp: Date.now()
    };

  } catch (error) {
    console.error("Gemini Analysis Failed", error);
    return {
      title: "Link de Dados Instável",
      content: "Não foi possível processar a telemetria financeira. Mantenha a disciplina fiscal manualmente.",
      sentiment: "neutral",
      timestamp: Date.now()
    };
  }
};
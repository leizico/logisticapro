import { GoogleGenAI, Type } from "@google/genai";
import { Task, Address, DriverLocation } from '../types';

export const GeminiService = {
  async getAssistantResponse(query: string, tasks: Task[]): Promise<string> {
    if (!process.env.API_KEY) {
      return "Chave de API não configurada. Por favor, verifique o ambiente.";
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const tasksContext = tasks.map(t =>
        `- ID: ${t.id} (${t.type}) para ${t.customerName} em ${t.address.street}, ${t.address.number}. Status: ${t.status}. Prioridade: ${t.priority}. Itens: ${t.items.map(i => i.description).join(', ')}`
      ).join('\n');

      const systemInstruction = `Você é um assistente logístico inteligente para um motorista de entregas.
      Responda de forma concisa, útil e profissional.
      Use o contexto das tarefas atuais do motorista para responder perguntas sobre rota, prioridades ou resumo do dia.
      
      Lista de Tarefas Atuais:
      ${tasksContext}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: query,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      return response.text || "Não consegui processar sua solicitação.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Desculpe, ocorreu um erro ao consultar a inteligência artificial. Verifique sua conexão.";
    }
  },

  async optimizeRoute(tasks: Task[], startLocation?: { lat: number; lng: number }): Promise<string[]> {
    if (!process.env.API_KEY) {
      console.error("API Key missing");
      return tasks.map(t => t.id);
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const tasksData = tasks.map(t => ({
        id: t.id,
        customerName: t.customerName,
        priority: t.priority,
        address: {
          street: t.address.street,
          number: t.address.number,
          neighborhood: t.address.neighborhood,
          city: t.address.city,
          state: t.address.state,
          zip: t.address.zip,
          lat: t.address.lat,
          lng: t.address.lng
        }
      }));

      const startLocationPrompt = startLocation
        ? `A rota DEVE começar a partir da localização atual do usuário: { lat: ${startLocation.lat}, lng: ${startLocation.lng} }.`
        : 'A rota deve começar a partir da base de operações da empresa.';


      const prompt = `
        Atue como um Especialista em Logística e Roteirização.
        Organize as tarefas de entrega na sequência mais eficiente possível (Problema do Caixeiro Viajante Otimizado).

        Ponto de partida:
        ${startLocationPrompt}

        CRITÉRIOS RIGOROSOS DE OTIMIZAÇÃO:
        1. **Agrupamento Geográfico (CRÍTICO)**: Você DEVE agrupar entregas por CIDADE e BAIRRO. Evite ao máximo "ping-pong" entre cidades ou bairros distantes. Termine uma região antes de ir para a próxima.
        2. **Sequência Lógica**: Dentro de um mesmo bairro, ordene por proximidade de rua e número (CEP) para minimizar o deslocamento.
        3. **Prioridade**: Tarefas com prioridade 'ALTA' devem ser atendidas primeiro DENTRO do seu grupo geográfico (não faça o motorista cruzar a cidade só por uma prioridade se ele já estiver lá perto depois).
        4. **Dados Completos**: Utilize o endereço completo (Rua, Número, Bairro, Cidade, CEP) para determinar a localização exata e a melhor sequência.

        O objetivo é minimizar a distância total percorrida e o tempo de rota.

        Retorne APENAS um objeto JSON válido com a seguinte estrutura:
        { "sortedIds": ["id_tarefa_1", "id_tarefa_2", ...] }

        Dados das Tarefas:
        ${JSON.stringify(tasksData)}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text;
      if (!responseText) throw new Error("Sem resposta da IA");

      const parsed = JSON.parse(responseText);
      return parsed.sortedIds || tasks.map(t => t.id);

    } catch (error) {
      console.error("Erro na otimização:", error);
      return tasks.map(t => t.id);
    }
  },

  async enrichAddressWithAI(partialAddress: Omit<Address, 'lat' | 'lng'>): Promise<Address> {
    if (!process.env.API_KEY) {
      console.error("API Key missing for address enrichment.");
      return { ...partialAddress };
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
        Com base no endereço fornecido, encontre e retorne os dados geográficos completos.
        O endereço pode estar incompleto ou com pequenos erros. Corrija-o se necessário.
        
        Endereço de Entrada:
        ${JSON.stringify(partialAddress)}

        Retorne APENAS um objeto JSON válido com a seguinte estrutura:
        {
          "street": "string",
          "number": "string",
          "city": "string",
          "state": "string",
          "zip": "string",
          "lat": number,
          "lng": number,
          "ibgeCode": "string"
        }
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const responseText = response.text;
      if (!responseText) throw new Error("AI returned no response for address enrichment.");

      const enrichedData = JSON.parse(responseText);

      return {
        street: enrichedData.street || partialAddress.street,
        number: enrichedData.number || partialAddress.number,
        city: enrichedData.city || partialAddress.city,
        state: enrichedData.state || partialAddress.state,
        zip: enrichedData.zip || partialAddress.zip,
        lat: enrichedData.lat,
        lng: enrichedData.lng,
        ibgeCode: enrichedData.ibgeCode,
      };
    } catch (error) {
      console.error("Error enriching address with AI:", error);
      // Fallback to original address if AI fails
      return { ...partialAddress };
    }
  }
};
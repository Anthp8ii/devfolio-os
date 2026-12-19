const fs = require('fs');
let text = fs.readFileSync('/app/applet/components/NeuralForge.tsx', 'utf8');

const replacement = `
        try {
            const ai = new GoogleGenAI({
                apiKey: import.meta.env.VITE_GEMINI_API_KEY || "",
                httpOptions: { headers: { "User-Agent": "aistudio-build" } }
            });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: \`Generate a clean, high-performance TypeScript implementation for this concept: "\${primitive}". Include professional documentation comments explaining the logic. Wrap it in a markdown code block. Also include a 1-sentence 'Technical Analysis'.\`
            });
            setForgedLogic(response.text || "Synthesis failure. Please try again.");
        } catch (err) {
            setError("Connection failed. Please check your API key configuration.");
        } finally {
            setIsForging(false);
        }
    };
`;

const lines = text.split('\n');
lines.splice(16, 9, replacement);
fs.writeFileSync('/app/applet/components/NeuralForge.tsx', lines.join('\n'));

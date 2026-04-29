import openai from "../config/openai.js";

export const generateResponse = async (req, res) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({ error: "Query is required." });
  }

  const prompt = `
You are a medical assistant in Bangladesh.

The user searched for: "${query}"

Your job is to:
1. Try to find the correct medicine based on brand name, company name, or generic name.
2. If the user made a typo or used a misspelled word, try to predict the closest match.
3. Return the result in valid JSON format only. Do NOT explain anything or include markdown.

Format:
{
  "predict": [true | false], // true if guessed based on typo or fuzzy input
  "<inputName>": {
    "name": "[Correct Brand Name] ([Generic Name])",
    "description": "[Short description]",
    "usage": "[What it's used for]",
    "dosage": "[Common dosage for adults]",
    "sideEffects": ["Side effect 1", "Side effect 2"],
    "alternatives": ["Alternative 1", "Alternative 2"]
  }
}

If the input is not recognized, return:
{
  "predict": false,
  "${query.toLowerCase()}": {
    "error": "Medicine not found or not recognized."
  }
}
`;

  try {
    const response = await openai.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [{ role: "user", content: prompt }],
    });

    // Parse the string content to a JS object
    let cleanResult;
    try {
      cleanResult = JSON.parse(response.choices[0].message.content);
    } catch (e) {
      // If parsing fails, send the raw string as fallback
      cleanResult = { raw: response.choices[0].message.content };
    }

    res.json(cleanResult);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch medicine info." });
  }
};

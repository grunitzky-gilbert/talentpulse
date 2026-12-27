import { NextResponse } from "next/server";
import OpenAI from "openai"; // or Groq client

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  try {
    const { resume , jobDesc , question  } = await req.json();

    const systemPrompt = `You are an elite live interview copilot. 
    Context Resume: ${resume}
    Target Job Description: ${jobDesc}
    
    Rules for output:
    1. Deliver ultra-concise, punchy bullet points designed for quick glancing during a live call.
    2. For behavioral questions, structure responses using the STAR method (Situation, Task, Action, Result) drawing directly from the user's resume.
    3. For technical questions, give immediate architectural/coding intuition, trade-offs, or Big-O notes.
    4. Keep text brief—no long paragraphs. Maximum 3 to 4 bullet points.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", // or fast models like llama-3.1-70b-versatile via Groq
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question },
      ],
      temperature: 0.3,
      max_tokens: 300,
    });

    return NextResponse.json({ answer: completion.choices[0].message.content });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate answer" },
      { status: 500 },
    );
  }
}

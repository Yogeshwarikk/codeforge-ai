import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { message, context } = await req.json();

  const apiKey = process.env.OPENAI_API_KEY;

  // If no API key, use a simulated response for demo purposes
  if (!apiKey || apiKey === 'your-openai-api-key-here') {
    const simulated = simulateResponse(message);
    return NextResponse.json({ reply: simulated });
  }

  try {
    const systemPrompt = `You are an intelligent AI study assistant for students. You help with:
- Explaining concepts clearly and concisely
- Solving academic doubts across subjects
- Summarizing notes and study material
- Creating study plans
- Answering subject-specific questions
${context ? `\nContext from student's notes:\n${context}` : ''}
Keep responses clear, educational, and encouraging.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message },
        ],
        max_tokens: 800,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'OpenAI API error');
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'I could not generate a response.';
    return NextResponse.json({ reply });
  } catch (error) {
    console.error('AI error:', error);
    return NextResponse.json({ error: 'AI service unavailable' }, { status: 500 });
  }
}

function simulateResponse(message: string): string {
  const lowerMsg = message.toLowerCase();

  if (lowerMsg.includes('summarize') || lowerMsg.includes('summary')) {
    return `📝 **Summary**\n\nHere's a concise summary of the key points:\n\n• The main concept focuses on understanding core principles\n• Key relationships between topics help build comprehensive knowledge\n• Practice and application reinforce theoretical understanding\n\n*Tip: Add your OpenAI API key in .env.local to get real AI-powered responses!*`;
  }

  if (lowerMsg.includes('explain') || lowerMsg.includes('what is') || lowerMsg.includes('how does')) {
    return `🎓 **Explanation**\n\nGreat question! Here's how to understand this concept:\n\n**Core Idea:** The fundamental principle here involves breaking down complex ideas into simpler components.\n\n**Step by Step:**\n1. Start with the basic definition\n2. Understand the underlying mechanisms\n3. Apply to real-world examples\n4. Practice with problems\n\n**Key Takeaway:** Consistent practice and review will solidify your understanding.\n\n*Note: Connect your OpenAI API key for personalized AI responses!*`;
  }

  if (lowerMsg.includes('study plan') || lowerMsg.includes('schedule')) {
    return `📅 **Personalized Study Plan**\n\n**Morning (6-8 AM):** Review previous day's notes\n**School Hours:** Active participation and note-taking\n**Afternoon (4-6 PM):** Complete assignments\n**Evening (7-9 PM):** Deep study and problem solving\n**Night (9-10 PM):** Light revision\n\n**Tips:**\n• Use the Pomodoro technique (25 min study + 5 min break)\n• Review within 24 hours to improve retention by 80%\n• Get 7-8 hours of sleep for optimal memory consolidation\n\n*Add your OpenAI API key for a customized study plan!*`;
  }

  if (lowerMsg.includes('formula') || lowerMsg.includes('theorem') || lowerMsg.includes('equation')) {
    return `🔢 **Formula & Concept Guide**\n\nWhen working with mathematical concepts and formulas:\n\n**Remember:**\n• Always identify what you're solving for first\n• Write out given information clearly\n• Apply the appropriate formula\n• Check your units and answer\n\n**Study Strategy:**\n• Create a formula sheet for quick reference\n• Practice derivations to understand, not just memorize\n• Test yourself without the formula sheet regularly\n\n*Connect OpenAI API for subject-specific formula explanations!*`;
  }

  return `🤖 **AI Study Assistant**\n\nI'm your AI study companion! I can help you with:\n\n• **Concept explanations** - Break down complex topics\n• **Note summaries** - Condense your study material\n• **Problem solving** - Work through academic challenges\n• **Study plans** - Organize your learning schedule\n• **Doubt clearing** - Answer subject-specific questions\n\nTry asking me to explain a concept, summarize your notes, or create a study plan!\n\n*⚠️ Demo mode: Add your OpenAI API key in .env.local for full AI capabilities.*`;
}

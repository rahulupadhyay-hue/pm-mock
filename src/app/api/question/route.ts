import { NextResponse } from 'next/server'

export async function POST() {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    // fallback to a local question if no key yet
    return NextResponse.json({ 
      question: 'Pick a north star metric for a ride-hailing app and defend it.',
      question_type: 'Metrics & Strategy'
    })
  }

  const prompt = `You are an interviewer for a Product Manager role.
Ask ONE interview question only.
Randomize between product design, prioritization, metrics, guesstimates, strategy, execution, and leadership.
Output plain text, no preface.`

  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 500
    })
  })

  const data = await r.json()
  const text = data?.choices?.[0]?.message?.content?.trim() || 'Design an MVP for improving retention in a meditation app.'

  return NextResponse.json({ 
    question: text,
    question_type: 'Product Design'
  })
}

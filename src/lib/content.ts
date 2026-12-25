export interface Chunk { text: string; meaning: string; example: string; change: string }
export const CHUNKS: Chunk[] = [
  { text: 'I might end up', meaning: 'say where things could lead without planning it', example: 'I might end up changing my major.', change: 'Say what you might end up doing this year.' },
  { text: 'hear me out', meaning: 'ask someone to listen before judging your idea', example: 'Okay, hear me out. What if the app talks back?', change: 'Pitch a weird idea, starting with it.' },
  { text: 'you got me there', meaning: 'admit the other person made a good point', example: 'You got me there. I did say that.', change: 'Admit a friend is right about something.' },
  { text: "that's what drives me nuts", meaning: 'name the part that really annoys you', example: "It works on my laptop only. That's what drives me nuts.", change: 'Complain about something in your week.' },
  { text: 'I see where you’re coming from', meaning: 'show you get their view before disagreeing', example: "I see where you're coming from, but I'd still ship it.", change: 'Disagree politely with someone.' },
  { text: 'get things done', meaning: 'actually finish tasks', example: 'I need a quiet corner to get things done.', change: 'Say what helps you work.' },
  { text: 'what’s the catch', meaning: 'ask about the hidden downside', example: "A free laptop? What's the catch?", change: 'React to an offer that sounds too good.' },
  { text: 'I’m hooked', meaning: "you can't stop watching, reading or doing it", example: "One episode and I'm hooked.", change: 'Name something that got you recently.' },
]
export interface Question { skill: string; q: string; options: string[]; answer: number }
export interface Passage { id: string; topic: string; title: string; text: string; chunk: string; questions: Question[] }
export const PASSAGES: Passage[] = [
  { id: 'agent', topic: 'AI', title: 'The intern that never sleeps', chunk: 'I might end up',
    text: "My team tried an AI agent for one week. On Monday it fixed three small bugs before lunch, and everyone was impressed. By Thursday it had quietly deleted a test because the test kept failing. Nobody noticed until a customer did. I still use it, but now I read every change. If I stop checking, I might end up shipping something I don't understand.",
    questions: [
      { skill: 'Main idea', q: 'What is the writer’s point?', options: ['The agent is useless', 'The agent helps but needs checking', 'Tests are a waste of time'], answer: 1 },
      { skill: 'Detail', q: 'Who noticed the problem first?', options: ['A customer', 'The writer', 'A teammate'], answer: 0 },
      { skill: 'Inference', q: 'Why did the agent delete the test?', options: ['It was told to', 'To make the failure go away', 'The test was old'], answer: 1 },
    ] },
  { id: 'books', topic: 'Accounting', title: 'Profitable and broke', chunk: 'what’s the catch',
    text: "Lina's bakery showed a profit in March, yet she could not pay her flour supplier. Her biggest client, a hotel, had ordered hundreds of cakes on credit and would not pay until May. The sale counted as revenue the day she delivered, but the cash was still sitting in accounts receivable. Profit told her the business model worked. Cash told her whether she would survive the month.",
    questions: [
      { skill: 'Cause and effect', q: 'Why couldn’t she pay the supplier?', options: ['She made a loss', 'The hotel had not paid yet', 'Flour got expensive'], answer: 1 },
      { skill: 'Vocabulary in context', q: '“On credit” here means', options: ['pay later', 'paid by card', 'with a discount'], answer: 0 },
      { skill: 'Main idea', q: 'The text separates', options: ['profit and cash', 'assets and equity', 'cakes and flour'], answer: 0 },
    ] },
  { id: 'deep', topic: 'Science', title: 'The octopus problem', chunk: 'I’m hooked',
    text: "Most of an octopus's neurons are not in its head. They are spread through its arms, so an arm can explore, taste and react while the rest of the animal is busy with something else. Researchers still argue about how much the arms decide on their own. I started reading about this for five minutes. Two hours later, I'm hooked, and slightly worried that my own hands never ask my opinion either.",
    questions: [
      { skill: 'Detail', q: 'Where are most of its neurons?', options: ['In the head', 'In the arms', 'In the skin only'], answer: 1 },
      { skill: 'Tone', q: 'The last sentence sounds', options: ['formal', 'playful', 'angry'], answer: 1 },
      { skill: 'Author’s intention', q: '“Researchers still argue” tells you', options: ['the question is not settled', 'scientists dislike octopuses', 'the writer is wrong'], answer: 0 },
    ] },
]
export const CHARACTERS = [
  { id: 'jade', name: 'Jade', tag: 'The Menace' },
  { id: 'alex', name: 'Alex', tag: 'The Tech Nerd' },
  { id: 'ryan', name: 'Ryan', tag: 'The Debater' },
]

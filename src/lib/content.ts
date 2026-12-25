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
  { id: 'club', topic: 'Student life', title: 'The meeting that could have been a text', chunk: 'hear me out',
    text: "Our club meeting ran for ninety minutes, and we decided exactly one thing: to meet again. Halfway through, Noura said, \"Okay, hear me out.\" She suggested that everyone write their update before we meet, so the room is only for arguments. Some people hated it because they enjoy talking. We tried it anyway. The next meeting took twenty minutes, and two members complained that they had nothing to do with their evening.",
    questions: [
      { skill: 'Detail', q: 'What did Noura suggest?', options: ['Cancel all meetings', 'Write updates beforehand', 'Meet twice a week'], answer: 1 },
      { skill: 'Tone', q: 'The story is mostly', options: ['dry and funny', 'sad', 'very formal'], answer: 0 },
      { skill: 'Inference', q: 'The idea worked because', options: ['talking time was saved for disagreements', 'fewer people came', 'nobody had opinions'], answer: 0 },
    ] },
  { id: 'start', topic: 'Startups', title: 'Free is not a price', chunk: 'what’s the catch',
    text: "When Sara offered her study app for free, two thousand students signed up in a week. Her friends called it a success. Then she asked for three dollars a month, and forty stayed. At first it felt like a disaster. But those forty sent her long messages about what was broken, and they came back every day. The free crowd had told her the idea sounded nice. The paying ones told her what it was worth.",
    questions: [
      { skill: 'Main idea', q: 'The point is that', options: ['free users show less than paying users', 'apps should never be free', 'students have no money'], answer: 0 },
      { skill: 'Detail', q: 'How many stayed after the price?', options: ['Two thousand', 'Forty', 'Three'], answer: 1 },
      { skill: 'Argument structure', q: 'The last two sentences', options: ['contrast two groups', 'list steps', 'apologize'], answer: 0 },
    ] },
  { id: 'sky', topic: 'Sci-Fi', title: 'Old light', chunk: 'you got me there',
    text: "My brother claims he lives in the present. I told him that sunlight is about eight minutes old when it reaches us, and some starlight left home before he was born. \"So the night sky is basically an old group chat,\" he said, \"and I'm reading it late.\" I wanted to correct him, but honestly, you got me there is all I could say.",
    questions: [
      { skill: 'Detail', q: 'How old is sunlight when it arrives?', options: ['About eight minutes', 'About eight seconds', 'About eight years'], answer: 0 },
      { skill: 'Inference', q: 'The brother compares the sky to a group chat because', options: ['messages can be read long after they were sent', 'stars talk to each other', 'he is bored'], answer: 0 },
      { skill: 'Personal connection', q: 'The writer ends up', options: ['accepting his point', 'winning the argument', 'leaving the room'], answer: 0 },
    ] },
]
export const PAIRS: [string, string, string][] = [
  ['ship','sheep','short i / long ee'], ['price','prize','s / z'], ['advice','advise','s / z'], ['fan','van','f / v'], ['pill','bill','p / b'],
  ['think','sink','th / s'], ['ship','chip','sh / ch'], ['work','worth','k / th'], ['breathe','breed','th / d'], ['quiet','quite','two syllables / one'],
  ['feeling','filling','long ee / short i'], ['though','tough','spelling: ough'],
]
export const FAMILIES: { base: string; gloss: string; words: { parts: [string, string, string]; say: string; job: string }[] }[] = [
  { base: 'predict', gloss: 'say what will happen: pre (before) + dict (say)', words: [
    { parts: ['', 'predict', ''], say: 'pre-DICT', job: 'verb' }, { parts: ['', 'predict', 'able'], say: 'pre-DICT-a-ble', job: 'adjective' },
    { parts: ['un', 'predict', 'able'], say: 'un-pre-DICT-a-ble', job: 'adjective: not' }, { parts: ['', 'predict', 'ion'], say: 'pre-DIC-tion', job: 'noun' },
    { parts: ['', 'predict', 'ability'], say: 'pre-dict-a-BIL-i-ty', job: 'noun: quality' } ] },
  { base: 'depreciate', gloss: 'lose value over time', words: [
    { parts: ['', 'depreciate', ''], say: 'de-PRE-ci-ate', job: 'verb' }, { parts: ['', 'depreciat', 'ion'], say: 'de-pre-ci-A-tion', job: 'noun' },
    { parts: ['', 'depreciat', 'ed'], say: 'de-PRE-ci-at-ed', job: 'past / adjective' } ] },
  { base: 'develop', gloss: 'grow or build something over time', words: [
    { parts: ['', 'develop', ''], say: 'de-VEL-op', job: 'verb' }, { parts: ['', 'develop', 'er'], say: 'de-VEL-op-er', job: 'noun: person' },
    { parts: ['', 'develop', 'ment'], say: 'de-VEL-op-ment', job: 'noun' }, { parts: ['under', 'develop', 'ed'], say: 'un-der-de-VEL-oped', job: 'adjective' } ] },
]
export const CHARACTERS = [
  { id: 'taylor', name: 'Taylor', tag: 'Your Coach' },
  { id: 'jade', name: 'Jade', tag: 'The Menace' },
  { id: 'alex', name: 'Alex', tag: 'The Tech Nerd' },
  { id: 'ryan', name: 'Ryan', tag: 'The Debater' },
  { id: 'sam', name: 'Sam', tag: 'The Curious One' },
  { id: 'morgan', name: 'Morgan', tag: 'The Accountant' },
  { id: 'casey', name: 'Casey', tag: 'The Social One' },
]

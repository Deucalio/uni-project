import { Emotion } from '@/types';

const quotes: Record<Emotion, string[]> = {
  happy: [
    { text: 'Happiness is not something ready-made. It comes from your own actions.', author: 'Dalai Lama' },
    { text: 'The most wasted of all days is one without laughter.', author: 'E.E. Cummings' },
    { text: 'Joy is the simplest form of gratitude.', author: 'Karl Barth' },
    { text: 'Keep smiling, because life is a beautiful thing and there is so much to smile about.', author: 'Marilyn Monroe' },
    { text: 'The secret of happiness is freedom. The secret of freedom is courage.', author: 'Thucydides' },
    { text: 'Happiness is when what you think, what you say, and what you do are in harmony.', author: 'Mahatma Gandhi' },
    { text: 'Count your age by friends, not years. Count your life by smiles, not tears.', author: 'John Lennon' },
  ].map(q => `"${q.text}" — ${q.author}`),

  sad: [
    { text: 'Even the darkest night will end and the sun will rise.', author: 'Victor Hugo' },
    { text: 'The pain you feel today is the strength you feel tomorrow.', author: 'Unknown' },
    { text: 'You are braver than you believe, stronger than you seem, and smarter than you think.', author: 'A.A. Milne' },
    { text: 'Stars can\'t shine without darkness.', author: 'Unknown' },
    { text: 'Every storm runs out of rain.', author: 'Maya Angelou' },
    { text: 'One small crack does not mean that you are broken, it means that you were put to the test.', author: 'Linda Poindexter' },
    { text: 'Tough times never last, but tough people do.', author: 'Robert H. Schuller' },
  ].map(q => `"${q.text}" — ${q.author}`),

  angry: [
    { text: 'Peace begins with a smile.', author: 'Mother Teresa' },
    { text: 'For every minute you remain angry, you give up sixty seconds of peace of mind.', author: 'Ralph Waldo Emerson' },
    { text: 'Holding onto anger is like drinking poison and expecting the other person to die.', author: 'Buddha' },
    { text: 'Breath is the bridge which connects life to consciousness, which unites your body to your thoughts.', author: 'Thich Nhat Hanh' },
    { text: 'In the middle of every difficulty lies opportunity.', author: 'Albert Einstein' },
    { text: 'Calm is a superpower. The ability to not overreact or take things personally keeps your mind clear.', author: 'Unknown' },
    { text: 'When another person makes you suffer, it is because he suffers deeply within himself.', author: 'Thich Nhat Hanh' },
  ].map(q => `"${q.text}" — ${q.author}`),

  neutral: [
    { text: 'Your time is limited. Don\'t waste it living someone else\'s life.', author: 'Steve Jobs' },
    { text: 'The future belongs to those who believe in the beauty of their dreams.', author: 'Eleanor Roosevelt' },
    { text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius' },
    { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
    { text: 'Small steps every day add up to massive results over time.', author: 'Unknown' },
    { text: 'Do something today that your future self will thank you for.', author: 'Sean Patrick Flanery' },
    { text: 'The journey of a thousand miles begins with one step.', author: 'Lao Tzu' },
  ].map(q => `"${q.text}" — ${q.author}`),

  surprised: [
    { text: 'Wonder is the beginning of wisdom.', author: 'Socrates' },
    { text: 'The world is full of magic things, patiently waiting for our senses to grow sharper.', author: 'W.B. Yeats' },
    { text: 'Stay curious. It will take you places you never expected.', author: 'Unknown' },
    { text: 'Every moment holds infinite possibilities.', author: 'Unknown' },
    { text: 'Be open to everything and attached to nothing.', author: 'Wayne Dyer' },
    { text: 'Life begins at the end of your comfort zone.', author: 'Neale Donald Walsch' },
    { text: 'The best things in life are unexpected — because there were no expectations.', author: 'Eli Khamarov' },
  ].map(q => `"${q.text}" — ${q.author}`),

  fearful: [
    { text: 'Courage is not the absence of fear, but the triumph over it.', author: 'Nelson Mandela' },
    { text: 'Everything you\'ve ever wanted is on the other side of fear.', author: 'George Addair' },
    { text: 'You gain strength, courage, and confidence by every experience in which you really stop to look fear in the face.', author: 'Eleanor Roosevelt' },
    { text: 'Don\'t be pushed around by the fears in your mind. Be led by the dreams in your heart.', author: 'Roy T. Bennett' },
    { text: 'Fear is only as deep as the mind allows.', author: 'Japanese Proverb' },
    { text: 'He who is not everyday conquering some fear has not learned the secret of life.', author: 'Ralph Waldo Emerson' },
    { text: 'You are safe. You are loved. And you are more capable than you know.', author: 'Unknown' },
  ].map(q => `"${q.text}" — ${q.author}`),
};

export const getQuoteForMood = (emotion: Emotion): string => {
  const moodQuotes = quotes[emotion];
  return moodQuotes[Math.floor(Math.random() * moodQuotes.length)];
};

export const getDailyQuote = (): string => {
  const allQuotes = Object.values(quotes).flat();
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return allQuotes[dayOfYear % allQuotes.length];
};

export default quotes;

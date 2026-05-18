import { Emotion } from '@/types';

const quotes: Record<Emotion, string[]> = {
  happy: [
    'That smile is useful data: today is ready for a brighter version of you.',
    'Let the good mood get some color on it. One tiny celebration counts.',
    'You found a spark. Spend it on something kind, bold, or beautifully silly.',
    'Joy gets stronger when you share a little of it with the room.',
    'Keep this feeling moving. A happy minute can start a very good hour.',
    'Your face just voted for sunshine, and honestly, the interface agrees.',
    'Let the momentum be light, loud, and full of color.',
  ],
  sad: [
    'A heavy moment still deserves a gentle place to land.',
    'You do not have to solve everything at once. Start with one kind breath.',
    'Low energy is not failure. It is a signal to move softly.',
    'Let the day be smaller for a while. Small can still be enough.',
    'You are allowed to need comfort before you need a plan.',
    'The next steady step matters more than the whole staircase.',
    'A quiet reset is still progress.',
  ],
  angry: [
    'The heat can pass through you without taking the wheel.',
    'Pause long enough for your next choice to belong to you.',
    'Your breath is the remote control. Turn the volume down one notch.',
    'Strong feelings are information, not instructions.',
    'Let your shoulders drop before you decide what comes next.',
    'Calm is not surrender. It is aim.',
    'Give the reaction a second to cool before it becomes a reply.',
  ],
  neutral: [
    'Steady is a powerful place to begin.',
    'A clear mind can make a small step feel easy.',
    'No rush, no drama. Just the next useful thing.',
    'Balance is not boring when it helps you move.',
    'Keep the pace simple and the attention honest.',
    'Tiny consistent choices build surprisingly large days.',
    'You are here, aware, and ready enough.',
  ],
  surprised: [
    'Curiosity just opened a window. Look through it.',
    'Unexpected moments can be invitations in disguise.',
    'Let wonder have a seat before certainty takes over.',
    'A new detail can change the whole map.',
    'Stay open. The next idea might arrive sideways.',
    'Surprise is proof that the day still has range.',
    'Follow the spark long enough to learn what it wants.',
  ],
  fearful: [
    'You can be afraid and still be safe in this moment.',
    'Bring your attention back to the room, then back to your breath.',
    'Fear is loud, but it is not the only voice here.',
    'Let one steady breath make the next one easier.',
    'You do not have to outrun the feeling. You can ground through it.',
    'Your body is asking for safety. Answer gently.',
    'The next minute only needs one calm choice.',
  ],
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

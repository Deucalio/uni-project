export interface Joke {
  setup: string;
  punchline: string;
  category: string;
}

const jokes: Joke[] = [
  // Coding jokes
  { setup: "Why do programmers prefer dark mode?", punchline: "Because light attracts bugs! 🐛", category: "coding" },
  { setup: "How many programmers does it take to change a light bulb?", punchline: "None. That's a hardware problem.", category: "coding" },
  { setup: "Why do Java programmers wear glasses?", punchline: "Because they don't C#! 👓", category: "coding" },
  { setup: "A SQL query walks into a bar, walks up to two tables and asks...", punchline: '"Can I join you?" 🍺', category: "coding" },
  { setup: "Why did the developer go broke?", punchline: "Because they used up all their cache! 💸", category: "coding" },
  { setup: "What's a programmer's favorite hangout spot?", punchline: "The Foo Bar! 🍻", category: "coding" },
  { setup: "Why did the programmer quit their job?", punchline: "They didn't get arrays! 😂", category: "coding" },
  { setup: "What do you call 8 hobbits?", punchline: "A hobbyte! 🧙", category: "coding" },
  { setup: "Why was the JavaScript developer sad?", punchline: "Because they didn't Node how to Express themselves! 😢", category: "coding" },
  { setup: "What's a computer's favorite snack?", punchline: "Microchips! 🍟", category: "coding" },
  { setup: "Why don't programmers like nature?", punchline: "It has too many bugs! 🐛", category: "coding" },
  { setup: "How do you comfort a JavaScript bug?", punchline: "You console it! 🖥️", category: "coding" },
  { setup: "What's the object-oriented way to become wealthy?", punchline: "Inheritance! 💰", category: "coding" },
  { setup: "Why did the git commit commit a crime?", punchline: "It couldn't resist a push! 🚀", category: "coding" },

  // Student life jokes
  { setup: "Why did the student eat their homework?", punchline: "The teacher told them it was a piece of cake! 🎂", category: "student" },
  { setup: "What do you call a student who studies 24/7?", punchline: "A myth. 📚", category: "student" },
  { setup: "Why is the math book always stressed?", punchline: "It has too many problems! 📐", category: "student" },
  { setup: "How does a student stay warm in class?", punchline: "By staying close to the RADIATOR-tor... ok I need sleep. 😴", category: "student" },
  { setup: "Why did the student bring a ladder to school?", punchline: "Because they wanted to go to HIGH school! 🏫", category: "student" },
  { setup: "What did the ocean say to the student?", punchline: "Nothing, it just waved! 🌊", category: "student" },
  { setup: "Why do students make good DJs?", punchline: "Because they know how to drop the bass... and the ball. 🎵", category: "student" },
  { setup: "What's the difference between a student and a pizza?", punchline: "A pizza can feed a family of four! 🍕", category: "student" },

  // General mood jokes
  { setup: "I told my computer I needed a break...", punchline: "Now it won't stop sending me Kit-Kat ads! 🍫", category: "mood" },
  { setup: "I'm on a seafood diet...", punchline: "I see food and I eat it! 🍕", category: "mood" },
  { setup: "Why don't scientists trust atoms?", punchline: "Because they make up everything! ⚛️", category: "mood" },
  { setup: "I told my doctor I broke my arm in two places...", punchline: "He said stop going to those places! 🏥", category: "mood" },
  { setup: "Why can't you give Elsa a balloon?", punchline: "Because she'll let it go! 🎈", category: "mood" },
  { setup: "What do you call cheese that isn't yours?", punchline: "Nacho cheese! 🧀", category: "mood" },
];

export const getRandomJoke = (): Joke => jokes[Math.floor(Math.random() * jokes.length)];

export const getJokeByCategory = (category: string): Joke => {
  const filtered = jokes.filter(j => j.category === category);
  return filtered[Math.floor(Math.random() * filtered.length)];
};

export default jokes;

# The Scent of 1986 — Story Bible and Script

Chapter 1: twenty days across Three Acts, summer 1986. Chapter 2: three days, summer 1987.
This file is the story source. `index.html` implements the full 20-day Chapter 1 + 9 signature scents + Chapter 2.

---

## How to read this file

- **NAME** — "line spoken out loud"
- **MAX** — (thought, never spoken)
- Lines already in the game are marked **[in game]**. Everything else is new.
- **CHOICE** blocks are the player's options. Each option lists its effect and its follow-up lines.
- `att` = Rine's attention, `voice` = how many times Max has chosen to speak, `mao` = money.
- Time windows use the in-game clock (07:00 to 22:00).

---

## 0. Rules of the story

### The three numbers

| Stat | Range | What it does |
|---|---|---|
| `att` | 0–100 | Rine's attention. Gates every Rine scene. |
| `voice` | 0–14 | Times Max chose to speak instead of staying silent. **This is the real story stat.** |
| `sparks` | 0–5 | Date stops that went well (day 6 only). |

### Attention thresholds

| `att` | Unlocks |
|---|---|
| 10 | Rine says good morning first. |
| 20 | She says yes to the town date. |
| 30 | She tells you about the old tree (osmanthus). |
| 40 | She lets you read one page of the scent diary. |
| 60 | She tells you the truth about Shanghai. |
| 80 | She tells you there are four pages about you. |

Attention comes from: first talk each day (+5), a perfume gift (+2 / +8 / +16 / +30 for 0 / 1 / 2 / 3 of her notes), and choices. Silence usually costs nothing. Sometimes it costs.

### Voice

Max's default is silence. Every scene gives him the option to say something. Speaking is always a risk: some lines land, some don't, a few land badly. But the ending counts them.

- `voice ≥ 8` — he learned to talk.
- `voice 4–7` — he learned a little.
- `voice ≤ 3` — he never did.

A perfect perfume with no voice does not get the best ending. See **Endings**.

### The 9 Signature Scents (plus 2 extra botanicals)

| Scent | Learned / Clued from | Means |
|---|---|---|
| Jasmine *(Heart)* | Ling, day 1 / School East Wall | the school wall in the morning |
| Rose *(Heart)* | Grandma Su, day 3+ / Lin Photo | a letter from Shanghai |
| Osmanthus *(Heart)* | Rine on hill, `att ≥ 30` / The Old Tree | the hill at dusk |
| Lavender | Rine's desk physics book (`Her desk`) | pressed petals inside a physics book |
| Mint | Riverbank reeds by the bridge | cold river water on bare ankles |
| Sun-Dried Tea | Grandma Su day 4 / Terraced Tea Fields | bamboo trays of tea cooling by Su's stall |
| Crushed Lotus Leaf | Flat-stone skipping dock (`Lotus Creek`) | green lotus leaves turning beside the old mill |
| Rain-Soaked Pine | Uncle Lin's thermos & Day 8 (`Pine Ridge`) | wet pine needles on the northern ridge after rain |
| Temple Incense | Ling Day 12 / Hillside Shrine bell | old cedar beams and calm twilight smoke at the shrine |

*(Extra botanicals: `Orange blossom` in the orchard, `Cedar Resin` on Pine Ridge — also usable in mixes and Chapter 2 conversations.)*

### 20-Day Calendar (Acts I–III)

| Act | Days | Highlights |
|---|---|---|
| Act I (Days 1–7) | Days 1–7 | Arrival & Jasmine (1), Tofu & Chalk (2), Shanghai Letter & Rose (3), Bike/Kang & Tea Clue (4), Rainy Study Group & Diary (5), Lotus Creek Stones (6), Tea Terraces & Hill Planning (7). |
| Act II (Days 8–14) | Days 8–14 | Misty Pine Ridge (8), Bus to Town Date & Fireflies (9), Uncle Zhao's Radio Broadcast (10), First Box & Square/River Conflict (11), Last Bell, Notebooks & Class Photo (12), Shrine Transfer Confession (13), Second Rain & Bottle Plan (14). |
| Act III (Days 15–20) | Days 15–20 | Red Lanterns & Scent Hint Sweep (15), Taped Boxes & Pine Mist (16), Lantern Stringing (17), Chalkboard Goodbye & Overlook (18), The Suitcase, River & Cat (19), Harvest Festival & Farewell (20). |

School runs on days 1, 2, 3, 6, 7, 10, 11, 12, 16, 17, 18. Days 5 and 14 rain all day: outdoor pickups pause, and Rine stays in the Lin house.

---

## 1. Cast

### Max
Seventeen. Sits behind Rine in Class 2. His mother sells tofu, his father works at the tractor factory in town and comes home on Saturdays. Max has never said more than "excuse me" to Rine. He notices everything and says nothing. **Arc:** from a boy who watches to a boy who speaks.

### Rine
Seventeen. Keeps a scent diary: what each day smelled like. Her mother works a perfume counter in Shanghai and left when Rine was seven. Her father, Uncle Lin, works the forestry station and knows every tree in the valley by smell. **Arc:** everyone assumes she is excited about the city. She is not sure she is.

### Ling
Rine's deskmate. The village's newspaper. Carries a cassette player. **Arc:** she plays matchmaker because nobody else will, then admits she is going to miss Rine too.

### Grandma Su
Runs the market stall. Orange soda, one mao. Mosquito coil, two. Knew Rine's mother. **Arc:** hands Max the rose story, and on the last night refuses his money.

### Xiao Yu
Su's granddaughter. Runs the nose test. **Arc:** pays Max five mao a day for a good nose, which is how he affords the date.

### Kang (new)
Eighteen. Son of the workshop head at the tractor factory. Comes home with Max's father on Saturday. He can take a tractor apart with his eyes closed. He talks to girls easily. **Arc:** he is not a villain. He is what Max could have been with a different father, and he is the first person to say out loud what everyone else only thinks.

### Dad (new)
Max's father. Proud, practical, not unkind. **Arc:** asks his son what he wants to be, and has to hear the answer.

### Mom
Sells tofu. Sees everything. Gives Max three yuan and tells him to use his mouth.

### Uncle Lin and Grandma Lin
Rine's father and grandmother. Uncle Lin will stay behind because "the tree needs someone." Grandma Lin prefers the quiet boy.

### The class
**Teacher Wu** — teaches, sees everything, says little. **Mei** — class monitor, nobody likes her, she is fine with it. **Zhang** — writes love letters copied from magazines. **Da Tou** — sleeps, fishes, lends his rod.

### The village
**Postman Chen**, **Uncle Zhao** (the colour TV), **Xiao Mei** (kite in a tree), **the cat**.

### The town
**Driver**, **Vendor** (popsicles), **Ticket seller**, **Old Tang** (retired teacher), **Young Pioneer**, **Egg woman**, **Photographer**, **Usher**.

---

# CHAPTER 1 — 1986

---

## Day 1 — The Girl Who Smells the Wind (Wed)

### Morning card **[in game]**
> The cicadas start at six. Today is the first day of the rest of your life. It is also the first day of your plan.

### Opening narration **[in game]**
> **QINGHE, 1986** — The summer the first colour TV came to the square, and the last jasmine bloomed by the school wall.
>
> **MAX** — You are Max. You sit behind Rine in Class 2. In ten days she leaves for the city.
>
> **MAX** — You have never said more than "excuse me" to her. But you know one thing: she collects smells the way other girls collect stamps.
>
> **MAX** — So here is your plan, you idiot: make her a perfume. The one that smells like the summer she wants to remember.
>
> **MAX** — Find fragrant things. Mix them at the table by your house. Give them to her. And on the night of the Harvest Festival — tell her.

### Objectives

**Must**
- Talk to Mom by the stove. → `mao +30`, first hint.
- Go to school. Talk to Rine. → first talk, `att +5`.
- Talk to Ling in the schoolyard. → **jasmine ★**.
- Pick jasmine at the east wall of the school.
- Mix it at your table. → carry a bottle.

**Optional**
- Talk to Rine again on the hill at dusk.
- Xiao Yu's nose test. → `mao +5`.
- Fish from the bridge (Da Tou lends the rod). → sell to Su, `mao +3` each.
- Meet the village: Postman Chen, Uncle Zhao's TV, Xiao Mei, the cat.

### Scene 1.1 — Mom, 07:00, home **[in game]**

> **MOM** — You're up before the rooster. ... Here. Three yuan. For the festival. Don't spend it on mosquito coils.
>
> **MOM** — And Max. The Lin girl leaves on Saturday. I have seen you looking. You have a mouth. Use it.
>
> **MOM** — Breakfast is on the stove. Go on.

*New optional follow-up if you talk to her again:*
> **MOM** — The tofu is selling. The village is talking. What else is new.

### Scene 1.2 — First talk, classroom, 08:00 **[in game]**

> **RINE** — Oh. Max. You're the one who sits behind me.
>
> **RINE** — ...Is my book in your way again?
>
> **MAX** — (You open your mouth. Nothing comes out.)
>
> **RINE** — Hm. You smell like chalk dust. That's new.

**CHOICE 1.1 — first words**

1. **Say:** "I sit behind you." → `voice +1`, `att +4`
   > **RINE** — I know. You drop eraser dust on my desk.
   > **MAX** — "Sorry."
   > **RINE** — It's fine. It smells like school.
2. **Say:** "Your book. It's in my way." → `voice +1`, `att +2`
   > **RINE** — Then move your desk.
   > **MAX** — (You don't move your desk.)
3. **Do:** (Say nothing. Look at the floor.) → `att +1`
   > **RINE** — ...Right. Well. See you tomorrow, Max.

### Scene 1.3 — Ling, schoolyard **[in game]**

> **LING** — Max! You're staring at Rine again. Your ears are red, you know.
>
> **MAX** — I'm not—
>
> **LING** — Relax. Everyone knows except her. ...Want a hint? Free of charge.
>
> **LING** — She gets to school early. Every morning she stands by the east wall, where the jasmine grows. Smells it for five minutes. Weird, right?
>
> **LING** — And there's a festival on the last Friday. The whole village. She'll be on the hill. Bring her something that smells like she does.

→ **jasmine ★**. Hint toast: *Jasmine grows by the east wall of the school. Pick some, mix it at your table, give it to her.*

### Scene 1.4 — The village (flavour, all day)

> **XIAO MEI** — My kite is stuck in the tree. Papa says it will come down when it rains. I think he is lying.
>
> **XIAO MEI** — You're Rine's classmate! She smells like flowers. Do you like her? ... Your ears are red! Your ears are RED!

**CHOICE 1.2 — the kite**

1. **Say:** "I'll get it down." → `voice +1`, flag `kite`
   > **MAX** — (You climb two feet. The branch is higher than the roof. You slide back down.)
   > **XIAO MEI** — It's still there.
2. **Do:** (Look at the tree. Look at her. Say nothing.)
   > **XIAO MEI** — You're not very talkative. Rine isn't either. You'd get along.

> **POSTMAN CHEN** — Two hundred letters a day and one bicycle. The chain squeaks. I oil it every morning. It squeaks anyway.
>
> **UNCLE ZHAO** — Twenty people watched the opera at my house last night. My mother-in-law cried. It was a comedy.
>
> **DA TOU** — Shh. Fish. ... The rod? Sure, use it. Stand on the bridge and press when the float jumps. Not before. They can tell.
>
> **CAT** — Meow.

### Scene 1.5 — Dusk, the hill

Rine is under the old tree. `att` is still low, so she is polite and nothing more.

> **RINE** — From here you can see the whole village. The chimney. The river. The school.

**CHOICE 1.3 — the view**

1. **Say:** "It's better from here." → `voice +1`, `att +2`
   > **RINE** — It is. Down there everyone can hear you think.
2. **Do:** (Stand a little apart. Look at the village.) → `att +1`
   > **RINE** — ...You don't have to stand so far away. I'm not going to bite.

### Night card
> **MAX** — (You lie down with the window open. The night smells like cut grass and somebody's mosquito coil.)

### Carries forward
Flags: `kite` (optional). Notes: jasmine. First bottle is usually jasmine.

---

## Day 2 — The Tofu and the Chalk (Thu)

### Morning card
> The tofu is selling. Your mother is short one pair of hands. School starts at eight; the stall starts at six.

### Objectives

**Must**
- Carry the tofu to the market before 08:00. → `mao +4`, flag `helpedTofu2`. **If skipped:** Mom is short at the stall all day, no money, and she says so at night.
- School: Teacher Wu's exam review, 08:00.
- Study pair with Rine. → `att +5` first talk, then a choice.

**Optional**
- Ling's cassette errand. → flag `tape` (costs 5 mao or a favour).
- Nose test, fishing, the cat.
- Ask Rine something at dusk.

### Scene 2.1 — The tofu, 06:30–08:00

> **MOM** — Two baskets. To the square. Don't stack them, they bruise. And don't let Su call you a tofu boy to your face.
>
> **MAX** — (The baskets are warm. The whole lane smells like soy and steam.)

At the market:
> **SU** — Ah, the tofu boy's son. Your mother's tofu is the only honest thing in this square.
>
> **SU** — Orange soda, one mao. Mosquito coil, two. Don't waste your money on both.

*If you skipped the errand:*
> **MOM** — (at night) I carried both baskets myself. My back is a forty-year-old back, Max. It was not built for two baskets.

### Scene 2.2 — Teacher Wu's review, classroom **[new]**

> **TEACHER WU** — The term exam is Friday. I am told half of you are going to the city, where they will ask you what you know. So. What do you know.
>
> **MEI** — (hand up) The bell is at four, Teacher.
>
> **TEACHER WU** — I am a teacher, not blind. I know when the bell is.
>
> **TEACHER WU** — Max. You have stared at the back of someone's head all term. Today you will stare at the board.

### Scene 2.3 — Study pair with Rine

> **RINE** — (without looking up) You're stuck on number four.
>
> **MAX** — (You are stuck on number four.)
>
> **RINE** — It's the same as number two. They just moved the numbers so you'd panic.

**CHOICE 2.1 — the problem**

1. **Say:** "Show me again." → `voice +1`, `att +4`
   > **RINE** — (She shows you again. Her sleeve smells like soap.)
   > **RINE** — You're not stupid, Max. You're just quiet. People confuse the two.
2. **Do:** (Copy her answer without asking.) → `att +1`
   > **RINE** — That's my handwriting.
   > **MAX** — (It is.)
   > **RINE** — ...Keep it. I'll write it again.
3. **Say:** "I already know it." → `voice +1`, `att +2`
   > **RINE** — Then do it on the board.
   > **MAX** — (You do it on the board. It is right.)
   > **RINE** — Hm. Chalk dust and secrets.

### Scene 2.4 — Ling's cassette

> **LING** — I want to record a tape for Rine. One song. The one from the radio, with the girl who sounds like she's crying on purpose.
>
> **LING** — The shop wants five mao for a blank cassette. Which is a week of my allowance. Which I do not have, because I spent it on batteries.

**CHOICE 2.2 — the tape**

1. **Do:** (Give her five mao.) → `mao −5`, flag `tape`, `att +2` later when Rine hears it
   > **LING** — Max. You are a gentleman and a fool. I will tell the whole village you are a gentleman.
2. **Say:** "Ask Da Tou." → `voice +1`
   > **LING** — Da Tou has one cassette. It has one song on it. It is a song about fish. I have heard it eleven times.
3. **Say:** "No." → `voice +1`
   > **LING** — Fine. I'll sing it to her myself. In my own voice. She will leave on the bus to escape it.

*If `tape` is set, on day 8 Ling gives Max the cassette to hand over.*

### Scene 2.5 — Dusk, the hill

> **RINE** — When the wind comes from the south, you can smell the orange orchard.

If `att ≥ 10`, she speaks first:
> **RINE** — Oh. You again. Good. I was going to talk to the tree, and the tree is a poor listener.

**CHOICE 2.3 — a real question**

1. **Say:** "Do you like it here?" → `voice +1`, `att +3`
   > **RINE** — I like the hill. I like the river. I like that the whole village knows my name and my father's name and what my mother does in Shanghai.
   > **RINE** — Ask me again when I know what the city is like.
2. **Say:** "The tree is older than the school." → `voice +1`, `att +2`
   > **RINE** — Older than the village. My father says it was here before the river was.
3. **Do:** (Sit on the grass, a little apart, and say nothing.) → `att +2`
   > **RINE** — ...You are the only person I know who can sit with someone and not fill the air. Don't stop.

### Scene 2.6 — Mom, night

> **MOM** — Your father comes Saturday. With a boy from the factory. The workshop head's son.
>
> **MAX** — (You have heard of him. Everyone has. He fixed a combine at fourteen.)
>
> **MOM** — He talks, that one. To girls. To fathers. To the dog. Watch him and learn something.

### Carries forward
Flags: `helpedTofu2`, `tape`. `att` likely 15–25.

---

## Day 3 — The Bottle from Shanghai (Fri)

### Morning card **[in game]**
> The postman's bicycle rings twice. A letter from Shanghai, he says. For the Lin family.

### Objectives

**Must**
- Take the letter from Postman Chen. → flag `letter`.
- Deliver it to the Lin house. → `mao +10`, flag `letterDelivered`.
- Talk to Grandma Su at the market. → **rose ★**.
- Term exam at school.

**Optional**
- Return the eraser / ask for notes (exam scene choice).
- Nose test, fishing.

### Scene 3.1 — The postman **[in game]**

> **CHEN** — Mail! ... You're the tofu boy. Here, a new mosquito coil your mother ordered.
>
> **CHEN** — And this one is from Shanghai, for the Lin family. It's on your way. Take it over, will you? I'll not climb that hill twice.

### Scene 3.2 — The Lin house

> **UNCLE LIN** — From Shanghai. Her mother says: the bus on Saturday, she will meet her at the station, bring the winter coat. ...
>
> **UNCLE LIN** — Here. Ten mao. For carrying it. Don't spend it on mosquito coils.

Uncle Lin goes out to the woodpile. Rine is at the table with the letter.

> **RINE** — (reading) She says the school has a laboratory with glass that doesn't break. She says I should bring my notebooks. All of them.
>
> **RINE** — She doesn't say "I miss you." She never does. It's always the glass.

**CHOICE 3.1 — the letter**

1. **Say:** "Are you happy?" → `voice +1`, `att +5`
   > **RINE** — ...Everyone asks if I'm excited. You're the first one who asked if I'm happy.
   > **RINE** — I don't know yet. Ask me at the festival.
2. **Say:** "Congratulations." → `voice +1`, `att +2`
   > **RINE** — Thank you. It sounds like a bus ticket.
3. **Do:** (Put the letter on the table. Say nothing.) → `att +0`
   > **RINE** — You don't have to say anything. I can hear you thinking from here.

### Scene 3.3 — Grandma Su, the market **[in game, unlocked day 3]**

> **SU** — Ah, the tofu boy's son. Orange soda, one mao. Mosquito coil, two.
>
> **MAX** — Grandma Su... what does Rine's mother do in Shanghai?
>
> **SU** — That girl. Her mother worked at a perfume counter before she left. Every Spring Festival she sends the girl a little bottle. Rose water. Real stuff, from the city.
>
> **SU** — The girl opens it once a year, sniffs it, and puts it away. Then she goes up the hill and comes back smelling like the old tree. I don't understand young people.

→ **rose ★**. Hint: *Roses grow in the garden west of the school path.*

### Scene 3.4 — The term exam

> **TEACHER WU** — Pens down. ... Max. Ninety-one. Rine, ninety-eight. The rest of you, I am told, had a good time.

**CHOICE 3.2 — the eraser**

1. **Say:** "Can I borrow your notes?" → `voice +1`, `att +2`
   > **RINE** — You can borrow them. You can copy them. You can keep them. I'm not going to need physics in the city.
   > **MAX** — (She says it like a door closing.)
2. **Do:** (Return the eraser she dropped in March. Without a word.) → `att +3`
   > **RINE** — ...That's mine. From March.
   > **RINE** — You kept an eraser for four months.
   > **MAX** — (You shrug.)
   > **RINE** — You are a very strange boy, Max.
3. **Do:** (Say nothing. Stare at the back of her head, as usual.) → `att +0`

### Scene 3.5 — Dusk, the hill — the osmanthus reveal **[in game, `att ≥ 30`]**

> **RINE** — This tree is older than the village. Grandma Su says it was here when her mother was a girl.
>
> **RINE** — Every year, late in the summer, it blooms. Tiny gold flowers. The whole hill smells like... like something I can't put in words.
>
> **RINE** — If I could put one smell in a bottle, it would be this one. Osmanthus. So I would never forget this hill.
>
> **MAX** — (You say nothing. But something in your chest writes it down.)

→ **osmanthus ★**, `att +6`. Hint: *You know all three. Mix them at your table and give her the bottle.*

*If `att < 30`, she gives a pool line instead and the reveal waits for another dusk.*

### Night card
> **MAX** — (Three scents. The wall, the letter, the tree. It is not a perfume. It is a map of her.)

### Carries forward
Notes: rose, probably osmanthus. `att` typically 30–40.

---

## Day 4 — The Man from the Tractor Factory (Sat)

### Morning card
> Saturday. Your father's bicycle comes up the road at nine, and behind it a boy you have never seen.

### Objectives

**Must**
- Meet Dad and Kang at the gate.
- Fix the bicycle chain with Dad. → choice, flag `bike`.
- Answer Dad's question at lunch. → flag `want*`.
- Go to the hill in the afternoon. Kang is there with Rine. → choice.

**Optional**
- Ask Rine to town. → flag `dateAsked` (the date itself is always day 6).
- Sell fish, nose test.

### Scene 4.1 — Dad and Kang

> **DAD** — You're taller. Your mother says you stare at a girl.
>
> **DAD** — This is Kang. Workshop head's son. He can take a tractor apart with his eyes closed.
>
> **KANG** — So you're the tofu boy. Your dad says you fixed the school radio with a hairpin.
>
> **KANG** — A radio is a tractor with the noise taken out. Show me your hands.

**CHOICE 4.1 — the chain**

The chain on Dad's bicycle is off. Three ways to do it.

1. **Say:** "Show me." → `voice +1`, flag `bikeLearned`
   > **DAD** — (He shows you. He does it wrong on purpose so you can correct him. You correct him.)
   > **DAD** — There. Now you're a mechanic.
2. **Do:** (Fix it yourself, without a word.) → flag `bikeSelf`
   > **DAD** — ...Hm.
   > **KANG** — He doesn't talk much, does he.
   > **DAD** — He talks when there's something to say.
3. **Do:** (Step back. Let Kang do it.) → flag `bikeKang`
   > **KANG** — (He fixes it in four seconds. He makes it look like a magic trick.)
   > **DAD** — You could learn from him.
   > **MAX** — (You could. That's the problem.)

### Scene 4.2 — Lunch, Dad's question

> **DAD** — The factory is hiring apprentices in the autumn. Kang here starts in September. I can put your name down.
>
> **DAD** — What do you want to be, Max?

**CHOICE 4.2 — the future**

1. **Say:** "A tractor man. Like you." → `voice +1`, flag `wantTractor`
   > **DAD** — (He looks at his plate for a while.) Good. That's a trade. A trade never asks you to be clever.
   > **KANG** — It's a good trade. You'll be at the bench next to me.
2. **Say:** "Something that lets me stay here." → `voice +2`, flag `wantStay`
   > **DAD** — The village is small, Max.
   > **MAX** — "I know."
   > **DAD** — ...Then you'll need a very good reason. Bring it to me when you have one.
3. **Say:** "I don't know yet." → `voice +1`
   > **DAD** — Then find out before you're my age. It took me until I was thirty-one.
4. **Do:** (Shrug.) → `att +0`
   > **DAD** — A shrug is not a trade.

### Scene 4.3 — The hill, afternoon: Kang and Rine

Kang is already there. He has been talking for ten minutes. Rine is laughing, which is the part that hurts.

> **KANG** — You're the one going to Shanghai? I can get you a ride in the factory truck. Saves the bus. There's room for a suitcase.
>
> **RINE** — That's kind. I'll ask my father.
>
> **KANG** — (seeing Max) Tofu boy! Come up here. You can have the truck too, if you don't mind sitting on the gearbox.

**CHOICE 4.3 — the truck**

1. **Say:** "I'll walk you home." → `voice +1`, `att +4`
   > **RINE** — ...Okay. Okay.
   > **KANG** — (laughing) Fair enough. The gearbox is a hard seat.
2. **Say:** "The truck is loud. She likes quiet." → `voice +2`, `att +6`
   > **KANG** — (He looks at you for a second longer than is comfortable.)
   > **KANG** — ...Right. Quiet. I'll remember that.
   > **RINE** — (She looks at you as if you had said something in a language she had never heard.)
3. **Do:** (Say nothing. Walk back down the hill alone.) → `att −2`
   > **RINE** — (She watches you go. She does not say anything either.)
   > *Ling, later:* **LING** — You walked away. From the hill. While he was talking. You are a disaster, Max. A handsome disaster, but a disaster.

### Scene 4.4 — Dusk: the ask

If the osmanthus reveal has not happened and `att ≥ 30`, it happens here first.

Then, if `att ≥ 20` and the date has not been asked:

**CHOICE 4.4 — ask her**

1. **Say:** "There's a bus to town. Do you... want to go? Monday, after school." → `voice +2`, flag `dateAsked`
   > **RINE** — Town? ... Okay. Okay!
   > **RINE** — Monday, after school. The four o'clock bus. Meet me at the stop.
   > **MAX** — (You nod. You are fairly sure your ears are visible from the hill.)
2. **Say:** "Nothing. Never mind." → `att +0`
   > **RINE** — (She waits for the rest of the sentence. It does not come.)

If `att < 20`:
> **RINE** — You're looking at me like you want to say something.
> **RINE** — ...Ask me when you mean it.

### Scene 4.5 — Kang at the market, night

> **KANG** — (buying orange soda for six people) It's one mao, Grandma. Here's ten. Keep the change.
>
> **SU** — I keep the change and the bottles. Go on, sit down. You're making the square look rich.
>
> **LING** — (to Max) He is very... tall. And he talks. Do you know how rare that is in this village?

### Night card
> **MAX** — (The fan turns. Your father's snores are a tractor with the noise left in.)

### Carries forward
Flags: `bike*`, `want*`, `dateAsked`. `att` typically 35–50.

---

## Day 5 — Rain on the Lavender (Sun)

### Morning card
> Rain. The river is the colour of tea. Nobody goes out; everybody talks.

### Rules for this day
- No scents outdoors. The petals are closed and the paths are mud. (All pickups hidden.)
- Rine is home all day. The hill scene does not exist today.
- The study group is the whole day.

### Objectives

**Must**
- Study group at the Lin house, 10:00–15:00. → three choices, big Rine scene.
- Talk to Dad before he leaves for the night shift. → choice.

**Optional**
- Mend the festival awning with Mom. → `mao +3`, flag `awning`.
- The cat on the windowsill (if `catFed`).
- Mix a bottle in the evening. The table is the only dry thing to do.

### Scene 5.1 — The Lin house, 10:00

> **GRANDMA LIN** — Wipe your feet. The floor is forty years old and it has never once been wet. Tea is on the stove. Don't thank me, just drink it.
>
> **MEI** — Rine's mother wrote that the city school has a chemistry lab with glass that doesn't break.
>
> **ZHANG** — (to Rine) I wrote you something. It isn't from a magazine this time. Only the first part is.
>
> **DA TOU** — (eating) Is there more of the cake?

**CHOICE 5.1 — Zhang's letter**

1. **Say:** "Zhang. Don't." → `voice +1`
   > **ZHANG** — Why not?
   > **MAX** — (You have no answer. You have a very strong feeling.)
   > **ZHANG** — ...Okay. Okay! I'll give it to someone else. (He gives it to Mei.)
   > **MEI** — (reading) "Your eyes are like two..." Zhang. This is the magazine one.
2. **Do:** (Let him give it to her. Watch.) → `att +0`
   > **RINE** — (reading) Thank you, Zhang. It's very... rhymed.
   > **RINE** — (to Max, quietly) You could have stopped him.
   > **MAX** — (You could have.)
3. **Do:** (Take the letter and put it in your pocket.) → `voice +0`, flag `zhangLetter`
   > **ZHANG** — Hey.
   > **MAX** — "I'll give it to her later. When it's dry."
   > **RINE** — (She looks at your pocket. She knows. She says nothing.)

### Scene 5.2 — The scent diary

Rine's desk. A notebook, in careful letters: **SCENT DIARY**. You do not open it. [This line is **[in game]** in the Lin house.]

**CHOICE 5.2 — the diary**

1. **Say:** "What do you write in it?" → `voice +1`, `att +3`
   > **RINE** — What each day smelled like. Every day. Even the boring ones.
   > **RINE** — ...You can read today's. Only today's.
   > **MAX** — (Sunday. Rain, wet earth, Grandma's tea, chalk dust. *He came.*)
   > **RINE** — Well. Now you know.
   → flag `diaryPage`
2. **Do:** (Don't ask. It's not yours to smell.) → `att +2`
   > **RINE** — (after a while) You're the only person who doesn't ask to read it.
   > **RINE** — Everyone asks. Even Ling. Even my father, once.
3. **Say:** "Is there a page about me?" → `voice +2`
   - If `att ≥ 40`: `att +6`, flag `fourPages`
     > **RINE** — (a long pause) ...Four.
     > **RINE** — Don't ask which ones. I'll tell you at the festival. Maybe.
   - If `att < 40`: `att −2`
     > **RINE** — There will be. Ask me again when you've said more than three words to me.
     > **MAX** — (You have said more than three words to her. You don't know how to tell her that.)

### Scene 5.3 — The cat and the rain

If `catFed`:
> **CAT** — (on the windowsill, in the rain, looking at you like a landlord)
>
> **GRANDMA LIN** — That cat has been fed. By someone who isn't me.

### Scene 5.4 — Dad leaves, dusk

> **DAD** — Night shift. The tractor doesn't care if it's Sunday.
>
> **DAD** — The Kang boy asked about your girl. I said you don't have one. Was I wrong?

**CHOICE 5.3 — was he wrong**

1. **Say:** "Yes." → `voice +2`, flag `dadKnows`
   > **DAD** — (He looks at you for a long time.)
   > **DAD** — Then say it to her, not to me. I'm the easy one.
2. **Say:** "No." → `voice +1`, flag `dadLied`
   > **DAD** — Good. Keep your mind on the bench.
   > **MAX** — (You will not keep your mind on the bench.)
3. **Do:** (Say nothing. Help him with the bicycle.) → `att +0`
   > **DAD** — ...Right.

### Scene 5.5 — Evening, home

> **MAX** — (The radio. Your father listens to the weather report every night. The announcer always sounds like he is about to cry.)
>
> **MAX** — (A black-and-white photo. Your father in a cap, your mother with a braid, and you at four, crying. Your mother says it is the only honest one.)
>
> **MAX** — (The table is dry. The bottles are clean. Nobody is watching.)

*Free crafting time. No dialogue. This is the night most players mix their first two-note bottle.*

### Night card
> **MAX** — (Rain all night. The river rises an inch. The lavender smells stronger after rain. You will remember that.)

### Carries forward
Flags: `diaryPage`, `fourPages`, `dadKnows`, `zhangLetter`, `awning`. `att` typically 45–60.

---

## Day 6 — The Bus to Town (Mon)

### Morning card
> The exam is over. The rain has washed the whole valley. Today, for the first time in your life, you are going to sit next to her on a bus.

### Objectives

**Must (date branch)**
- School in the morning, 08:00–12:00. Teacher Wu's last review.
- Bus stop at 15:30. → the date begins.

**Optional**
- The five date stops, in any order: cinema, photo studio, popsicles, pond, fireflies.
- On the way home, the signpost: *COUNTY — 40 KM*.

### Scene 6.1 — School, morning

> **TEACHER WU** — Those of you who are leaving at the end of the week may take the afternoon. I will not ask where you are going.
>
> **MEI** — Teacher, that's against the—
>
> **TEACHER WU** — Mei. Sit down. The bell is the bell.
>
> **TEACHER WU** — (as the class leaves) Max. A boy who sits behind a girl for a year and says nothing is not a mystery. He is a coward with a good seat.

**CHOICE 6.1 — the last review**

1. **Say:** "Teacher. I'm not going to be a coward." → `voice +2`
   > **TEACHER WU** — Good. Then be something else. Quickly. Before Friday.
2. **Do:** (Say nothing. Pack your bag.) → `voice +0`
   > **TEACHER WU** — ...Go on. Go.

### Scene 6.2 — The bus stop, 15:30 **[in game]**

> **RINE** — You're on time. I was early. I was an hour early.
>
> **MAX** — (The bus smells like diesel and oranges. Rine sits by the window and names every smell on the way: pigs, rain, fried dough, a factory.)
>
> **RINE** — The cinema. The photo studio. The park. I've never been. Have you? ... Then we'll find out together.

### Scene 6.3 — Town **[all in game]**

**Cinema** — 8 mao for two. Films: *The Butterfly Lovers*, *The Shaolin Temple*, *The Herdsman*, or "You choose."
> **RINE** — (Butterfly Lovers) Don't look at me. I'm not crying. It's the dust. ... Okay. I'm crying.
>
> **RINE** — (The Herdsman) He came back. After everything. ... Max, do you think people come back?
>
> **RINE** — (Shaolin Temple) Boys. ... It was fun, though. Did you see the kicks?

→ spark if *Butterfly Lovers* or "you choose."

**Photo studio** — 8 mao. Where do you look?
> **PHOTOGRAPHER** — (if you look at her) The boy is looking at the girl. The girl is looking at the camera. That's the picture. Hold still.
>
> **RINE** — You were looking at me.
>
> **RINE** — ... Good.

→ spark if you look at her. Flag `photo`.

**Popsicles** — 1 mao. Red bean, orange, mint.
> **RINE** — (orange) Orange. My mother bought me one the day she left for Shanghai. I was seven. I ate it so slowly it melted. I still remember the smell of the stick.

→ spark if orange.

**Pond** — "What do you want to be?"
> **RINE** — Max. What do you want to be? When you grow up, I mean.

**CHOICE 6.2 — the answer**

1. **Say:** "I want to fix tractors. Like my father." → `voice +1`
   > **RINE** — A tractor man. You'd be good at it. You're patient. You fixed my pencil sharpener in the third grade and never told anyone.
2. **Say:** "I don't know. Something that lets me stay here." → `voice +1`
   > **RINE** — Stay here. ... The village is small, Max. But it has the tree. I think you could be happy. I think I could too.
3. **Say:** "I want to make things people remember." → `voice +1`
   > **RINE** — Things people remember. ... You already do. You just don't know it.

→ spark if option 3. *If `wantStay` was set on day 4, Rine adds:*
> **RINE** — You told your father the same thing, didn't you. I knew it. You have a face that can't lie about the big things.

**The signpost** **[in game]**
> **MAX** — (COUNTY — 40 KM. One day you will go. Not today.)

### Scene 6.4 — The bus home, 18:20 **[in game]**

> **RINE** — Already? ... The light is going. Let's not take the road. Let's go by the river.
>
> **RINE** — The fireflies come out at dusk by the bridge. Help me catch some? I want to see them up close.

### Scene 6.5 — Fireflies **[in game]**

Minigame: catch 8 or more in 25 seconds.

> **MAX** — (You catch {n} fireflies in your cupped hands. Rine looks at them the way she looks at everything: like it might be a memory.)
>
> **RINE** — Look at them glow. ... Okay. Let them go. They don't belong in a bottle.
>
> **RINE** — Thank you for today, Max. The bus. The film. The river.
>
> **RINE** — (if sparks ≥ 3) I'll tell you a secret. The tree on the hill. When it blooms, the whole hill smells like... I've never told anyone. Osmanthus. That's the smell I'd keep.
>
> **RINE** — (if sparks < 3) I'll remember today. The smell of the bus. Of the river. Of you. Chalk dust, mostly.

→ **osmanthus ★** if `sparks ≥ 3`. Flag `dateDone`.

### Scene 6.6 — If there is no date

*Triggered when `dateAsked` was never set, or `att` was under 20 on day 4.*

> **MAX** — (The four o'clock bus leaves with nobody in it. You stand at the stop until the dust settles.)
>
> **LING** — (later) She waited at the stop until ten past. Then the Kang boy came by in the truck. They went to town. They came back with a photograph. She looks nice in it. I'm sorry, Max. I'm so sorry I could spit.

→ flag `kangDate`. Rine is polite and distant for the rest of the week. `att −4`.

### Night card
> **MAX** — (She walks home. You stand on the bridge until the fireflies are gone.)

### Carries forward
`sparks`, `photo`, `dateDone` or `kangDate`. `att` typically 55–75.

---

## Day 7 — The Last Bell (Tue)

### Morning card **[in game]**
> Last day of school before the summer break. Everyone is signing notebooks. You are holding a pen and cannot move.

### Objectives

**Must**
- Go to school. → notebook signing, the class photo, Teacher Wu's farewell.
- Write something in Rine's notebook. → choice, flag `inscription`.

**Optional**
- Class photo, 4 mao. → flag `classPhoto`.
- Say goodbye to Zhang, Mei, Da Tou.
- Dusk at the hill: Kang is there with Uncle Lin.

### Scene 7.1 — The notebook

Everyone is signing. Mei has a list. Zhang has three pens.

> **MEI** — Max. Sign Rine's notebook. Everybody signs everybody's. It is the rule.
>
> **MAX** — (You have the pen. You have had the pen for four minutes.)

**CHOICE 7.1 — what you write**

1. **Write:** "Good luck." → `att +1`
   > **RINE** — (reading) "Good luck." It sounds like a bus ticket.
   > **RINE** — But thank you. I'll keep it. It's the only thing anyone wrote that I can hold.
2. **Write:** "The east wall. Before class." → `att +5`
   > **RINE** — (She reads it twice. She does not say anything for a long time.)
   > **RINE** — ...You noticed.
   > **RINE** — I thought I was the only one who knew about the wall.
3. **Write:** "Max." → `att +3`
   > **RINE** — I know your name, idiot.
   > **RINE** — (She is smiling when she says it.)
4. **Do:** (Close the notebook. Leave the page blank.) → `att −1`, flag `blankPage`
   > **RINE** — (She looks at the blank page for a long time.)
   > **RINE** — Okay.
   > **MAX** — (You will think about this page for three days.)

Then she takes your notebook. She writes one line and gives it back:

> **MAX** — (Her handwriting is very small. "The boy behind me. Chalk dust." — and, if `dateDone`, underneath: "and the bus, and the river.")

### Scene 7.2 — The class photo

A photographer has come from town. 4 mao for a copy.

**CHOICE 7.2 — where you stand**

1. **Do:** (Stand next to Rine.) → `att +3`, flag `classPhoto`
   > **PHOTOGRAPHER** — The boy in the third row. Closer. You're in a photograph, not a queue.
   > **RINE** — (quietly) You smell like chalk dust.
   > **MAX** — (You smell like chalk dust for the rest of the day.)
2. **Do:** (Stand at the back, where you always stand.) → flag `classPhoto`
   > **PHOTOGRAPHER** — The tall one at the back. I can see your ears. Good. Ears are honest.
3. **Do:** (Skip it. You have four mao and a bus to think about.) → `mao +0`

### Scene 7.3 — Teacher Wu's farewell

> **TEACHER WU** — The bell is the bell. Don't run in the corridor.
>
> **TEACHER WU** — Those of you going to the city: the city will ask you what you know. Tell them you know how to pay attention. That is rarer than arithmetic.
>
> **TEACHER WU** — Max. You have stared at the back of someone's head all term. I am a teacher, not blind.
>
> **TEACHER WU** — Go and look at something else. For one afternoon.

### Scene 7.4 — The class

> **ZHANG** — (to Mei) I wrote a love letter for Da Tou. He gave it to the teacher. It was the same letter. I copied it from a magazine.
>
> **MEI** — I know. I read it. Twice.
>
> **ZHANG** — ...Twice?
>
> **MEI** — I am the class monitor. It means I am the one who tells the teacher. Nobody likes me. It is fine.
>
> **ZHANG** — (after a moment) I could write you a new one. Without the magazine.
>
> **MEI** — (She does not say no. This is the most anyone has got from her in two years.)

> **DA TOU** — Fish for the last time? ... No. I can't. My cousin's getting married. I'll just take the rod and look at it.

### Scene 7.5 — Afternoon, the lavender field

Rine is at the edge of the field. She is not picking anything.

> **RINE** — Lavender keeps its smell even after it dries. I pressed some in my physics book.

**CHOICE 7.3 — the lavender**

1. **Say:** "I'll pick some for you." → `voice +1`, `att +3`, flag `lavenderSprig`
   > **RINE** — (You pick a fistful. She takes one sprig out and gives it back to you.)
   > **RINE** — Keep one. It's the only thing in this village that smells the same in the city.
2. **Say:** "Take the whole field." → `voice +2`, `att +4`
   > **RINE** — (She laughs. It is the first time you have made her laugh on purpose.)
   > **RINE** — The whole field. And the hill. And the river. In a suitcase.
   > **MAX** — "Then leave the suitcase."
   > **RINE** — ...You make it sound simple.
3. **Do:** (Stand with her. Don't pick. Don't speak.) → `att +2`
   > **RINE** — (after a while) I'm going to miss this. Not the village. This. Standing here with someone who doesn't explain it to me.

### Scene 7.6 — Dusk, the hill

Kang is there with Uncle Lin, talking about the festival lanterns.

> **KANG** — Uncle Lin, the forestry station should hang lanterns on the hill. The whole village will come up. I'll bring the truck and the cassette player.
>
> **UNCLE LIN** — The hill is not a stage, boy. It's a tree.
>
> **KANG** — (seeing Max) Tofu boy! Friday night. You coming up?
>
> **RINE** — (She looks at you. She does not say anything. She is waiting for something, and you both know it.)

**CHOICE 7.4 — Friday**

1. **Say:** "I'll be here." → `voice +1`, `att +2`
   > **RINE** — (very quietly) Good.
2. **Say:** "I'll bring something." → `voice +1`
   > **KANG** — Orange soda? I'll bring soda.
   > **RINE** — (She is still looking at you.) ...I know what he means.
3. **Do:** (Nod.) → `att +0`

### Night card
> **MAX** — (The last bell of the term rings in your head all evening, and you cannot make it stop.)

### Carries forward
Flags: `inscription`, `blankPage`, `classPhoto`, `lavenderSprig`. `att` typically 60–80.

---

## Day 8 — The Boy Who Could Talk (Wed)

### Morning card
> The square is stringing lanterns. A boy from the tractor factory is carrying the ladder.

### Objectives

**Must**
- Go to the market before noon. → the public invitation, the big choice.
- Find Rine at the river afterwards. → second choice.

**Optional**
- Help string the lanterns with Uncle Zhao and the Postman. → flag `lanternsHelped`, `mao +2`.
- Nose test, fishing (last chance for date money).

### Scene 8.1 — The square, 11:00

Everyone is there. Su, Uncle Zhao, the Postman, Ling, Da Tou, Xiao Mei, the cat. Kang has the ladder and an audience.

> **KANG** — Rine. The festival's Friday. Come with me. I'll bring the truck, and a cassette player, and two bottles of orange soda.
>
> **MAX** — (The square goes quiet. Everyone looks at Rine. Then everyone looks at you.)

**CHOICE 8.1 — in front of everyone**

1. **Say:** "She's coming with me." → `voice +3`
   - If `att ≥ 30`: `att +8`, flag `claimed`
     > **KANG** — She is? She didn't say so.
     > **RINE** — ...I didn't. But I am.
   - If `att < 30`: `att −3`, flag `rejectedPublic`
     > **RINE** — Max... don't.
     > **KANG** — (quietly) Sorry, tofu boy.
     > **RINE** — I'm going with Kang. You can watch, like you watch everything.
2. **Say:** "She can choose." → `voice +2`
   - If `att ≥ 50`: `att +3`, flag `claimed`
     > **RINE** — Thank you. ...I'll go with Max.
   - If `att < 50`: `att −2`, flag `kangDate`
     > **RINE** — Thank you. ...I'll go with Kang. You can watch, like you watch everything.
3. **Do:** (Say nothing. Leave the square.) → `att −5`, flag `walkedAway`
   > **LING** — Max! MAX.
   > **KANG** — ...Well. That's a yes from me and a no from the tofu boy.
4. **Do:** (Say nothing. Stay where you are.) → `att −2`
   > **RINE** — (to you, only you) Say something. Anything.
   > **MAX** — (You don't.)
   > **RINE** — Right.

### Scene 8.2 — The river, afternoon

Rine is at the riverbank where the mint grows. She has been waiting, and she is angry, which for Rine means she is quiet.

> **RINE** — A bottle is not a sentence, Max.
>
> **RINE** — You gave me a smell. It was the best thing anyone ever gave me. And I still wanted to hear you say something. Just once.

**CHOICE 8.2 — the river**

1. **Say:** "I'm not good with words." → `voice +1`, `att +2`
   > **RINE** — I know. Try anyway. Tomorrow.
2. **Say:** "I notice things." → `voice +1`, `att +2`
   > **RINE** — I know that too. It's not the same as talking.
3. **Say:** "I don't want you to go." → `voice +3`
   - If `att ≥ 40`: `att +6`
     > **RINE** — (She looks at the water for a long time.)
     > **RINE** — Then say that on Friday. In front of the tree. Not to the river.
   - If `att < 40`: `att −2`
     > **RINE** — You don't get to say that now. You get to say it on Friday, or not at all.
4. **Do:** (Silence.) → `att −3`, flag `rineCold`
   > **RINE** — ...Right.
   > **MAX** — (She walks home. The mint smells like a clean morning. You will remember that for the rest of your life.)

### Scene 8.3 — Ling, evening

> **LING** — Listen to me. I have thought about this for a week.
>
> **LING** — Bring the bottle Friday. And say one sentence. Not two. One. Girls remember the one.

*If `tape` is set:*
> **LING** — Here. The cassette. Give it to her after. If she doesn't want it, it's a tape about a girl crying on purpose. It's still a good tape.

### Scene 8.4 — Stringing lanterns (optional)

> **UNCLE ZHAO** — Higher. Higher. ... Not that high, the wire is from 1974.
>
> **POSTMAN CHEN** — Two hundred lanterns a day and one bicycle. Nobody thanks the bicycle.
>
> **MAX** — (Your hands are cold. It is the best afternoon you have had all week that does not have her in it.)

### Night card
> **MAX** — (The lanterns hang over the square like a second sky. Tomorrow night they will be lit. You have one day to become a person who talks.)

### Carries forward
Flags: `claimed` / `rejectedPublic` / `kangDate` / `walkedAway`, `rineCold`. `att` moves by −5 to +8. `voice` moves by 0 to +6.

---

## Day 9 — The Suitcase (Thu)

### Morning card
> The Lin house smells like a house that is being packed. Cardboard, camphor, and something you can't name.

### Objectives

**Must**
- Go to the Lin house. → the suitcase, Grandma Lin, Uncle Lin.
- Find Rine at the river in the afternoon. → the last conversation before the festival.
- Evening: mix the final bottle, if you can.

**Optional**
- Practice speaking to the cat. → `voice +1`.
- Last nose test, last fish.

### Scene 9.1 — The Lin house

> **MAX** — (A suitcase, packed. On top: a school uniform, a book of pressed flowers, a small glass bottle wrapped in a sock.) **[in game]**
>
> **RINE** — It's smaller than I thought. The whole house fits in a suitcase and there's room for the tree.

**CHOICE 9.1 — the suitcase**

1. **Say:** "Do you want help?" → `voice +1`, `att +3`
   > **RINE** — (She hands you the stack of books. Not the diary.)
   > **RINE** — The physics book stays. I can't fit it. Will you—
   > **MAX** — "Yes."
   > **RINE** — I didn't finish the sentence.
   > **MAX** — "Yes anyway."
2. **Say:** "Leave the tree." → `voice +2`, `att +6`
   > **RINE** — I can't pack a tree, Max.
   > **MAX** — "Then leave the hill. I'll keep it."
   > **RINE** — (She looks at you for a long time.)
   > **RINE** — ...You'd have to come and stand on it. Every evening. Like I do.
   > **MAX** — "I know."
3. **Do:** (Hold the door open. Say nothing.) → `att +0`
   > **RINE** — (She carries the suitcase past you. She stops in the doorway.)
   > **RINE** — You're not going to say it, are you. Not today.

> **GRANDMA LIN** — The boy from the factory came again. With soda. He talks. Your boy doesn't. I prefer your boy. Don't tell him I said so.
>
> **GRANDMA LIN** — When a girl leaves, the house smells wrong for a year. You get used to it. You shouldn't.

> **UNCLE LIN** — Tomorrow the bus. Her mother will meet her at the station. I will stay. The tree needs someone.
>
> **UNCLE LIN** — You will look after the hill for me, Max. I know you go up there.

**CHOICE 9.2 — the hill**

1. **Say:** "I will." → `voice +1`, flag `hillKeeper`
   > **UNCLE LIN** — (He nods once, like a man signing a contract.)
   > **UNCLE LIN** — Good. Then it's yours on Fridays.
2. **Do:** (Nod.) → flag `hillKeeper`
   > **UNCLE LIN** — (He nods once. It is the same as a contract.)

### Scene 9.2 — The river, afternoon

Rine is at the riverbank. She is washing her hands, slowly, like a person buying time.

> **RINE** — The river smells the same as when I was seven. That's the thing about water. It doesn't know anything has changed.

*If `blankPage` is set:*
> **RINE** — Here. Your notebook. I filled in the page you left.
> **MAX** — (Her handwriting is very small. "He was here. He always was.")
> **RINE** — Don't read it in front of me.

*If `lavenderSprig` is set:*
> **RINE** — (She takes the sprig out of your shirt pocket, and puts it in her notebook, between two pages.)
> **RINE** — There. Now the book smells like the field. It's the only thing in it that will.

**CHOICE 9.3 — the last thing before Friday**

1. **Say:** "I'll write every week." → `voice +2`, `att +3`
   > **RINE** — Every week. And I'll write back. I'm bad at it. Expect four letters a year and a lot of pressed flowers.
2. **Say:** "Will you come back?" → `voice +2`, `att +3`
   > **RINE** — In the summer. The bus is the same bus. The tree is the same tree.
   > **RINE** — The question is whether you're the same boy.
3. **Say:** "I'm going to say something tomorrow." → `voice +2`, `att +4`
   > **RINE** — Good. One sentence. Not a bottle. Not a smell. A sentence.
4. **Do:** (Say nothing. Sit down next to her.) → `att +1`
   > **RINE** — ...Okay. This is good too. But tomorrow, I want the words.

### Scene 9.3 — Evening, the cat

The cat is at your window. You have the bottle in your hand, or you don't.

**CHOICE 9.4 — practice**

1. **Say:** "Rine." → `voice +1`
   > **CAT** — (The cat looks at you with something like respect.)
2. **Say:** "Don't go." → `voice +1`
   > **CAT** — (The cat looks at the door. Then at you. Then at the door.)
3. **Say:** "I sit behind you. I notice things." → `voice +1`
   > **CAT** — (The cat has heard this. The cat is not impressed.)
4. **Do:** (Say nothing. Feed the cat.) → `voice +0`

### Scene 9.4 — The table, night

If all three notes are known:
> **MAX** — (Jasmine. Rose. Osmanthus. You hold the bottle up to the lamp. It is the colour of weak tea. It looks like nothing.)
>
> **MAX** — (You write on the label: QINGHE, 1986. Your hand is not steady.)

If a note is missing, Ling or Su appears at the door with the hint you need:
> **LING** — You don't have all three. Don't look at me like that, I've been counting. Go and get the {missing}. There is still one night.

### Night card
> **MAX** — (The whole village is asleep. You are not. You are rehearsing one sentence, and you have eleven hours.)

### Carries forward
Flags: `hillKeeper`, `blankPage` resolved, `lavenderSprig` resolved. `voice` typically 6–10 for a player who has been speaking.

---

## Day 10 — Harvest Festival (Fri)

### Morning card **[in game]**
> The radio says clear skies. Tonight the lanterns go up. You have one evening.

### Objectives

**Must**
- Talk to Mom. → the white shirt.
- Talk to Ling. → final briefing.
- Be on the hill before 22:00 with the bottle. → the climax.

**Optional**
- The square at night: every villager has one line.
- Kang, one line, if you have not claimed her.
- One last nose test or fish is pointless. It is a festival. Eat something.

### Scene 10.1 — Mom, morning

> **MOM** — Your father's old shirt. It fits. Don't spill.
>
> **MOM** — Max. I have seen you looking at that girl for a year. I have said nothing. I am saying something now.
>
> **MOM** — A mouth is a tool. Use it.

*If `helpedTofu2` was never set:*
> **MOM** — ...And next summer, you carry the baskets.

### Scene 10.2 — Ling, morning

> **LING** — The hill. After the lanterns are lit. Bring the bottle. Bring your mouth.
>
> **LING** — And Max. If it goes badly, I will still talk to you. Somebody has to.

### Scene 10.3 — Kang, the square

*If `claimed` is not set:*
> **KANG** — No hard feelings, tofu boy. Whoever she chooses, she still leaves on Saturday.
>
> **KANG** — ...Look. I'm not the bad one here. I'm just the one who asked.

*If `claimed` is set:*
> **KANG** — (He nods at you across the square. He lifts the soda bottle a little. It is not a toast. It is close enough.)

### Scene 10.4 — The square at night, 19:00 **[in game]**

> **MAX** — (Night falls. The Harvest Festival begins.)
>
> **MAX** — (Paper lanterns. A cassette player playing Teresa Teng. The whole square smells like frying dough and orange soda.)
>
> **MAX** — (And Rine is on the hill, under the old tree. You have until ten.)

One line each, as you walk through:

> **SU** — Tonight, no charge. The whole square. Go on, go. You've been standing there since Tuesday.
>
> **UNCLE ZHAO** — The TV is on. Nobody is watching the TV. That is the highest compliment a TV can get.
>
> **POSTMAN CHEN** — Two hundred letters a day and one bicycle. Tonight the bicycle is having a holiday.
>
> **XIAO MEI** — (the kite is in her hands) It came down! It rained and it came down! Papa was right and I was wrong and I hate it!
>
> **DA TOU** — (eating) Is there fish? There is no fish. Why is there no fish at a festival.
>
> **CAT** — (eating something it should not have) Meow.

### Scene 10.5 — The hill: the climax

Rine is under the old tree. The lanterns are below. The whole village is below.

**If your hands are empty:**
> **RINE** — You came. ... Your hands are empty.
>
> **MAX** — (There is still time. There is a table by your house. There are three scents in your diary.)

*You can leave and come back. The clock is running.*

**If you have a bottle**, she opens it. The reaction depends on how many of her three notes are in it **[all in game]**:

*Three notes, or she already has the perfect bottle (`promise`):*
> **RINE** — (She opens the bottle. She goes very quiet.)
>
> **RINE** — Jasmine. Rose. Osmanthus.
>
> **RINE** — This is the whole summer. How did you—
>
> **RINE** — No. Don't tell me. I want to guess.

*One or two notes:*
> **RINE** — (She opens the bottle. She smiles, a little sadly.)
>
> **RINE** — Thank you, Max. It smells like... part of something I know.

*No notes:*
> **RINE** — Oh. For me? ... It's nice. Thank you, Max.

Then, in every case, she asks for the second thing:

> **RINE** — Thank you for the summer, Max. Now say something. Not with a bottle. With your mouth.

**CHOICE 10.1 — the sentence**

1. **Say:** "Stay." → `voice +3`
   > **RINE** — ...I can't. You know I can't.
   > **MAX** — "Then come back."
   > **RINE** — In the summer. I promise. Write it down so I can't pretend I didn't say it.
2. **Say:** "I'll write every week." → `voice +2`
   > **RINE** — Every week. And I will write back badly, and you will forgive me for it.
3. **Say:** "Come back in the summer. I'll be here." → `voice +2`
   > **RINE** — I know you will. That's the one thing I've never doubted.
4. **Say:** "I sit behind you. I notice things." → `voice +2`
   > **RINE** — I know. I noticed you noticing. For a year.
   > **RINE** — Four pages, Max. They're the only pages I don't want to lose.
5. **Do:** (Say nothing. Hold the bottle out with both hands.) → `voice +0`
   > **RINE** — (She takes it. She waits. She waits a long time.)
   > **RINE** — ...Okay. Okay, Max.

### Night card
> **MAX** — (The first firefly rises from the grass. Then a hundred.)

---

# CHAPTER 2 — 1987 (three days)

Chapter 2 is the epilogue. Rine comes back for the summer and asks Max to teach *her* something: three smells that mean something to him. It is the same game played the other way round.

## Opening **[in game, extended]**

> **QINGHE, 1987** — One year later. The same cicadas. The same river. The same you.
>
> **MAX** — (Twelve letters a year. She writes about the city: tap water with no smell, girls who wear perfume to school, the bus in the rain.)
>
> **MAX** — (This morning the six o'clock bus brought her back for the summer. Her father met it. She has a new notebook.)
>
> **MAX** — (She left a note on your door: "You made me a perfume. Now I make yours. Teach me. — R.")

*New, by flags:*
- `photo`: **MAX** — (There is a photograph on the wall now. Two people, one of them looking at the other.)
- `hillKeeper`: **MAX** — (You kept the hill. Every Friday. Uncle Lin says the tree knows you by name.)
- `classPhoto`: **MAX** — (The class photo is in the drawer. You are at the back. Your ears are visible.)
- `walkedAway` or `rejectedPublic`: **MAX** — (She wrote anyway. Not every week. Enough.)
- `voice ≤ 3`: **MAX** — (You had a whole year to learn to say things. You wrote the letters. You did not send them.)

## Day 1 — The Girl Who Came Back

> **RINE** — You're here. Good. Now teach me. Tell me a smell, Max. One that means something to you. And why.

You tell her about scents you are carrying, from this list **[all in game]**. She answers each one, and writes it down:

| Scent | Max's memory | Rine's answer |
|---|---|---|
| Jasmine | The school wall, where I watched you for a year and never said a word. | The school wall. You watched me, did you? I pretended not to notice. I was very good at it. |
| Rose | A letter from Shanghai, which my mother made me read aloud twice. | You read her letters to your mother? ... My mother writes every month. I never read them aloud. Maybe I should. |
| Osmanthus | The hill at dusk, where I stood with a bottle and no courage. | You stood here with a bottle and no courage. I was standing here too, you know. Hoping you would. |
| Lavender | The physics book you pressed flowers in. I saw it once, from behind. | My physics book! You saw it? I pressed a different flower on every page. I never told anyone. |
| Mint | The river, cold on my ankles, the summer I learned to swim. | The river. I learned to swim in a city pool. It is not the same. The water there has no smell. |
| Orange blossom | The orchard, where I hid as a child and ate until I was sick. | You ate until you were sick? ... Max. That is the most Max thing I have ever heard. |
| Pine | The forest after rain, when my father taught me to walk home by the trees. | Your father taught you to walk home by the trees? I would like to meet your father. He sounds like a man who knows things. |

## Day 2 — Three Smells

Same again, until you have told her three. She asks for more than one a day if you are carrying them, which is the point: the whole valley is a shelf.

## Day 3 — The Bottle for You

> **RINE** — That's all three. I have everything I need. Come to the hill this evening. Just you.

**Finale, dusk, the hill [in game]:**

> **RINE** — You came. You always come.
>
> **RINE** — Close your eyes.
>
> **MAX** — (Something cool touches your wrist. {names}: all of it at once.)
>
> **RINE** — You gave me a summer. I wanted to give you one back.
>
> **RINE** — It's {names}. Your three. I wrote them down the day you told me.
>
> **MAX** — Rine. I'm not going to say anything clever.
>
> **RINE** — I know. That's why I like you.
>
> **MAX** — Stay. Not forever. Just... the summer.
>
> **RINE** — The whole summer. And then you come to the city for the Spring Festival. My mother wants to smell you.
>
> **MAX** — (The first firefly rises from the grass. Then a hundred.)

---

# ENDINGS

## Chapter 1 endings

The festival climax decides the chapter 1 ending. Three things are checked: **the bottle**, **the sentence**, and **`voice`**.

| Bottle | Sentence chosen | `voice` | Ending |
|---|---|---|---|
| All three notes (or `promise`) | any of 1–4 | `≥ 6` | **best** / **best2** |
| All three notes | option 5 (silence) | any | **mute** (new) |
| All three notes | any | `≤ 5` | **mute** (new) |
| One or two notes | any | any | **partial** |
| No notes, or nothing given, by 22:00 | — | — | **missed** |

### best — THE GOLDEN SUMMER
> The next morning the bus left at six. She was at the window. She wasn't crying. She was writing.
>
> On the first day of the new school a parcel came for Max: a notebook, four pages, and a small bottle, half empty. The label read: QINGHE, 1986 — DON'T LET IT FADE.
>
> The golden years don't end. They just change hands.

### best2 — THE GOLDEN SUMMER (bottle given before the festival)
> The next morning the bus left at six. She was at the window. She wasn't crying. She was writing.
>
> Six months later a letter came back: "The city smells like exhaust and rain. I keep the bottle in my desk. Write faster."
>
> The golden years don't end. They just change hands.

### mute — THE BOTTLE WITHOUT A VOICE (new)
> She took the whole summer in her two hands, and she waited for the rest of it.
>
> It did not come. At ten the lanterns went out. At six the bus left.
>
> She wrote to him for a year. He wrote back every week, and never once said the thing he meant. He had the whole summer in a bottle and no way to hand it to her.
>
> Some gifts arrive without the sender.

### partial — A LETTER IN AUTUMN
> The bus left at six. He wrote every week. Sometimes she wrote back.
>
> The jasmine bloomed again the next year, and for the first time he stood by the wall and knew what it was for.
>
> Some summers you only get to keep a part of.

### missed — THE WINDOW WAS OPEN
> At ten the lanterns went out. At six the bus left.
>
> The window was open. He thought he smelled jasmine.
>
> He never found out whether it was the wind, or her.

## Chapter 2 endings

| Memories told | `voice` | Ending |
|---|---|---|
| 3 | `≥ 8` | **gold** |
| 3 | `4–7` | **thin** |
| 1–2 | any | **thin** |
| 0 | any | **silent** |

### gold — THE GOLDEN YEARS
> 1987. She made you a perfume of {names}. The label said: QINGHE, 1987 — FOR MAX.
>
> {One line per memory.}
>
> That autumn she wrote: "I told my mother about you. She said: invite him. So come for the Spring Festival." You went. You were so nervous you forgot your own name. She said it for you.

### thin — THE GOLDEN YEARS
> 1987. She made you a perfume of {names}. You had more to tell her. There is always another summer.

### silent — THE SCENT OF OSMANTHUS
> 1987. You had a whole summer to say three things.
>
> You said none of them. She made you a perfume anyway. It smelled like the hill. Like the tree. Like every year you did not speak.

## Small epilogue lines (chapter 2, by flag)

- `kite`: **XIAO MEI** — I'm seven and a half now. Rine wrote to me. She says the city has no kites. I am sending her one.
- `tape`: **LING** — She played my tape until it went soft. She says it smells like the shop. That's Rine for you.
- `bikeSelf` or `bikeLearned`: **DAD** — The Kang boy fixed the big tractor last month. He asked about you. I said you were busy.
- `dadKnows`: **DAD** — She wrote to your mother. Not to you. To your mother. Do you know what that means? It means I was right, and you were right, and I am not going to say it again.
- `classPhoto`: **MOM** — The class photo is on the wall. Your ears are enormous in it. I am not taking it down.

---

# Appendix — what this changes in `index.html`

Everything below already exists unless marked **new**.

**Constants to change**
- `DAYS = [0, 5, 3]` → `[0, 10, 3]`.
- `DAY_TITLES` → the ten titles in the calendar table.
- `MORNING` → ten entries, one per day, from the morning cards above.
- `DAY_TITLES2` and `MORNING2` stay.
- Blackboard text: `SUMMER BREAK BEGINS FRIDAY` → `SUMMER BREAK BEGINS WEDNESDAY`.

**New state**
- `S.voice` (new), `S.flags` (new set for all `flag` names above), `S.rain` (day 5).

**New NPCs**
- `Dad` (home, days 4 and 5 only), `Kang` (village, days 4, 7, 8, 10).

**Gating changes**
- Grandma Su's rose story: day 3 onward, not day 1.
- Osmanthus reveal: any dusk on the hill from day 3 with `att ≥ 30`; also the date with `sparks ≥ 3`.
- The date: asked on day 4 or 5, always happens on day 6.
- Day 5: hide all pickups, Rine stays in the Lin house, no hill scene.
- Festival: day 10 at 19:00, deadline 22:00.
- Chapter 1 `finish()` gains the `voice` and sentence checks and the new `mute` ending.

**New scenes to implement**
- Day 2: tofu errand, Teacher Wu's review, study pair, Ling's tape.
- Day 3: exam, eraser.
- Day 4: Dad and Kang, the bicycle, lunch question, the truck, the ask.
- Day 5: study group at the Lin house, the diary, Dad's question.
- Day 7: notebook signing, class photo, Teacher Wu's farewell, the lavender field.
- Day 8: the public invitation, the river.
- Day 9: the suitcase, the river, the cat.
- Day 10: Mom's shirt, Ling's briefing, Kang, the festival crowd, the sentence.

**Unchanged**
- All maps, sprites, tile data, pickups, minigames, music, save system, chapter 2's memory lines and finale.
